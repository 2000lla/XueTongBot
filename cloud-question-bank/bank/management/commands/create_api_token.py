import os
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError

from bank.models import ApiToken


class Command(BaseCommand):
    help = "创建接口令牌，仅把原文写入指定的 0600 文件"

    def add_arguments(self, parser):
        parser.add_argument("--user", required=True)
        parser.add_argument("--name", default="独立题库访问")
        parser.add_argument("--write", action="store_true")
        parser.add_argument("--output", required=True)

    def handle(self, *args, **options):
        user = get_user_model().objects.filter(username=options["user"], is_active=True).first()
        if not user:
            raise CommandError("用户不存在或已禁用")
        path = Path(options["output"])
        try:
            descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError as exc:
            raise CommandError("目标文件已存在；为防止覆盖凭据，请换一个路径") from exc
        with os.fdopen(descriptor, "w") as output:
            token, raw = ApiToken.issue(user, options["name"], options["write"])
            output.write(raw + "\n")
        self.stdout.write(f"令牌 {token.prefix}… 已写入 {path}")
