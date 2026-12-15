#!/usr/bin/env python3
"""Install this isolated service on an Ubuntu/Debian VPS; TLS proxy remains an explicit final step."""
import argparse
import json
import os
import pwd
import re
import secrets
import shutil
import socket
import subprocess
import sys
import time
import urllib.request
from pathlib import Path


def run(command, *, environment=None):
    # Never echo the environment: it contains deployment credentials.
    subprocess.run(command, check=True, env=environment)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--domain", required=True, help="A dedicated HTTPS hostname owned by the VPS operator")
    parser.add_argument("--source", type=Path, default=Path(__file__).resolve().parent.parent)
    args = parser.parse_args()
    if os.geteuid() != 0:
        raise SystemExit("Run this installer as root on the VPS")
    if not re.fullmatch(r"[a-z0-9](?:[a-z0-9.-]{0,251}[a-z0-9])?", args.domain) or "." not in args.domain:
        raise SystemExit("Use a valid dedicated hostname")
    if not Path("/run/systemd/system").is_dir():
        raise SystemExit("This installer requires systemd; Docker deployment is separate")
    target = Path("/opt/cloud-question-bank")
    marker = target / ".question-bank-service"
    existing_install = marker.is_file() and marker.read_text().strip() == "cloud-question-bank-v1"
    if target.exists() and (not marker.is_file() or marker.read_text().strip() != "cloud-question-bank-v1"):
        raise SystemExit("Target already exists and is not marked as this service; no files changed")
    if not existing_install and (Path("/var/lib/cloud-question-bank").exists() or Path("/etc/cloud-question-bank.env").exists()):
        raise SystemExit("Unmarked service data or environment already exists; inspect before installation")
    with socket.socket() as probe:
        probe.settimeout(1)
        if probe.connect_ex(("127.0.0.1", 3457)) == 0:
            own_service = subprocess.run(["systemctl", "is-active", "--quiet", "cloud-question-bank"], check=False).returncode == 0
            if not own_service or not marker.is_file():
                raise SystemExit("127.0.0.1:3457 is already occupied; no files changed")
    source = args.source.resolve()
    if source == target.resolve() or not (source / "requirements.txt").is_file() or not (source / "seed/bank.json").is_file():
        raise SystemExit("Use the extracted release directory containing requirements.txt and seed/bank.json")
    try:
        account = pwd.getpwnam("questionbank")
    except KeyError:
        run(["useradd", "--system", "--no-create-home", "--home-dir", "/nonexistent", "--shell", "/usr/sbin/nologin", "questionbank"])
        account = pwd.getpwnam("questionbank")
    if account.pw_uid == 0 or account.pw_shell not in ("/usr/sbin/nologin", "/sbin/nologin", "/bin/false"):
        raise SystemExit("The questionbank account is not an isolated service account")
    if existing_install:
        run(["systemctl", "stop", "cloud-question-bank"])
    target.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source, target, dirs_exist_ok=True,
                    ignore=shutil.ignore_patterns(".venv", ".local", "data", "staticfiles", ".env", "__pycache__", "seed"))
    marker.write_text("cloud-question-bank-v1\n")
    venv = target / ".venv"
    if not (venv / "bin/python").is_file():
        result = subprocess.run([sys.executable, "-m", "venv", str(venv)], check=False)
        if result.returncode:
            if not Path("/usr/bin/apt-get").is_file():
                raise SystemExit("Install the Python venv package for this distribution and retry")
            run(["apt-get", "update"])
            run(["apt-get", "install", "-y", "--no-install-recommends", "python3-venv"])
            run([sys.executable, "-m", "venv", str(venv)])
    run([str(venv / "bin/python"), "-m", "pip", "install", "--require-hashes", "-r", str(target / "requirements.txt")])
    data = Path("/var/lib/cloud-question-bank")
    data.mkdir(parents=True, exist_ok=True, mode=0o750)
    os.chown(data, account.pw_uid, account.pw_gid)
    for directory, _, files in os.walk(data):
        os.chown(directory, account.pw_uid, account.pw_gid)
        for filename in files:
            os.chown(Path(directory) / filename, account.pw_uid, account.pw_gid)
    environment_file = Path("/etc/cloud-question-bank.env")
    if not environment_file.exists():
        descriptor = os.open(environment_file, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(descriptor, "w") as output:
            output.write("BANK_SECRET_KEY=" + secrets.token_urlsafe(64) + "\n")
            output.write(f"BANK_ALLOWED_HOSTS={args.domain},localhost,127.0.0.1\n")
            output.write(f"BANK_TRUSTED_ORIGINS=https://{args.domain}\n")
            output.write(f"BANK_DATA_DIR={data}\nBANK_BIND=127.0.0.1:3457\n")
    environment = os.environ.copy()
    for line in environment_file.read_text().splitlines():
        if line.strip() and not line.startswith("#"):
            key, value = line.split("=", 1)
            environment[key] = value
    environment.pop("BANK_DEBUG", None)
    environment["PYTHONDONTWRITEBYTECODE"] = "1"
    if environment.get("BANK_BIND") != "127.0.0.1:3457" or environment.get("BANK_DATA_DIR") != str(data):
        raise SystemExit("Existing environment uses another port or data directory; inspect it before proceeding")
    if args.domain not in environment.get("BANK_ALLOWED_HOSTS", "").split(","):
        raise SystemExit("Domain differs from existing environment; no credentials were overwritten")
    manage = [str(venv / "bin/python"), str(target / "manage.py")]
    run(manage + ["collectstatic", "--noinput"], environment=environment)
    # Existing assets may retain 0600 from an earlier collectstatic run. Only
    # public static files are normalized; private media/data remain restricted.
    for directory, _, files in os.walk(target / "staticfiles"):
        os.chmod(directory, 0o755)
        for filename in files:
            os.chmod(Path(directory) / filename, 0o644)
    run(["runuser", "-u", "questionbank", "--"] + manage + ["migrate", "--noinput"], environment=environment)
    credential_dir = Path("/etc/cloud-question-bank")
    credential_dir.mkdir(exist_ok=True, mode=0o700)
    run(manage + ["bootstrap_admin", "--user", "admin", "--password-file", str(credential_dir / "admin-password")], environment=environment)
    # Seed data contains only the user's course bank and referenced images, no local account or API keys.
    # Root performs the import because the temporary extraction directory may be private.
    run(manage + ["import_bank", str(source / "seed/bank.json"), "--user", "admin", "--media-dir", str(source / "seed/media")], environment=environment)
    for directory, _, files in os.walk(data):
        os.chown(directory, account.pw_uid, account.pw_gid)
        os.chmod(directory, 0o750)
        for filename in files:
            path = Path(directory) / filename
            os.chown(path, account.pw_uid, account.pw_gid)
            os.chmod(path, 0o600)
    run(manage + ["check", "--deploy"], environment=environment)
    shutil.copyfile(target / "deploy/cloud-question-bank.service", "/etc/systemd/system/cloud-question-bank.service")
    run(["systemctl", "daemon-reload"])
    run(["systemctl", "enable", "cloud-question-bank"])
    run(["systemctl", "restart", "cloud-question-bank"])
    request = urllib.request.Request("http://127.0.0.1:3457/healthz", headers={"X-Forwarded-Proto": "https"})
    for attempt in range(10):
        try:
            with urllib.request.urlopen(request, timeout=3) as response:
                if json.load(response)["status"] == "ok":
                    break
        except (OSError, ValueError):
            if attempt == 9:
                raise SystemExit("Service health check failed; inspect journalctl -u cloud-question-bank")
            time.sleep(1)
    print(json.dumps({"service": "cloud-question-bank", "localHealth": "ok", "publicHttpsVerified": False,
                      "adminPasswordFile": str(credential_dir / "admin-password"),
                      "nextStep": "Configure the dedicated HTTPS reverse proxy and verify external login/readback"}))


if __name__ == "__main__":
    main()
