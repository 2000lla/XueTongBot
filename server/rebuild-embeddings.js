/**
 * 全量重建向量索引
 * 用法: node rebuild-embeddings.js
 */

const Database = require('better-sqlite3');
const path = require('path');
const { rebuildEmbeddings, initVectorDB } = require('./vector');

// ── 从 SQLite 读取全部题目 ──────────────────────────────

const dbPath = path.join(__dirname, 'data', 'bank.db');
const fallbackPath = path.join(__dirname, 'bank.db');
const fs = require('fs');

const actualPath = fs.existsSync(dbPath) ? dbPath : fallbackPath;
if (!fs.existsSync(actualPath)) {
  console.error('❌ 找不到 bank.db');
  process.exit(1);
}

const sqlite = new Database(actualPath);

function getAllQuestions() {
  return sqlite.prepare('SELECT id, type, title, answer, source FROM questions ORDER BY id').all();
}

// ── 主流程 ───────────────────────────────────────────────

(async () => {
  try {
    console.log('🔨 开始重建向量索引...\n');
    await initVectorDB(getAllQuestions);
    console.log('\n✅ 向量索引重建完成');
  } catch (err) {
    console.error('❌ 重建失败:', err.message);
    process.exit(1);
  } finally {
    sqlite.close();
  }
})();
