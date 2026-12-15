#!/usr/bin/env python3
"""Add the private watch board without reimporting or replacing any bank data."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import sqlite3
import subprocess
import tarfile
import tempfile
import time
import urllib.request


def fingerprint(path):
    result = {}
    with sqlite3.connect(f"file:{path}?mode=ro", uri=True) as db:
        for table in ["bank_bank", "bank_question", "bank_media", "bank_attachment", "bank_apitoken"]:
            rows = db.execute(f'SELECT * FROM "{table}" ORDER BY id').fetchall()
            result[table] = {"count": len(rows), "sha256": hashlib.sha256(json.dumps(rows, ensure_ascii=True, default=str).encode()).hexdigest()}
    return result


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("archive", type=Path)
    parser.add_argument("--expected-settings-sha", required=True)
    parser.add_argument("--expected-urls-sha", required=True)
    args = parser.parse_args()
    if os.geteuid() != 0:
        raise SystemExit("Run as root")
    app = Path("/opt/cloud-question-bank")
    unit = Path("/etc/systemd/system/cloud-question-bank.service")
    environment = os.environ.copy()
    for line in Path("/etc/cloud-question-bank.env").read_text().splitlines():
        if line and not line.startswith("#"):
            key, value = line.split("=", 1)
            environment[key] = value
    environment.pop("BANK_DEBUG", None)
    environment["PYTHONDONTWRITEBYTECODE"] = "1"
    if environment.get("BANK_BIND") != "127.0.0.1:3457" or environment.get("BANK_DATA_DIR") != "/var/lib/cloud-question-bank":
        raise SystemExit("Unexpected target environment; nothing changed")
    for name, expected in [("settings", args.expected_settings_sha), ("urls", args.expected_urls_sha)]:
        if hashlib.sha256((app / f"config/{name}.py").read_bytes()).hexdigest() != expected:
            raise SystemExit(f"Live config/{name}.py changed since inspection; merge before deploying")
    original_unit = unit.read_text()
    if "gunicorn config.wsgi:application" not in original_unit:
        raise SystemExit("Unexpected service definition")
    service, count = re.subn(r"--workers \d+ --threads \d+", "--workers 2 --threads 4", original_unit)
    if count != 1:
        raise SystemExit("Could not identify service concurrency settings")
    stamp = time.strftime("%Y%m%dT%H%M%SZ", time.gmtime())
    backup = Path("/var/backups/cloud-question-bank") / ("before-board-" + stamp)
    backup.mkdir(parents=True, mode=0o700)
    database = Path(environment["BANK_DATA_DIR"]) / "bank.sqlite3"
    before = fingerprint(database)
    with sqlite3.connect(f"file:{database}?mode=ro", uri=True) as source, sqlite3.connect(backup / "bank.sqlite3") as destination:
        source.backup(destination)
    os.chmod(backup / "bank.sqlite3", 0o600)
    for name in ["settings.py", "urls.py"]:
        shutil.copy2(app / "config" / name, backup / name)
    (backup / "cloud-question-bank.service").write_text(original_unit)
    if (app / "board").exists():
        shutil.copytree(app / "board", backup / "board")
    manage = [str(app / ".venv/bin/python"), str(app / "manage.py")]
    def run(argv):
        subprocess.run(argv, cwd=app, env=environment, check=True)
    with tempfile.TemporaryDirectory(prefix="watch-board-upgrade-") as temporary:
        stage = Path(temporary)
        with tarfile.open(args.archive) as archive:
            members = archive.getmembers()
            if len(members) > 300 or sum(m.size for m in members) > 10 * 1024 * 1024:
                raise SystemExit("Unexpected archive size")
            for member in members:
                if member.name.startswith("/") or ".." in Path(member.name).parts or not (member.isfile() or member.isdir()):
                    raise SystemExit("Unsafe archive member")
            archive.extractall(stage, filter="data")
        try:
            shutil.copytree(stage / "board", app / "board", dirs_exist_ok=True)
            for directory, _, files in os.walk(app / "board"):
                os.chmod(directory, 0o755)
                for name in files:
                    os.chmod(Path(directory) / name, 0o644)
            for name in ["settings.py", "urls.py"]:
                shutil.copy2(stage / "config" / name, app / "config" / name)
                os.chmod(app / "config" / name, 0o644)
            run(manage + ["check", "--deploy"])
            run(["runuser", "-u", "questionbank", "--"] + manage + ["migrate", "--noinput"])
            run(manage + ["collectstatic", "--noinput"])
            unit.write_text(service)
            run(["systemctl", "daemon-reload"])
            run(["systemctl", "restart", "cloud-question-bank"])
            request = urllib.request.Request("http://127.0.0.1:3457/healthz", headers={"X-Forwarded-Proto": "https", "Host": "bank.example.com"})
            for attempt in range(20):
                try:
                    with urllib.request.urlopen(request, timeout=3) as response:
                        if json.load(response)["status"] == "ok": break
                except Exception:
                    time.sleep(.5)
            else:
                raise RuntimeError("Service health did not recover")
        except Exception:
            for name in ["settings.py", "urls.py"]:
                shutil.copy2(backup / name, app / "config" / name)
            if (backup / "board").exists():
                shutil.copytree(backup / "board", app / "board", dirs_exist_ok=True)
            unit.write_text(original_unit)
            run(["systemctl", "daemon-reload"])
            run(["systemctl", "restart", "cloud-question-bank"])
            # Never restore the DB automatically: concurrent bank edits must survive.
            raise
    after = fingerprint(database)
    report = {"url": "https://bank.example.com/board/", "backup": str(backup), "bankDataBefore": before,
              "bankDataAfter": after, "allExistingBankDataUnchanged": before == after,
              "service": "cloud-question-bank", "workers": 2, "threadsPerWorker": 4}
    (backup / "verification.json").write_text(json.dumps(report, indent=2))
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
