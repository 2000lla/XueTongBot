// 将题库 bank.db 中所有题目导出为 Markdown 文件
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const db = new Database(path.join(__dirname, 'bank.db'), { readonly: true });

// 解码 HTML 实体（&lt; &gt; &amp; &quot; &#39; 等）
const decodeHtml = (s) => (s || '')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>')
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');

const questions = db.prepare(`
  SELECT id, type, title, answer, source FROM questions ORDER BY source, id
`).all();

const optStmt = db.prepare(`
  SELECT label, text FROM options WHERE question_id = ? ORDER BY label
`);

const TYPE_ORDER = ['单选题', '多选题', '判断题', '填空题', '简答题', '计算题'];
const sortType = (a, b) => {
  const ia = TYPE_ORDER.indexOf(a.type), ib = TYPE_ORDER.indexOf(b.type);
  return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
};

// 按 来源 -> 题型 分组
const bySource = new Map();
for (const q of questions) {
  if (!bySource.has(q.source)) bySource.set(q.source, []);
  bySource.get(q.source).push(q);
}

const lines = [];
lines.push('# 题库导出');
lines.push('');
lines.push(`共 ${questions.length} 道题目。`);
lines.push('');

// 目录
lines.push('## 目录');
lines.push('');
for (const [source, qs] of bySource) {
  const anchor = source.replace(/[^\w一-龥-]+/g, '-');
  lines.push(`- [${source}](#${anchor})（${qs.length} 题）`);
}
lines.push('');

for (const [source, qs] of bySource) {
  lines.push(`## ${source}`);
  lines.push('');

  // 按题型分组
  const byType = new Map();
  for (const q of qs) {
    if (!byType.has(q.type)) byType.set(q.type, []);
    byType.get(q.type).push(q);
  }
  const types = [...byType.values()].map(v => v[0] && { type: v[0].type, list: v });
  const sorted = [...byType.entries()].sort((a, b) =>
    sortType({ type: a[0] }, { type: b[0] }));

  for (const [type, list] of sorted) {
    lines.push(`### ${type}（${list.length} 题）`);
    lines.push('');
    list.forEach((q, i) => {
      lines.push(`**${i + 1}. ${decodeHtml(q.title).replace(/\n/g, ' ')}**`);
      lines.push('');
      const opts = optStmt.all(q.id);
      for (const o of opts) {
        lines.push(`- ${o.label}. ${decodeHtml(o.text)}`);
      }
      if (opts.length) lines.push('');
      lines.push(`> 答案：${decodeHtml(q.answer) || '（无）'}`);
      lines.push('');
    });
  }
}

const out = path.join(__dirname, '题库导出.md');
fs.writeFileSync(out, lines.join('\n'), 'utf8');
console.log(`已导出 ${questions.length} 道题目 -> ${out}`);
