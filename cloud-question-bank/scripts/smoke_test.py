#!/usr/bin/env python3
"""Exercise a real HTTP server, including admin login and full 436-question/image readback."""
import argparse
import hashlib
import http.cookiejar
import io
import json
import urllib.error
import urllib.parse
import urllib.request
import zipfile
from html.parser import HTMLParser
from pathlib import Path


class CsrfParser(HTMLParser):
    token = ""

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == "input" and attributes.get("name") == "csrfmiddlewaretoken":
            self.token = attributes.get("value", "")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--base", default="http://127.0.0.1:3457")
    parser.add_argument("--user", default="admin")
    parser.add_argument("--password-file", type=Path, required=True)
    parser.add_argument("--index", type=Path, required=True)
    parser.add_argument("--report", type=Path, required=True)
    args = parser.parse_args()
    # This verifier is for loopback or the deployed HTTPS host, never plaintext remote login.
    parsed = urllib.parse.urlparse(args.base)
    if parsed.scheme != "https" and parsed.hostname not in ("localhost", "127.0.0.1", "::1"):
        raise SystemExit("Remote verification requires HTTPS")
    source = json.loads(args.index.read_text())
    with urllib.request.urlopen(args.base + "/healthz", timeout=10) as response:
        assert json.load(response)["status"] == "ok"
    try:
        urllib.request.urlopen(args.base + "/api/v1/banks", timeout=10)
        raise AssertionError("Unauthenticated bank access was allowed")
    except urllib.error.HTTPError as response:
        assert response.code == 401
    opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    with opener.open(args.base + "/admin/login/", timeout=10) as response:
        csrf = CsrfParser()
        csrf.feed(response.read().decode())
    assert csrf.token
    form = urllib.parse.urlencode({"username": args.user, "password": args.password_file.read_text().strip(),
                                   "csrfmiddlewaretoken": csrf.token, "next": "/admin/"}).encode()
    login = urllib.request.Request(args.base + "/admin/login/", data=form,
                                    headers={"Referer": args.base + "/admin/login/"})
    with opener.open(login, timeout=10) as response:
        assert response.geturl().rstrip("/") == args.base + "/admin"
    with opener.open(args.base + "/admin/bank/question/", timeout=10) as response:
        assert response.status == 200 and "示例题库" in response.read().decode()
    with opener.open(args.base + "/api/v1/banks", timeout=10) as response:
        banks = json.load(response)["banks"]
    bank = next(b for b in banks if b["externalId"] == "sample-bank")
    with opener.open(args.base + f"/api/v1/banks/{bank['id']}/export?format=zip", timeout=30) as response:
        exported = response.read()
    with zipfile.ZipFile(io.BytesIO(exported)) as bundle:
        manifest = json.loads(bundle.read("bank.json"))
        rows = {q["id"]: q for q in manifest["questions"]}
        assert len(rows) == len(source["questions"])
        images = set()
        for original in source["questions"]:
            actual = rows[original["id"]]
            for field in ("type", "stem", "options", "answer", "analysis", "chapter", "category", "answerStatus"):
                assert actual.get(field, "") == original.get(field, ""), (original["id"], field)
            refs = {m["id"] for m in actual.get("media", [])}
            assert refs == {m["id"] for m in original["images"]}
            images.update(refs)
        for digest in images:
            original_bytes = bundle.read(f"media/{digest}.png")
            assert hashlib.sha256(original_bytes).hexdigest() == digest
            with opener.open(args.base + f"/api/v1/media/{digest}", timeout=10) as response:
                assert response.headers["Content-Type"] == "image/png"
                assert response.read() == original_bytes
    with opener.open(args.base + f"/api/v1/banks/{bank['id']}/questions?size=200&type=true_false", timeout=10) as response:
        assert json.load(response)["total"] == 180
    report = {
        "verification": "real-http-local" if parsed.hostname in ("localhost", "127.0.0.1", "::1") else "real-https-vps",
        "base": args.base, "adminLogin": "passed", "privateApi": "passed",
        "questions": len(rows), "images": len(images), "exactFieldReadback": "passed",
        "unpublishedAnswers": sum(not q["answer"] for q in rows.values()),
        "appConnected": False,
    }
    args.report.parent.mkdir(parents=True, exist_ok=True)
    args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(json.dumps(report, ensure_ascii=False))


if __name__ == "__main__":
    main()
