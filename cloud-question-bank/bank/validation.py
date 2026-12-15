"""Strict wire validation shared by imports and admin edits; never invent missing answers."""
import math
import re

from .models import DIFFICULTIES, QUESTION_TYPES, SOURCES


def text(data, key, limit, required=False):
    value = data.get(key, "")
    if not isinstance(value, str) or len(value) > limit or (required and not value.strip()):
        raise ValueError(f"{key} 必须是{'非空' if required else ''}字符串，最多 {limit} 字符")
    return value


def validate_question(data):
    if not isinstance(data, dict):
        raise ValueError("题目必须是对象")
    q = {"question_id": text(data, "id", 128, True), "type": data.get("type")}
    if not isinstance(q["type"], str) or q["type"] not in dict(QUESTION_TYPES):
        raise ValueError("不支持的题型")
    for wire, field, limit, required in [
        ("stem", "stem", 100000, False), ("answer", "answer", 100000, False),
        ("analysis", "analysis", 100000, False), ("aiAnalysis", "ai_analysis", 100000, False),
        ("subject", "subject", 200, False), ("chapter", "chapter", 200, False),
        ("category", "category", 100, False), ("answerStatus", "answer_status", 100, False),
    ]:
        q[field] = text(data, wire, limit, required)
    options = data.get("options", [])
    if not isinstance(options, list) or len(options) > 8 or any(not isinstance(o, str) or len(o) > 20000 for o in options):
        raise ValueError("options 必须是最多 8 项的字符串数组")
    q["options"] = options
    if q["type"] in ("single_choice", "multi_choice"):
        if len(options) < 2:
            raise ValueError("选择题至少需要两个选项")
        if q["answer"]:
            answer = q["answer"].upper()
            if not re.fullmatch(r"[A-H]+", answer) or len(set(answer)) != len(answer):
                raise ValueError("选择题答案必须使用不重复的 A-H 字母")
            if q["type"] == "single_choice" and len(answer) != 1:
                raise ValueError("单选题只能有一个答案")
            if any(ord(c) - ord("A") >= len(options) for c in answer):
                raise ValueError("答案引用了不存在的选项")
            q["answer"] = answer
    difficulty = data.get("difficulty", "")
    if not isinstance(difficulty, str) or (difficulty and difficulty not in dict(DIFFICULTIES)):
        raise ValueError("不支持的难度")
    q["difficulty"] = difficulty
    score = data.get("score")
    if score is not None and (isinstance(score, bool) or not isinstance(score, (int, float)) or not math.isfinite(score) or not 0 <= score <= 10000):
        raise ValueError("分值必须是 0 到 10000 的有限数字")
    q["score"] = score
    media = data.get("media", [])
    if not isinstance(media, list) or len(media) > 20:
        raise ValueError("media 必须是最多 20 项的配图引用数组")
    normalized_media = []
    for item in media:
        if not isinstance(item, dict) or not re.fullmatch(r"[0-9a-f]{64}", str(item.get("id", ""))):
            raise ValueError("配图 ID 必须是 SHA256")
        target, index = item.get("target"), item.get("optionIndex")
        if target not in ("stem", "option"):
            raise ValueError("配图位置必须是 stem 或 option")
        if target == "option" and (type(index) is not int or not 0 <= index < len(options)):
            raise ValueError("配图选项序号超出范围")
        if target == "stem" and index is not None:
            raise ValueError("题干配图不能指定选项序号")
        normalized = {"id": item["id"], "target": target, "optionIndex": index}
        if normalized not in normalized_media:
            normalized_media.append(normalized)
    if not q["stem"].strip() and not normalized_media:
        raise ValueError("题干和配图不能同时为空")
    return q, normalized_media


def validate_bank(data):
    if not isinstance(data, dict):
        raise ValueError("请求体必须是题库对象")
    fields = {
        "external_id": text(data, "id", 128, True),
        "name": text(data, "name", 200, True),
        "description": text(data, "description", 10000),
        "source": data.get("source", "xlsx-import"),
    }
    if not isinstance(fields["source"], str) or fields["source"] not in dict(SOURCES):
        raise ValueError("不支持的题库来源")
    rows = data.get("questions")
    if not isinstance(rows, list) or not rows or len(rows) > 10000:
        raise ValueError("每次导入必须包含 1 到 10000 道题")
    seen, questions = set(), []
    for index, row in enumerate(rows):
        try:
            q, media = validate_question(row)
        except ValueError as exc:
            raise ValueError(f"第 {index + 1} 题：{exc}") from exc
        if q["question_id"] in seen:
            raise ValueError(f"题目 ID 重复：{q['question_id']}")
        seen.add(q["question_id"])
        questions.append((q, media))
    return fields, questions
