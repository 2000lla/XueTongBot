#!/usr/bin/env python3
"""Build a portable, hash-verified seed directory from the existing course artifacts."""
import argparse
import hashlib
import json
from pathlib import Path


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--index", required=True, type=Path)
    parser.add_argument("--assets", required=True, type=Path)
    parser.add_argument("--output", required=True, type=Path)
    args = parser.parse_args()
    data = json.loads(args.index.read_text())
    references = {image["id"] for q in data["questions"] for image in q.get("images", [])}
    found = {}
    for path in args.assets.iterdir():
        if path.suffix.lower() in (".png", ".jpg", ".jpeg") and path.is_file():
            content = path.read_bytes()
            digest = hashlib.sha256(content).hexdigest()
            if digest in references:
                found[digest] = (path.suffix.lower(), content)
    if missing := references - found.keys():
        raise SystemExit("Missing image hashes: " + ", ".join(sorted(missing)))
    (args.output / "media").mkdir(parents=True, exist_ok=True)
    (args.output / "bank.json").write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    for digest, (extension, content) in found.items():
        (args.output / "media" / (digest + extension)).write_bytes(content)
    print(json.dumps({"questions": len(data["questions"]), "images": len(found)}, ensure_ascii=False))


if __name__ == "__main__":
    main()
