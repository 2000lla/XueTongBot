import hashlib
import json
from functools import wraps

from django.core.exceptions import RequestDataTooBig
from django.db import connection
from django.db.models import Count, Q
from django.http import FileResponse, Http404, JsonResponse
from django.shortcuts import get_object_or_404
from django.views.decorators.csrf import csrf_exempt, csrf_protect

from .models import ApiToken, Bank, Media
from .services import ImportConflict, bank_summary, export_bundle, export_json, import_bank, question_payload, store_image, MAX_IMAGE_BYTES


def api(methods, *, write=False):
    def decorate(view):
        @wraps(view)
        @csrf_exempt
        def wrapped(request, *args, **kwargs):
            def dispatch(req):
                if req.method not in methods:
                    response = JsonResponse({"error": "method_not_allowed"}, status=405)
                    response["Allow"] = ", ".join(methods)
                    return response
                try:
                    response = view(req, *args, **kwargs)
                except ImportConflict as exc:
                    response = JsonResponse({"error": str(exc)}, status=409)
                except Http404:
                    response = JsonResponse({"error": "not_found"}, status=404)
                except (ValueError, UnicodeDecodeError, RequestDataTooBig) as exc:
                    response = JsonResponse({"error": str(exc)}, status=400)
                response["Cache-Control"] = "no-store"
                return response

            authorization = request.headers.get("Authorization", "")
            if authorization:
                parts = authorization.split()
                if len(parts) != 2 or parts[0].lower() != "bearer" or len(parts[1]) > 256:
                    return JsonResponse({"error": "invalid_token"}, status=401)
                digest = hashlib.sha256(parts[1].encode()).hexdigest()
                token = ApiToken.objects.select_related("owner").filter(digest=digest, active=True, owner__is_active=True).first()
                if not token:
                    return JsonResponse({"error": "invalid_token"}, status=401)
                if write and not token.can_write:
                    return JsonResponse({"error": "read_only_token"}, status=403)
                request.bank_owner = token.owner
                return dispatch(request)
            if request.user.is_authenticated and request.user.is_active:
                request.bank_owner = request.user
                # Session-authenticated writes retain Django's CSRF checks. Only explicit bearer tokens bypass CSRF.
                return csrf_protect(dispatch)(request)
            response = JsonResponse({"error": "authentication_required"}, status=401)
            response["WWW-Authenticate"] = 'Bearer realm="question-bank"'
            response["Cache-Control"] = "no-store"
            return response
        return wrapped
    return decorate


def body(request):
    if request.content_type != "application/json":
        raise ValueError("请使用 application/json")
    def reject_nonfinite(value):
        raise ValueError("JSON 不能包含 NaN 或 Infinity")

    try:
        return json.loads(request.body, parse_constant=reject_nonfinite)
    except json.JSONDecodeError as exc:
        raise ValueError("JSON 格式错误") from exc


def health(request):
    try:
        with connection.cursor() as cursor:
            cursor.execute("SELECT 1")
        return JsonResponse({"status": "ok", "service": "cloud-question-bank", "apiVersion": "v1"})
    except Exception:
        return JsonResponse({"status": "unavailable"}, status=503)


def owned_bank(request, bank_id):
    return get_object_or_404(Bank, pk=bank_id, owner=request.bank_owner)


@api(["GET"])
def banks(request):
    rows = Bank.objects.filter(owner=request.bank_owner)
    return JsonResponse({"banks": [bank_summary(bank) for bank in rows]})


@api(["GET"])
def bank_detail(request, bank_id):
    bank = owned_bank(request, bank_id)
    result = bank_summary(bank)
    result["chapters"] = list(bank.questions.values("chapter").annotate(count=Count("id")).order_by("chapter"))
    result["types"] = list(bank.questions.values("type").annotate(count=Count("id")).order_by("type"))
    return JsonResponse(result)


@api(["GET"])
def questions(request, bank_id):
    bank = owned_bank(request, bank_id)
    page, size = int(request.GET.get("page", 1)), int(request.GET.get("size", 50))
    if page < 1 or not 1 <= size <= 200:
        raise ValueError("page 必须大于 0，size 必须在 1 到 200 之间")
    rows = bank.questions.all()
    for field in ("chapter", "type", "subject", "difficulty"):
        if value := request.GET.get(field):
            rows = rows.filter(**{field: value})
    if query := request.GET.get("q", "").strip():
        if len(query) > 200:
            raise ValueError("搜索词最多 200 字符")
        rows = rows.filter(Q(stem__icontains=query) | Q(analysis__icontains=query))
    total = rows.count()
    selected = rows.prefetch_related("attachments__media")[(page - 1) * size:page * size]
    return JsonResponse({"total": total, "page": page, "size": size, "questions": [question_payload(q) for q in selected]})


@api(["POST"], write=True)
def bank_import(request):
    data = body(request)
    if not isinstance(data, dict):
        raise ValueError("请求体必须是对象")
    mode = data.get("mode", "merge")
    if mode not in ("merge", "replace"):
        raise ValueError("mode 必须是 merge 或 replace")
    if mode == "replace" and data.get("confirmReplace") is not True:
        raise ValueError("替换题库必须显式设置 confirmReplace=true")
    bank, counts = import_bank(request.bank_owner, data.get("bank"), replace=mode == "replace",
                               expected_updated_at=data.get("expectedUpdatedAt"))
    return JsonResponse({"bank": bank_summary(bank), **counts})


@api(["GET"])
def bank_export(request, bank_id):
    bank = owned_bank(request, bank_id)
    kind = request.GET.get("format", "json")
    if kind not in ("json", "zip"):
        raise ValueError("format 只能是 json 或 zip；zip 包含题目与原始配图")
    output = export_bundle(bank) if kind == "zip" else export_json(bank)
    return FileResponse(output, as_attachment=True, filename=f"{bank.name}.{kind}",
                        content_type="application/zip" if kind == "zip" else "application/json")


@api(["POST"], write=True)
def media_upload(request):
    upload = request.FILES.get("file")
    if upload is None:
        raise ValueError("请使用 multipart/form-data 的 file 字段上传图片")
    if upload.size > MAX_IMAGE_BYTES:
        raise ValueError("图片不能超过 10 MiB")
    image = store_image(request.bank_owner, upload.read(MAX_IMAGE_BYTES + 1))
    return JsonResponse({"id": image.digest, "mime": image.mime, "width": image.width, "height": image.height}, status=201)


@api(["GET"])
def media_get(request, digest):
    image = get_object_or_404(Media, owner=request.bank_owner, digest=digest)
    response = FileResponse(image.file.open("rb"), content_type=image.mime)
    response["Content-Security-Policy"] = "default-src 'none'; sandbox"
    response["X-Content-Type-Options"] = "nosniff"
    return response
