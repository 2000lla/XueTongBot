import os
import secrets
from pathlib import Path

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand, CommandError


class Command(BaseCommand):
    help = "首次创建管理员，随机密码仅写入 0600 文件，不打印凭据，也不重置已有账号"

    def add_arguments(self, parser):
        parser.add_argument("--user", default="admin")
        parser.add_argument("--password-file", required=True)

    def handle(self, *args, **options):
        user_model = get_user_model()
        if user_model.objects.filter(username=options["user"]).exists():
            self.stdout.write("账号已存在，保持原密码")
            return
        path = Path(options["password_file"])
        path.parent.mkdir(parents=True, exist_ok=True, mode=0o700)
        try:
            descriptor = os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        except FileExistsError as exc:
            raise CommandError("密码文件已存在，为防止覆盖凭据已停止") from exc
        password = secrets.token_urlsafe(24)
        with os.fdopen(descriptor, "w") as output:
            output.write(password + "\n")
        user_model.objects.create_superuser(options["user"], password=password)
        self.stdout.write(f"管理员 {options['user']} 已创建；密码保存在 {path}")
