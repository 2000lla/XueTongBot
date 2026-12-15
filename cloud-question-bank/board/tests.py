import json
import threading
import time
from datetime import timedelta

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db import close_old_connections
from django.test import Client, TestCase, TransactionTestCase, override_settings
from django.utils import timezone

from bank.models import ApiToken
from .models import Device, Event, Message, PairCode
from .views import pair_digest


@override_settings(SECURE_SSL_REDIRECT=False)
class BoardTests(TestCase):
    def setUp(self):
        cache.clear()
        self.owner = get_user_model().objects.create_user(username="board-owner", password="board-test-passphrase", is_staff=True)
        self.other = get_user_model().objects.create_user(username="other-owner", password="other-test-passphrase", is_staff=True)
        self.client.force_login(self.owner)
        self.device, self.token = Device.issue(self.owner)
        self.auth = {"HTTP_AUTHORIZATION": "Bearer " + self.token}

    def post(self, url, data=None, client=None, **headers):
        return (client or self.client).post(url, json.dumps(data or {}), content_type="application/json", **headers)

    def message(self, body="你好，手表"):
        response = self.post("/board/messages/", {"body": body})
        self.assertEqual(response.status_code, 201)
        return response.json()

    def test_private_page_and_owner_scoped_snapshot(self):
        self.assertEqual(Client().get("/board/").status_code, 302)
        self.message()
        other = Client(); other.force_login(self.other)
        self.assertEqual(other.get("/board/state/").json()["messages"], [])
        page = self.client.get("/board/")
        self.assertEqual(page.status_code, 200)
        self.assertIn("script-src 'self'", page["Content-Security-Policy"])

    def test_admin_link_uses_same_session_for_board(self):
        self.owner.is_superuser = True
        self.owner.save(update_fields=["is_superuser"])
        for url in ("/admin/", "/admin/bank/bank/"):
            response = self.client.get(url)
            self.assertContains(response, '<a href="/board/">留言板</a>', html=True)
        board = self.client.get("/board/")
        self.assertContains(board, "已登录 board-owner")

    def test_publishing_unicode_and_plain_text_survives_snapshot(self):
        body = "<script>alert('x')</script>\n中文与 emoji：🍀"
        self.message(body)
        response = self.client.get("/api/v1/board/events", **self.auth)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()["messages"][0]["body"], body)
        self.assertTrue(response.json()["reset"])
        self.assertEqual(response["Cache-Control"], "no-store")

    def test_session_writes_require_csrf_and_device_tokens_are_read_only(self):
        browser = Client(enforce_csrf_checks=True); browser.force_login(self.owner)
        self.assertEqual(self.post("/board/messages/", {"body": "bad"}, client=browser).status_code, 403)
        guest = Client()
        self.assertEqual(self.post("/board/messages/", {"body": "not allowed"}, client=guest, **self.auth).status_code, 302)
        self.assertEqual(guest.get("/api/v1/banks", **self.auth).status_code, 401)
        _, bank_token = ApiToken.issue(self.owner, "bank-only", can_write=True)
        self.assertEqual(guest.get("/api/v1/board/events", HTTP_AUTHORIZATION="Bearer " + bank_token).status_code, 401)

    def test_pair_code_is_single_use_expiring_and_owner_bound(self):
        code = self.post("/board/pair-code/").json()["code"]
        result = self.post("/api/v1/board/pair", {"code": code}, client=Client())
        self.assertEqual(result.status_code, 201)
        self.assertTrue(result.json()["token"].startswith("wb_"))
        self.assertEqual(Device.objects.get(pk=result.json()["deviceId"]).owner, self.owner)
        self.assertEqual(self.post("/api/v1/board/pair", {"code": code}, client=Client()).status_code, 400)
        expired = "00001234"
        PairCode.objects.create(owner=self.owner, digest=pair_digest(expired), expires_at=timezone.now() - timedelta(seconds=1))
        self.assertEqual(self.post("/api/v1/board/pair", {"code": expired}, client=Client()).status_code, 400)

    def test_new_pair_code_invalidates_previous_and_device_cap_is_enforced(self):
        first = self.post("/board/pair-code/").json()["code"]
        self.post("/board/pair-code/")
        self.assertEqual(self.post("/api/v1/board/pair", {"code": first}, client=Client()).status_code, 400)
        for _ in range(4): Device.issue(self.owner)
        self.assertEqual(self.post("/board/pair-code/").status_code, 400)

    def test_code_attempts_are_throttled(self):
        guest = Client()
        for _ in range(12):
            self.assertEqual(self.post("/api/v1/board/pair", {"code": "00000000"}, client=guest).status_code, 400)
        self.assertEqual(self.post("/api/v1/board/pair", {"code": "00000000"}, client=guest).status_code, 429)

    def test_delta_resume_withdrawal_and_monotonic_acknowledgement(self):
        first = self.message()
        second = self.message("第二条留言")
        delta = self.client.get("/api/v1/board/events", {"cursor": first["cursor"], "wait": 0}, **self.auth).json()
        self.assertFalse(delta["reset"])
        self.assertEqual(delta["events"][0]["message"]["body"], "第二条留言")
        self.assertEqual(self.post("/board/messages/%s/delete/" % first["message"]["id"]).status_code, 200)
        deleted = self.client.get("/api/v1/board/events", {"cursor": second["cursor"], "wait": 0}, **self.auth).json()
        self.assertEqual(deleted["events"][0]["kind"], "delete")
        for cursor in [deleted["cursor"], first["cursor"]]:
            self.assertEqual(self.post("/api/v1/board/ack", {"cursor": cursor}, **self.auth).status_code, 200)
        self.device.refresh_from_db(); self.assertEqual(self.device.last_cursor, deleted["cursor"])

    def test_other_owner_cannot_delete_or_revoke(self):
        item = self.message()
        other = Client(); other.force_login(self.other)
        self.assertEqual(self.post(f"/board/messages/{item['message']['id']}/delete/", client=other).status_code, 404)
        self.assertEqual(self.post(f"/board/devices/{self.device.pk}/revoke/", client=other).status_code, 404)
        self.post(f"/board/devices/{self.device.pk}/revoke/")
        self.assertEqual(self.client.get("/api/v1/board/events", **self.auth).status_code, 401)

    def test_malformed_payloads_and_oversized_messages_are_rejected(self):
        for body in ["", "  ", "x" * 4001, 42, None, "\ud800", "x\x00"]:
            self.assertEqual(self.post("/board/messages/", {"body": body}).status_code, 400)
        self.assertEqual(self.client.post("/board/messages/", "[]", content_type="application/json").status_code, 400)
        self.assertEqual(self.client.get("/api/v1/board/events", {"cursor": "-1"}, **self.auth).status_code, 400)
        self.assertEqual(self.post("/api/v1/board/ack", {"cursor": True}, **self.auth).status_code, 400)

    def test_cursor_gap_and_future_cursor_force_a_complete_snapshot(self):
        one = self.message(); two = self.message("二")
        Event.objects.filter(pk=one["cursor"]).delete()
        for cursor in [0, two["cursor"] + 100]:
            result = self.client.get("/api/v1/board/events", {"cursor": cursor, "wait": 0}, **self.auth).json()
            self.assertTrue(result["reset"])
            self.assertEqual(len(result["messages"]), 2)


@override_settings(SECURE_SSL_REDIRECT=False)
class BoardPollingTests(TransactionTestCase):
    def setUp(self):
        cache.clear()
        self.owner = get_user_model().objects.create_user(username="poll-owner")
        self.device, token = Device.issue(self.owner)
        self.auth = {"HTTP_AUTHORIZATION": "Bearer " + token}

    def test_known_empty_cursor_waits_instead_of_spinning(self):
        start = time.monotonic()
        response = self.client.get("/api/v1/board/events", {"cursor": 0, "wait": 1}, **self.auth)
        self.assertEqual(response.status_code, 200)
        self.assertGreaterEqual(time.monotonic() - start, .8)
        self.assertEqual(response.json()["events"], [])

    def test_long_poll_returns_new_message_without_waiting_for_timeout(self):
        owner_id = self.owner.pk
        def publish():
            time.sleep(.2)
            message = Message.objects.create(owner_id=owner_id, body="即时留言")
            Event.objects.create(owner_id=owner_id, message=message, kind="upsert")
            close_old_connections()
        writer = threading.Thread(target=publish); writer.start()
        start = time.monotonic()
        response = self.client.get("/api/v1/board/events", {"cursor": 0, "wait": 3}, **self.auth)
        writer.join(timeout=3)
        self.assertEqual(response.status_code, 200)
        self.assertLess(time.monotonic() - start, 1.8)
        self.assertEqual(response.json()["events"][0]["message"]["body"], "即时留言")

    def test_resume_releases_the_previous_poll_for_this_device(self):
        responses = []
        def poll():
            responses.append(Client().get("/api/v1/board/events", {"cursor": 0, "wait": 3}, **self.auth))
            close_old_connections()
        reader = threading.Thread(target=poll); reader.start()
        deadline = time.monotonic() + 2
        while time.monotonic() < deadline:
            self.device.refresh_from_db()
            if self.device.poll_generation > 0: break
            time.sleep(.02)
        response = self.client.get("/api/v1/board/events", {"cursor": 0, "wait": 0}, **self.auth)
        self.assertEqual(response.status_code, 200)
        reader.join(timeout=1.8)
        self.assertFalse(reader.is_alive())
        self.assertEqual(responses[0].status_code, 200)
