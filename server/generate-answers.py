import json, urllib.request
from pathlib import Path

# 读取答案映射
with open('answer-key.json', encoding='utf-8') as f:
    answer_key = json.load(f)

# 导出全部题目
with urllib.request.urlopen('http://localhost:3456/api/export') as resp:
    all_q = json.loads(resp.read())

print(f'题库共 {len(all_q)} 题')

# 匹配：用关键词包含匹配
def match_key(ak_title, q_title):
    """检查答案映射中的关键词是否匹配题目"""
    # 取 ak_title 中不含特殊符号的核心词
    core = ak_title.replace('【】','').replace('（）','').replace('()','').replace('。','').replace('，','').strip()
    # 如果 core 在 q_title 中，或 q_title 在 core 中（允许前后有额外内容）
    if core in q_title or q_title in core:
        return True
    # 分词匹配：如果core的所有词都在q_title中
    q_clean = q_title.replace('【】','').replace('（）','').replace('()','').replace('。','').replace('，','').replace(' ','').replace('“','').replace('”','').strip()
    c_clean = core.replace(' ','').replace('“','').replace('”','').strip()
    if c_clean in q_clean or q_clean in c_clean:
        return True
    return False

to_post = []
matched = 0
no_answer_still = []

for q in all_q:
    found = False
    for ak in answer_key:
        if q['type'] == ak['type'] and match_key(ak['title'], q['title']):
            q_new = dict(q)
            q_new['ans'] = ak['ans']
            # 确保 opts 格式正确 (label + text + value)
            q_new['opts'] = [{'l': o.get('l', ''), 't': o.get('t', ''), 'v': o.get('v', '')} for o in q.get('opts', [])]
            to_post.append(q_new)
            matched += 1
            found = True
            print(f'  ✅ [{q["type"]}] {q["title"][:55]}...')
            print(f'     → {ak["ans"]}')
            break

    if not found and not q.get('ans'):
        no_answer_still.append(q)
        print(f'  ⚠️  [{q["type"]}] 无匹配: {q["title"][:80]}...')

print(f'\n匹配: {matched} | 仍无答案: {len(no_answer_still)}')

# 可选的代码题补充映射只保存在本机。
supplement = Path('code-answers.local.json')
code_answers = json.loads(supplement.read_text(encoding='utf-8')) if supplement.is_file() else []

for ca in code_answers:
    for q in no_answer_still:
        if ca['title_fragment'] in q['title']:
            q_new = dict(q)
            q_new['ans'] = ca['ans']
            q_new['opts'] = [{'l': o.get('l', ''), 't': o.get('t', ''), 'v': o.get('v', '')} for o in q.get('opts', [])]
            to_post.append(q_new)
            print(f'  ✅ (代码题) [{q["type"]}] ...{q["title"][-50:]}')
            print(f'     → {ca["ans"]}')
            no_answer_still = [x for x in no_answer_still if x['title'] != q['title']]
            break

print(f'\n最终: 待更新 {len(to_post)} | 仍无答案 {len(no_answer_still)}')

if no_answer_still:
    print('\n⚠️  以下题目仍未匹配到答案:')
    for q in no_answer_still:
        print(f'  [{q["type"]}] {q["title"][:100]}')

# 提交更新
if to_post:
    body = json.dumps(to_post, ensure_ascii=False).encode('utf-8')
    req = urllib.request.Request(
        'http://localhost:3456/api/questions',
        data=body,
        headers={'Content-Type': 'application/json'}
    )
    with urllib.request.urlopen(req) as resp:
        result = json.loads(resp.read())
    print(f'\n📤 提交结果: added={result["added"]} updated={result["updated"]} skipped={result["skipped"]} total={result["total"]}')

    # 最终验证
    with urllib.request.urlopen('http://localhost:3456/api/stats') as resp:
        stats = json.loads(resp.read())
    empty = sum(1 for q in all_q if not q.get('ans')) - len(to_post)
    print(f'📊 题库: {stats["total"]} 题 | 本次补充答案 {len(to_post)} 题')
