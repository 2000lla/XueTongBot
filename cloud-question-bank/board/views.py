import hashlib
import ipaddress
import json
import secrets
import threading
import time
from datetime import timedelta
from functools import wraps

from django.contrib.auth.decorators import login_required
from django.core.cache import cache
from django.db import close_old_connections, transaction
from django.db.models import Max
from django.db.models.functions import Greatest
from django.http import Http404, JsonResponse
from django.shortcuts import get_object_or_404, render
from django.utils import timezone
from django.utils.crypto import salted_hmac
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_GET, require_POST

from .models import Device, Event, Message, PairCode

# Keep regular bank/admin requests available even when watches are long-polling.
# Each Gunicorn process has four worker threads, with at most two long polls.
POLL_SLOTS = threading.BoundedSemaphore(2)
MAX_BODY = 4000


def reply(data, status=200):
    response = JsonResponse(data, status=status, json_dumps_params={"ensure_ascii": False, "allow_nan": False})
    response["Cache-Control"] = "no-store"
    return response


def read_json(request):
    if request.content_type != "application/json" or len(request.body) > 24_000:
        raise ValueError("请提交有效的 JSON 数据")
    value = json.loads(request.body)
    if not isinstance(value, dict):
        raise ValueError("请求内容必须是对象")
    return value


def pair_digest(code):
    return salted_hmac("watch-board-pairing", code, algorithm="sha256").hexdigest()


def limited(request, action, limit):
    peer = request.META.get("REMOTE_ADDR", "unknown")
    if peer in ("127.0.0.1", "::1"):
        try:
            peer = str(ipaddress.ip_address(request.headers.get("X-Real-IP", peer)))
        except ValueError:
            pass
    key = "board-rate:" + hashlib.sha256(f"{action}:{peer}:{int(time.time() // 60)}".encode()).hexdigest()
    if cache.add(key, 1, 70):
        return False
    try:
        return cache.incr(key) > limit
    except ValueError:
        return False


def device_api(method):
    def decorate(view):
        @wraps(view)
        @csrf_exempt
        def wrapped(request, *args, **kwargs):
            if request.method != method:
                response = reply({"error": "method_not_allowed"}, 405)
                response["Allow"] = method
                return response
            authorization = request.headers.get("Authorization", "").split()
            if len(authorization) != 2 or authorization[0].lower() != "bearer" or not authorization[1].startswith("wb_") or len(authorization[1]) > 128:
                return reply({"error": "设备尚未连接，请重新输入连接码"}, 401)
            device = Device.objects.select_related("owner").filter(
                token_digest=hashlib.sha256(authorization[1].encode()).hexdigest(), active=True, owner__is_active=True,
            ).first()
            if not device:
                return reply({"error": "设备连接已失效，请重新连接"}, 401)
            request.board_device = device
            try:
                return view(request, *args, **kwargs)
            except (ValueError, json.JSONDecodeError, UnicodeDecodeError):
                return reply({"error": "请求参数无效"}, 400)
        return wrapped
    return decorate


def message_payload(message):
    return {"id": message.pk, "body": message.body, "createdAt": message.created_at.isoformat()}


def latest_cursor(owner):
    return Event.objects.filter(owner=owner).aggregate(value=Max("id"))["value"] or 0


def snapshot(owner):
    # Cursor and content must describe the same database snapshot.
    with transaction.atomic():
        cursor = latest_cursor(owner)
        messages = list(Message.objects.filter(owner=owner, deleted=False).order_by("-id")[:100])
    return {"reset": True, "cursor": cursor, "messages": [message_payload(m) for m in messages], "events": []}


@login_required
@require_GET
def home(request):
    response = render(request, "board/home.html")
    response["Cache-Control"] = "no-store"
    response["Referrer-Policy"] = "same-origin"
    response["Content-Security-Policy"] = "default-src 'self'; script-src 'self'; style-src 'self'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
    return response


@login_required
@require_GET
def web_state(request):
    data = snapshot(request.user)
    data["devices"] = [{"id": str(d.pk), "name": d.name, "lastSeenAt": d.last_seen_at.isoformat() if d.last_seen_at else None,
                        "cursor": d.last_cursor} for d in Device.objects.filter(owner=request.user, active=True).order_by("-created_at")]
    return reply(data)


def trim_events(owner):
    cutoff = list(Event.objects.filter(owner=owner).order_by("-id").values_list("id", flat=True)[2000:2001])
    if cutoff:
        Event.objects.filter(owner=owner, id__lte=cutoff[0]).delete()


@login_required
@require_POST
def publish(request):
    try:
        body = read_json(request).get("body", "")
        if not isinstance(body, str) or not 1 <= len(body.strip()) <= MAX_BODY:
            raise ValueError(f"留言请输入 1—{MAX_BODY} 个字")
        body.encode("utf-8")
        if any(ord(char) < 32 and char not in "\r\n\t" for char in body):
            raise ValueError("留言含有不支持的控制字符")
        if limited(request, "publish", 30):
            return reply({"error": "发送过于频繁，请稍后重试"}, 429)
        with transaction.atomic():
            if Message.objects.filter(owner=request.user, deleted=False).count() >= 1000:
                return reply({"error": "留言已达 1000 条，请先清理旧留言"}, 400)
            message = Message.objects.create(owner=request.user, body=body.strip())
            event = Event.objects.create(owner=request.user, message=message, kind="upsert")
            trim_events(request.user)
        return reply({"message": message_payload(message), "cursor": event.pk}, 201)
    except (ValueError, UnicodeError) as error:
        return reply({"error": str(error)}, 400)


@login_required
@require_POST
def delete_message(request, message_id):
    with transaction.atomic():
        message = get_object_or_404(Message, pk=message_id, owner=request.user)
        if not message.deleted:
            message.deleted = True
            message.save(update_fields=["deleted"])
            Event.objects.create(owner=request.user, message=message, kind="delete")
            trim_events(request.user)
    return reply({"ok": True})


@login_required
@require_POST
def pair_code(request):
    if limited(request, "create-code", 6):
        return reply({"error": "请稍后再生成连接码"}, 429)
    if Device.objects.filter(owner=request.user, active=True).count() >= 5:
        return reply({"error": "最多连接 5 台设备，请先取消不使用的设备"}, 400)
    expires = timezone.now() + timedelta(minutes=5)
    with transaction.atomic():
        for _ in range(5):
            code = f"{secrets.randbelow(100_000_000):08d}"
            if not PairCode.objects.filter(digest=pair_digest(code)).exists():
                break
        else:
            return reply({"error": "连接码生成繁忙，请重试"}, 503)
        PairCode.objects.filter(owner=request.user).delete()
        PairCode.objects.create(owner=request.user, digest=pair_digest(code), expires_at=expires)
    return reply({"code": code, "expiresAt": expires.isoformat()})


@csrf_exempt
@require_POST
def pair(request):
    if limited(request, "pair", 12):
        return reply({"error": "尝试次数过多，请一分钟后重试"}, 429)
    try:
        raw = read_json(request)
        code = raw.get("code", "")
        if not isinstance(code, str) or len(code) != 8 or not code.isascii() or not code.isdecimal():
            raise ValueError("请输入网页上的 8 位连接码")
        name = raw.get("name", "Apple Watch")
        if not isinstance(name, str) or not 1 <= len(name) <= 80:
            raise ValueError("设备名称无效")
        with transaction.atomic():
            candidate = PairCode.objects.select_for_update().select_related("owner").filter(digest=pair_digest(code), consumed=False, expires_at__gt=timezone.now(), owner__is_active=True).first()
            if not candidate:
                return reply({"error": "连接码无效或已过期，请重新生成"}, 400)
            if Device.objects.filter(owner=candidate.owner, active=True).count() >= 5:
                return reply({"error": "设备数量已达上限"}, 400)
            candidate.consumed = True
            candidate.save(update_fields=["consumed"])
            device, token = Device.issue(candidate.owner, name)
        return reply({"token": token, "deviceId": str(device.pk), "name": device.name}, 201)
    except (ValueError, UnicodeDecodeError, json.JSONDecodeError) as error:
        return reply({"error": str(error)}, 400)


@device_api("GET")
def events(request):
    owner = request.board_device.owner
    cursor = int(request.GET.get("cursor", 0))
    wait = min(20, max(0, int(request.GET.get("wait", 20))))
    if cursor < 0 or cursor > 9_223_372_036_854_775_807:
        raise ValueError("cursor invalid")
    # A foreground resume replaces this device's abandoned long poll. The old
    # request releases its thread within half a second instead of pinning it for 20s.
    with transaction.atomic():
        lease = Device.objects.select_for_update().filter(pk=request.board_device.pk, active=True).first()
        if not lease:
            return reply({"error": "设备连接已取消"}, 401)
        lease.poll_generation += 1
        lease.save(update_fields=["poll_generation"])
        generation = lease.poll_generation
    oldest = Event.objects.filter(owner=owner).order_by("id").values_list("id", flat=True).first()
    if "cursor" not in request.GET or (oldest is not None and cursor < oldest - 1) or cursor > latest_cursor(owner):
        return reply(snapshot(owner))
    if wait and not POLL_SLOTS.acquire(blocking=False):
        response = reply({"error": "同步繁忙，正在重连"}, 429)
        response["Retry-After"] = "3"
        return response
    try:
        deadline = time.monotonic() + wait
        while True:
            rows = list(Event.objects.filter(owner=owner, id__gt=cursor).select_related("message").order_by("id")[:50])
            if rows:
                payload = [{"id": e.pk, "kind": "delete" if e.message.deleted else e.kind,
                            "messageId": e.message_id, "message": message_payload(e.message) if not e.message.deleted else None} for e in rows]
                return reply({"reset": False, "cursor": rows[-1].pk, "events": payload, "messages": []})
            if time.monotonic() >= deadline:
                return reply({"reset": False, "cursor": cursor, "events": [], "messages": []})
            time.sleep(min(0.5, max(0, deadline - time.monotonic())))
            close_old_connections()
            current = Device.objects.filter(pk=request.board_device.pk, active=True, owner__is_active=True).values_list("poll_generation", flat=True).first()
            if current is None:
                return reply({"error": "设备连接已取消"}, 401)
            if current != generation:
                return reply({"reset": False, "cursor": cursor, "events": [], "messages": []})
    finally:
        if wait:
            POLL_SLOTS.release()


@device_api("POST")
def acknowledge(request):
    cursor = read_json(request).get("cursor")
    if type(cursor) is not int or not 0 <= cursor <= latest_cursor(request.board_device.owner):
        raise ValueError("cursor invalid")
    Device.objects.filter(pk=request.board_device.pk, active=True).update(last_cursor=Greatest("last_cursor", cursor), last_seen_at=timezone.now())
    return reply({"ok": True})


@device_api("POST")
def disconnect(request):
    Device.objects.filter(pk=request.board_device.pk).update(active=False)
    return reply({"ok": True})


@login_required
@require_POST
def revoke(request, device_id):
    device = get_object_or_404(Device, pk=device_id, owner=request.user)
    device.active = False
    device.save(update_fields=["active"])
    return reply({"ok": True})
