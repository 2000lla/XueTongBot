#!/usr/bin/env python3
"""从学习通已保存的作业详情 HTML 中提取匿名作答记录。"""
import argparse
from collections import Counter
import json
import os
from pathlib import Path
import re

from bs4 import BeautifulSoup


def clean(value):
    return re.sub(r"\s+", " ", value or "").strip()


def parse_page(path):
    soup = BeautifulSoup(path.read_text(encoding="utf-8"), "html.parser")
    title = soup.select_one("h2.work-name, h2.workName, h2")
    areas = soup.select(".questionLi")
    if not title or not areas:
        raise ValueError(f"{path.name}: 未找到作业标题或题目，请确认保存的是作业详情页面")
    page_text = clean(soup.get_text(" ", strip=True))
    count_match = re.search(r"题量\s*[:：]\s*(\d+)", page_text)
    max_match = re.search(r"满分\s*[:：]\s*(\d+(?:\.\d+)?)", page_text)
    score = soup.select_one(".resultNum")
    score_match = re.search(r"\d+(?:\.\d+)?", score.get_text() if score else "")
    if not count_match or not max_match or not score_match:
        raise ValueError(f"{path.name}: 缺少题量、满分或得分")
    expected = int(count_match.group(1))
    if len(areas) != expected:
        raise ValueError(f"{path.name}: 页面题量 {expected}，提取到 {len(areas)} 题")
    items = []
    status_names = {"marking_dui": "正确", "marking_cuo": "错误", "marking_bandui": "部分正确"}
    for area in areas:
        header = area.select_one("h3.mark_name")
        question = area.select_one(".qtContent")
        qtype = area.select_one(".colorShallow")
        student = area.select_one(".stuAnswerContent")
        correct = area.select_one(".rightAnswerContent")
        marker = area.select_one(".mark_judge_name span")
        if not all((header, question, qtype, student, correct, marker)):
            raise ValueError(f"{path.name}: 某题缺少必要字段")
        number = re.match(r"\s*(\d+)\.", header.get_text(" ", strip=True))
        statuses = [status_names[c] for c in marker.get("class", []) if c in status_names]
        if not number or len(statuses) != 1:
            raise ValueError(f"{path.name}: 题号或判分状态无法识别")
        raw_type = clean(qtype.get_text()).strip("()（）")
        earned = area.select_one(".totalScore")
        earned_match = re.search(r"\d+(?:\.\d+)?", earned.get_text() if earned else "")
        items.append({
            "题号": int(number.group(1)),
            "题型": re.split(r"[,，]", raw_type)[0],
            "题干": clean(question.get_text(" ", strip=True)),
            "我的答案": clean(student.get_text(" ", strip=True)),
            "正确答案": clean(correct.get_text(" ", strip=True)),
            "平台判定": statuses[0],
            "得分": float(earned_match.group()) if earned_match else None,
        })
    if [q["题号"] for q in items] != list(range(1, expected + 1)):
        raise ValueError(f"{path.name}: 题号不连续，请人工核对")
    return {"作业": clean(title.get_text(" ", strip=True)), "题量": expected,
            "得分": float(score_match.group()), "满分": float(max_match.group(1)),
            "判定统计": dict(Counter(q["平台判定"] for q in items)), "题目": items}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path, help="一名学生的作业详情 HTML 文件夹")
    parser.add_argument("--student", required=True, help="匿名代号，例如学生 A")
    parser.add_argument("--output", type=Path, required=True, help="输出 JSON 文件，不覆盖已有文件")
    args = parser.parse_args()
    files = sorted(args.directory.glob("*.html"))
    if not files:
        parser.error("文件夹内没有 HTML 页面")
    try:
        pages = [parse_page(path) for path in files]
        titles = [p["作业"] for p in pages]
        if len(set(titles)) != len(titles):
            raise ValueError("存在重复作业标题，请检查页面归属")
        result = {"学生代号": args.student, "来源": "学习通作业详情页面",
                  "说明": "作业记录不是周次记录；判定与成绩按平台页面原样提取。",
                  "作业": pages}
        # 仅本人可读写；不覆盖已有记录。
        fd = os.open(args.output, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600)
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)
            f.write("\n")
    except (ValueError, OSError) as exc:
        parser.exit(1, f"提取失败：{exc}\n")
    print(f"已提取 {len(pages)} 份作业、{sum(p['题量'] for p in pages)} 题：{args.output}")


if __name__ == "__main__":
    main()
