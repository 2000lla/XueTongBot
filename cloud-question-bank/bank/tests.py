import copy
import hashlib
import io
import json
import os
import stat
import tempfile
import zipfile

from django.contrib.auth import get_user_model
from django.conf import settings
from django.core.files.base import ContentFile
from django.core.files.storage import FileSystemStorage, storages
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import Client, TestCase, override_settings
from PIL import Image

from .models import ApiToken, Bank, Question
from .services import import_bank, store_image


def sample_bank():
    return {"id": "bank-1", "name": "项目管理", "source": "xlsx-import", "questions": [
        {"id": "q-1", "type": "single_choice", "stem": "关键路径的含义？", "options": ["最长路径", "最短路径"],
         "answer": "A", "analysis": "说明", "subject": "示例题库", "chapter": "进度管理"},
        {"id": "q-2", "type": "short_answer", "stem": "待公布答案的案例", "options": [], "answer": "",
         "analysis": "原页面未公布答案", "answerStatus": "页面未公布答案", "chapter": "案例分析"},
    ]}


def png_bytes():
    content = io.BytesIO()
    Image.new("RGB", (32, 24), color="blue").save(content, "PNG")
    return content.getvalue()


class BankApiTests(TestCase):
    def setUp(self):
        self.storage = tempfile.TemporaryDirectory()
        self.settings_override = override_settings(MEDIA_ROOT=self.storage.name, SECURE_SSL_REDIRECT=False)
        self.settings_override.enable()
        self.addCleanup(self.settings_override.disable)
        self.addCleanup(self.storage.cleanup)
        self.owner = get_user_model().objects.create_user("owner", password="example-test-password")
        self.other = get_user_model().objects.create_user("other", password="example-test-password")
        _, self.write_token = ApiToken.issue(self.owner, "write", can_write=True)
        _, self.read_token = ApiToken.issue(self.owner, "read")
        self.auth = {"HTTP_AUTHORIZATION": "Bearer " + self.write_token}

    def post_import(self, bank=None, **extra):
        return self.client.post("/api/v1/banks/import", {"bank": bank or sample_bank(), **extra},
                                content_type="application/json", **self.auth)

    def test_static_manifest_is_readable_while_media_stays_private(self):
        with tempfile.TemporaryDirectory() as directory:
            with override_settings(STATIC_ROOT=os.path.join(directory, "static")):
                storage = storages.create_storage(settings.STORAGES["staticfiles"])
                storage.save_manifest()
                manifest_mode = stat.S_IMODE(os.stat(storage.path(storage.manifest_name)).st_mode)
                self.assertEqual(manifest_mode, 0o644)
            media = FileSystemStorage(location=os.path.join(directory, "media"))
            name = media.save("private.txt", ContentFile(b"private"))
            self.assertEqual(stat.S_IMODE(os.stat(media.path(name)).st_mode), 0o600)

    def test_api_requires_authentication_and_read_token_cannot_write(self):
        self.assertEqual(self.client.get("/api/v1/banks").status_code, 401)
        self.assertEqual(self.client.post("/api/v1/banks/import", {}, content_type="application/json",
                                         HTTP_AUTHORIZATION="Bearer " + self.read_token).status_code, 403)
        self.assertEqual(self.client.get("/api/v1/banks", HTTP_AUTHORIZATION="Bearer bad").status_code, 401)
        self.assertEqual(self.client.get("/api/v1/banks", HTTP_AUTHORIZATION="Bearer " + self.read_token).status_code, 200)

    def test_repeat_import_is_idempotent_and_preserves_missing_answers(self):
        first = self.post_import().json()
        second = self.post_import().json()
        self.assertEqual(first["added"], 2)
        self.assertEqual(second["added"], 0)
        self.assertEqual(second["updated"], 0)
        self.assertEqual(first["bank"]["updatedAt"], second["bank"]["updatedAt"])
        self.assertEqual(Question.objects.get(question_id="q-2").answer, "")
        self.assertEqual(Question.objects.get(question_id="q-2").answer_status, "页面未公布答案")

    def test_invalid_batch_has_no_partial_writes(self):
        bad = sample_bank()
        bad["questions"][1]["type"] = "unknown"
        self.assertEqual(self.post_import(bad).status_code, 400)
        self.assertEqual(Bank.objects.count(), 0)
        bad = sample_bank()
        bad["questions"][0]["answer"] = "C"
        self.assertEqual(self.post_import(bad).status_code, 400)
        self.assertEqual(Question.objects.count(), 0)

    def test_malformed_field_types_return_validation_error(self):
        for field, value in [("type", []), ("options", {}), ("score", True), ("difficulty", {})]:
            bad = sample_bank()
            bad["questions"][0][field] = value
            self.assertEqual(self.post_import(bad).status_code, 400, field)
        bad = sample_bank()
        bad["source"] = []
        self.assertEqual(self.post_import(bad).status_code, 400)

    def test_image_only_question_matches_current_app_schema(self):
        image = store_image(self.owner, png_bytes())
        bank = sample_bank()
        bank["questions"][1]["stem"] = ""
        bank["questions"][1]["media"] = [{"id": image.digest, "target": "stem"}]
        self.assertEqual(self.post_import(bank).status_code, 200)

    def test_duplicate_ids_and_invalid_pagination_are_rejected(self):
        bad = sample_bank()
        bad["questions"].append(copy.deepcopy(bad["questions"][0]))
        self.assertEqual(self.post_import(bad).status_code, 400)
        bank_id = self.post_import().json()["bank"]["id"]
        self.assertEqual(self.client.get(f"/api/v1/banks/{bank_id}/questions?size=100000", **self.auth).status_code, 400)
        self.assertEqual(self.client.get(f"/api/v1/banks/{bank_id}/questions?page=x", **self.auth).status_code, 400)

    def test_other_user_cannot_read_bank_or_image(self):
        bank_id = self.post_import().json()["bank"]["id"]
        image = store_image(self.owner, png_bytes())
        _, token = ApiToken.issue(self.other, "other")
        other_auth = {"HTTP_AUTHORIZATION": "Bearer " + token}
        self.assertEqual(self.client.get("/api/v1/banks", **other_auth).json()["banks"], [])
        for suffix in ("", "/questions", "/export"):
            self.assertEqual(self.client.get(f"/api/v1/banks/{bank_id}{suffix}", **other_auth).status_code, 404)
        self.assertEqual(self.client.get(f"/api/v1/media/{image.digest}", **other_auth).status_code, 404)

    def test_image_validation_deduplication_and_missing_reference(self):
        response = self.client.post("/api/v1/media", {"file": SimpleUploadedFile("fake.png", b"<script>bad</script>")}, **self.auth)
        self.assertEqual(response.status_code, 400)
        data = png_bytes()
        first = store_image(self.owner, data)
        self.assertEqual(first.pk, store_image(self.owner, data).pk)
        bank = sample_bank()
        bank["questions"][0]["media"] = [{"id": "a" * 64, "target": "stem"}]
        self.assertEqual(self.post_import(bank).status_code, 400)
        self.assertEqual(Bank.objects.count(), 0)

    def test_complete_export_keeps_image_hashes_and_question_fields(self):
        raw = png_bytes()
        image = store_image(self.owner, raw)
        payload = sample_bank()
        payload["questions"][0]["media"] = [{"id": image.digest, "target": "option", "optionIndex": 1}]
        bank_id = self.post_import(payload).json()["bank"]["id"]
        response = self.client.get(f"/api/v1/banks/{bank_id}/export?format=zip", **self.auth)
        self.assertEqual(response.status_code, 200)
        bundle_bytes = b"".join(response.streaming_content)
        with zipfile.ZipFile(io.BytesIO(bundle_bytes)) as bundle:
            bank = json.loads(bundle.read("bank.json"))
            image_bytes = bundle.read(f"media/{image.digest}.png")
        self.assertEqual(hashlib.sha256(image_bytes).hexdigest(), image.digest)
        self.assertEqual(bank["id"], payload["id"])
        self.assertEqual(bank["questions"][0]["media"][0]["optionIndex"], 1)
        self.assertEqual(bank["questions"][0]["answer"], "A")
        self.assertEqual(bank["questions"][1]["answer"], "")

    def test_merge_does_not_delete_and_replace_requires_explicit_confirmation(self):
        self.post_import()
        small = sample_bank()
        small["questions"] = small["questions"][:1]
        self.assertEqual(self.post_import(small).json()["total"], 2)
        self.assertEqual(self.post_import(small, mode="replace").status_code, 400)
        response = self.post_import(small, mode="replace", confirmReplace=True)
        self.assertEqual(response.json()["deleted"], 1)
        self.assertEqual(response.json()["total"], 1)

    def test_stale_precondition_does_not_overwrite(self):
        original = self.post_import().json()
        changed = sample_bank()
        changed["name"] = "已更新题库"
        self.post_import(changed, expectedUpdatedAt=original["bank"]["updatedAt"])
        response = self.post_import(expectedUpdatedAt=original["bank"]["updatedAt"])
        self.assertEqual(response.status_code, 409)
        self.assertEqual(Bank.objects.get().name, "已更新题库")

    def test_session_writes_require_csrf_and_inactive_user_loses_api_access(self):
        browser = Client(enforce_csrf_checks=True)
        browser.force_login(self.owner)
        self.assertEqual(browser.post("/api/v1/banks/import", {"bank": sample_bank()}, content_type="application/json").status_code, 403)
        self.owner.is_active = False
        self.owner.save()
        self.assertEqual(self.client.get("/api/v1/banks", **self.auth).status_code, 401)

    def test_filters_and_admin_session_export(self):
        bank_id = self.post_import().json()["bank"]["id"]
        response = self.client.get(f"/api/v1/banks/{bank_id}/questions", {"chapter": "案例分析"}, **self.auth)
        self.assertEqual(response.json()["total"], 1)
        self.assertEqual(response.json()["questions"][0]["id"], "q-2")
        self.client.force_login(self.owner)
        response = self.client.get(f"/api/v1/banks/{bank_id}/export")
        self.assertEqual(json.loads(b"".join(response.streaming_content))["name"], "项目管理")
