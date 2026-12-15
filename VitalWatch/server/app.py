import os
import json
import uuid
from flask import Flask, request, jsonify, send_from_directory, redirect

app = Flask(__name__, static_folder=".", static_url_path="")

DATA_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
DATA_FILE = os.path.join(DATA_DIR, "bank.json")


def load_bank():
    if not os.path.exists(DATA_FILE):
        return {"schemaVersion": 2, "subjects": []}
    with open(DATA_FILE, "r", encoding="utf-8") as f:
        return json.load(f)


def save_bank(bank):
    os.makedirs(DATA_DIR, exist_ok=True)
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(bank, f, ensure_ascii=False, indent=2)


# ─── API ────────────────────────────────────────────────────────────────────

@app.route("/api/bank", methods=["GET"])
def api_get_bank():
    """Return the full QuestionBank JSON."""
    bank = load_bank()
    return jsonify(bank)


@app.route("/api/bank/export", methods=["GET"])
def api_export_bank():
    """Download the QuestionBank as a JSON file."""
    bank = load_bank()
    return jsonify(bank), 200, {
        "Content-Disposition": 'attachment; filename="questionbank.json"'
    }


@app.route("/api/bank/upload", methods=["POST"])
def api_upload_bank():
    """Replace the entire QuestionBank with uploaded JSON."""
    if request.is_json:
        bank = request.get_json()
    elif "file" in request.files:
        bank = json.load(request.files["file"])
    else:
        return jsonify({"error": "No JSON body or file provided"}), 400

    # Basic validation
    if "subjects" not in bank or not isinstance(bank["subjects"], list):
        return jsonify({"error": "Invalid bank format: missing 'subjects' array"}), 400

    bank.setdefault("schemaVersion", 2)
    save_bank(bank)
    return jsonify({"ok": True, "totalSubjects": len(bank["subjects"])})


# ─── Static / Editor ────────────────────────────────────────────────────────

@app.route("/editor", methods=["GET"])
def serve_editor():
    return send_from_directory(".", "editor.html")


@app.route("/", methods=["GET"])
def index():
    return redirect("/editor")


# ─── Main ───────────────────────────────────────────────────────────────────

if __name__ == "__main__":
    # Ensure a default bank exists
    if not os.path.exists(DATA_FILE):
        save_bank({"schemaVersion": 2, "subjects": []})

    app.run(host="0.0.0.0", port=3456, debug=True)
