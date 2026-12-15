import json
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from bank.services import import_bank, store_image


class Command(BaseCommand):
    help = "导入兼容 Exameow 的题库 JSON，支持现有 436 题合并索引"

    def add_arguments(self, parser):
        parser.add_argument("file")
        parser.add_argument("--user", required=True)
        parser.add_argument("--name", default="示例题库")
        parser.add_argument("--bank-id", default="sample-bank")
        parser.add_argument("--media-dir")
        parser.add_argument("--replace", action="store_true", help="显式替换会删除未包含在文件内的题目")

    def handle(self, *args, **options):
        user = get_user_model().objects.filter(username=options["user"], is_active=True).first()
        if user is None:
            raise CommandError("用户不存在或已禁用")
        path = Path(options["file"])
        try:
            if path.stat().st_size > 32 * 1024 * 1024:
                raise ValueError("JSON 不能超过 32 MiB")
            data = json.loads(path.read_text())
            if isinstance(data, dict) and "counts" in data:
                data = {"id": options["bank_id"], "name": options["name"],
                        "source": "xlsx-import", "questions": data["questions"]}
                for question in data["questions"]:
                    question["subject"] = options["name"]
                    question["media"] = [{"id": image["id"], "target": "stem"} for image in question.pop("images", [])]
            if not isinstance(data, dict):
                raise ValueError("需要题库对象或现有合并题库索引")
            image_ids = {m["id"] for q in data.get("questions", []) for m in q.get("media", [])}
            if image_ids and options["media_dir"]:
                media_dir = Path(options["media_dir"])
                for digest in sorted(image_ids):
                    if len(digest) != 64 or any(c not in "0123456789abcdef" for c in digest):
                        raise ValueError("无效的配图 ID")
                    candidates = [p for ext in (".png", ".jpg", ".jpeg") if (p := media_dir / (digest + ext)).is_file()]
                    if not candidates:
                        raise ValueError(f"找不到配图 {digest}")
                    if candidates[0].stat().st_size > 10 * 1024 * 1024:
                        raise ValueError("图片超过 10 MiB")
                    image = store_image(user, candidates[0].read_bytes())
                    if image.digest != digest:
                        raise ValueError(f"配图校验失败：{digest}")
            bank, counts = import_bank(user, data, replace=options["replace"])
        except (OSError, ValueError, KeyError, TypeError) as exc:
            raise CommandError(str(exc)) from exc
        self.stdout.write(json.dumps({"bankId": str(bank.pk), **counts}, ensure_ascii=False))
