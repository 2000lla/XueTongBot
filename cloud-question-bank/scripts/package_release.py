#!/usr/bin/env python3
"""Package an explicit source allowlist and seed data; exclude all local credentials/databases."""
import argparse
import hashlib
import tarfile
from pathlib import Path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    root = Path(__file__).resolve().parent.parent
    source_files = [
        "manage.py", "requirements.in", "requirements.txt", "README.md", ".env.example",
        ".gitignore", ".dockerignore", "Dockerfile", "compose.yml",
    ]
    for folder in ("config", "bank", "deploy", "scripts"):
        for path in sorted((root / folder).rglob("*")):
            if path.is_file() and "__pycache__" not in path.parts and path.suffix != ".pyc":
                source_files.append(str(path.relative_to(root)))
    seed = root / ".local/seed"
    if not (seed / "bank.json").is_file() or not (root / ".local/verification.json").is_file():
        raise SystemExit("Prepare and verify the seed data before packaging")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tarfile.open(args.output, "w:gz") as archive:
        for name in source_files:
            archive.add(root / name, arcname="cloud-question-bank/" + name, recursive=False)
        archive.add(seed, arcname="cloud-question-bank/seed")
        archive.add(root / ".local/verification.json", arcname="cloud-question-bank/verification/local-http.json")
    digest = hashlib.sha256(args.output.read_bytes()).hexdigest()
    args.output.with_suffix(args.output.suffix + ".sha256").write_text(f"{digest}  {args.output.name}\n")
    with tarfile.open(args.output) as archive:
        members = archive.getnames()
        for name in members:
            components = Path(name).parts
            if any(part in (".env", ".venv", ".local", "admin-password", "read-token", "data") for part in components) or name.endswith((".sqlite3", ".db", ".pyc")):
                raise SystemExit("Unexpected private file in release: " + name)
    print(f"Packaged {len(members)} entries; {args.output.stat().st_size} bytes; sha256 {digest}")


if __name__ == "__main__":
    main()
