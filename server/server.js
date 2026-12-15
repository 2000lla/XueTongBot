const express = require('express');
const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = 3456;

app.use(express.json({ limit: '10mb' }));

// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});

// 数据库路径：优先 data/ 目录（Docker volume），回退到 server/ 根目录
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const dbPath = fs.existsSync(path.join(dataDir, 'bank.db'))
  ? path.join(dataDir, 'bank.db')
  : path.join(__dirname, 'bank.db');

// 初始化数据库
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// SQLite 查询辅助函数
function getAllQuestions() {
  return db.prepare('SELECT id, type, title, answer, source FROM questions ORDER BY id').all();
}

db.exec(`
  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL DEFAULT '未知',
    title TEXT NOT NULL UNIQUE,
    answer TEXT DEFAULT '',
    source TEXT DEFAULT '',
    embedding TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );
  CREATE TABLE IF NOT EXISTS options (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
    label TEXT DEFAULT '',
    text TEXT DEFAULT '',
    value TEXT DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS idx_questions_type ON questions(type);
  CREATE INDEX IF NOT EXISTS idx_questions_title ON questions(title);
  CREATE INDEX IF NOT EXISTS idx_options_qid ON options(question_id);
`);

// ==================== API ====================

// 检查哪些题目已存在（用于增量上传）
app.post('/api/exists', (req, res) => {
  const { titles } = req.body;
  if (!Array.isArray(titles)) {
    return res.status(400).json({ error: '请提交 titles 数组' });
  }
  const stmt = db.prepare('SELECT title FROM questions WHERE title IN (' + titles.map(() => '?').join(',') + ')');
  const existing = new Set(stmt.all(...titles).map(r => r.title));
  const missing = titles.filter(t => !existing.has(t));
  res.json({ existing: [...existing], missing, missingCount: missing.length });
});

// 上传题目（批量）
app.post('/api/questions', (req, res) => {
  const questions = req.body;
  if (!Array.isArray(questions) || questions.length === 0) {
    return res.status(400).json({ error: '请提交题目数组' });
  }

  let added = 0, skipped = 0, updated = 0;

  const insertQ = db.prepare(
    `INSERT INTO questions (type, title, answer, source) VALUES (?, ?, ?, ?)
     ON CONFLICT(title) DO UPDATE SET answer=excluded.answer, type=excluded.type, source=excluded.source`
  );
  const insertOpt = db.prepare(
    `INSERT INTO options (question_id, label, text, value) VALUES (?, ?, ?, ?)`
  );
  const deleteOpts = db.prepare(`DELETE FROM options WHERE question_id = ?`);

  const txn = db.transaction(() => {
    for (const q of questions) {
      if (!q.title) { skipped++; continue; }
      const exists = db.prepare('SELECT id FROM questions WHERE title = ?').get(q.title);
      const result = insertQ.run(q.type || '未知', q.title, q.ans || q.answer || '', q.source || '');
      const qid = exists ? exists.id : result.lastInsertRowid;
      if (exists) {
        updated++;
        // 清旧选项，重新插入
        deleteOpts.run(qid);
      } else {
        added++;
      }
      // 插入选项
      if (Array.isArray(q.opts) || Array.isArray(q.options)) {
        const opts = q.opts || q.options || [];
        opts.forEach((o, i) => {
          const label = o.label || o.l || String.fromCharCode(65 + i);
          const text = o.text || o.t || '';
          const value = o.value || o.v || '';
          if (text) insertOpt.run(qid, label, text, value);
        });
      }
    }
  });
  txn();

  res.json({ ok: true, added, updated, skipped, total: db.prepare('SELECT COUNT(*) as c FROM questions').get().c });
});

// 搜索/过滤
app.get('/api/questions', (req, res) => {
  const { type, q, page = 1, size = 50 } = req.query;
  let sql = 'SELECT * FROM questions WHERE 1=1';
  const params = [];

  if (type) { sql += ' AND type = ?'; params.push(type); }
  if (q)     { sql += ' AND title LIKE ?'; params.push(`%${q}%`); }

  sql += ' ORDER BY id DESC LIMIT ? OFFSET ?';
  params.push(Number(size), (Number(page) - 1) * Number(size));

  const total = db.prepare(sql.replace(/SELECT.*?FROM/, 'SELECT COUNT(*) as c FROM').replace(/ORDER BY.*/, '')).get(...params.slice(0, -2)).c;
  const rows = db.prepare(sql).all(...params);

  // 附带选项
  const getOpts = db.prepare('SELECT * FROM options WHERE question_id = ?');
  const questions = rows.map(row => {
    const opts = getOpts.all(row.id);
    return { ...row, options: opts };
  });

  res.json({ total, page: Number(page), size: Number(size), questions });
});

// 导出全部（分页）
app.get('/api/export', (req, res) => {
  const { type, page = 1, size = 200 } = req.query;
  let sql = 'SELECT * FROM questions WHERE 1=1';
  let countSql = 'SELECT COUNT(*) as c FROM questions WHERE 1=1';
  const params = [];
  const countParams = [];

  if (type) {
    sql += ' AND type = ?';
    countSql += ' AND type = ?';
    params.push(type);
    countParams.push(type);
  }

  const total = db.prepare(countSql).get(...countParams).c;
  const offset = (Number(page) - 1) * Number(size);
  sql += ' ORDER BY id LIMIT ? OFFSET ?';
  params.push(Number(size), offset);

  const questions = db.prepare(sql).all(...params);
  const getOpts = db.prepare('SELECT * FROM options WHERE question_id = ?');
  const data = questions.map(q => {
    const opts = getOpts.all(q.id);
    return {
      type: q.type,
      title: q.title,
      ans: q.answer,
      source: q.source,
      opts: opts.map(o => ({ t: o.text, v: o.value }))
    };
  });
  res.json({ total, page: Number(page), size: Number(size), data });
});

// 按标题批量删除
app.delete('/api/questions', (req, res) => {
  const { titles } = req.body;
  if (!Array.isArray(titles) || titles.length === 0) {
    return res.status(400).json({ error: '请提交 titles 数组' });
  }
  const stmt = db.prepare('DELETE FROM questions WHERE title IN (' + titles.map(() => '?').join(',') + ')');
  // 选项由 CASCADE 自动删除
  const result = stmt.run(...titles);
  res.json({ ok: true, deleted: result.changes });
});

// ── 向量搜索（LanceDB + MiniMax Embeddings）─────────────────

const { initVectorDB, searchVector } = require('./vector');

app.get('/api/search', async (req, res) => {
  try {
    const { q, topK = 5, type } = req.query;
    if (!q) return res.status(400).json({ error: '请提供 q 查询参数' });

    const results = await searchVector(q, Number(topK), type || null);

    // 附带选项
    const getOpts = db.prepare('SELECT * FROM options WHERE question_id = ?');
    const questions = results.map(row => {
      const opts = getOpts.all(row.id);
      return { ...row, options: opts };
    });

    res.json({ query: q, total: questions.length, questions });
  } catch (err) {
    console.error('向量搜索错误:', err);
    res.status(500).json({ error: err.message });
  }
});

// 统计
app.get('/api/stats', (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as c FROM questions').get().c;
  const byType = db.prepare('SELECT type, COUNT(*) as c FROM questions GROUP BY type ORDER BY c DESC').all();
  res.json({ total, byType });
});

app.listen(PORT, async () => {
  console.log(`题库服务已启动: http://localhost:${PORT}`);
  console.log(`  POST /api/questions  — 上传题目`);
  console.log(`  GET  /api/questions  — 搜索题目`);
  console.log(`  GET  /api/search     — 向量语义搜索 (LanceDB)`);
  console.log(`  GET  /api/export     — 导出全部`);
  console.log(`  GET  /api/stats      — 统计`);

  // 初始化向量数据库
  try {
    await initVectorDB(getAllQuestions);
  } catch (err) {
    console.error('向量数据库初始化失败:', err.message);
  }
});
