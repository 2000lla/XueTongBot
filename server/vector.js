/**
 * LanceDB 向量搜索模块
 * 用 MiniMax Embeddings API 生成向量 + LanceDB 存储和检索
 */

const lancedb = require('@lancedb/lancedb');
const path = require('path');

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY?.trim();
const MINIMAX_EMBED_URL = 'https://api.minimax.chat/v1/embeddings';
const EMBED_MODEL = 'embo-01';
const EMBED_DIM = 1536;
const BATCH_SIZE = 50; // 每批最多 50 条

// LanceDB 实例
let db = null;
let vectorTable = null;

// ── MiniMax Embeddings ────────────────────────────────────

async function minimaxEmbed(texts, type) {
  if (!MINIMAX_API_KEY) {
    throw new Error('请先设置 MINIMAX_API_KEY 再使用向量检索');
  }
  const resp = await fetch(MINIMAX_EMBED_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${MINIMAX_API_KEY}`,
    },
    body: JSON.stringify({ model: EMBED_MODEL, texts, type }),
  });
  const data = await resp.json();
  if (!data.vectors) {
    throw new Error(`MiniMax embeddings error: ${JSON.stringify(data)}`);
  }
  return data.vectors;
}

// ── 构建待索引文本 ───────────────────────────────────────

function buildIndexText(q) {
  // 拼接类型+题干+答案，让向量包含更多语义信息
  const typeMap = { single: '单选题', judge: '判断题', fill: '填空题', short: '简答题', calc: '计算题' };
  const typeLabel = typeMap[q.type] || q.type || '';
  return `${typeLabel} ${q.title} ${q.answer || ''}`.trim();
}

// ── 初始化向量数据库 ──────────────────────────────────────

async function initVectorDB(getAllQuestions) {
  const dataDir = path.join(__dirname, 'data');
  const fs = require('fs');
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

  db = await lancedb.connect(dataDir);

  // 检查已有表
  const existingTables = await db.tableNames();
  const needsRebuild = !existingTables.includes('questions_vectors');

  if (needsRebuild) {
    console.log('[vector] 首次运行，构建向量索引...');
    await rebuildEmbeddings(getAllQuestions);
  } else {
    vectorTable = await db.openTable('questions_vectors');
    const count = await vectorTable.countRows();
    console.log(`[vector] 向量表已加载，共 ${count} 条`);
  }

  return { db, vectorTable };
}

// ── 全量重建向量索引 ──────────────────────────────────────

async function rebuildEmbeddings(getAllQuestions) {
  const questions = getAllQuestions();
  if (!questions || questions.length === 0) {
    console.log('[vector] 没有题目，跳过向量构建');
    return;
  }

  console.log(`[vector] 开始向量化 ${questions.length} 道题目...`);

  // 生成所有 embedding（分批）
  const allVectors = [];
  for (let i = 0; i < questions.length; i += BATCH_SIZE) {
    const batch = questions.slice(i, i + BATCH_SIZE);
    const texts = batch.map(q => buildIndexText(q));
    const vectors = await minimaxEmbed(texts, 'db');
    allVectors.push(...vectors);
    console.log(`[vector] 进度 ${Math.min(i + BATCH_SIZE, questions.length)}/${questions.length}`);
  }

  // 构建 LanceDB 数据
  const records = questions.map((q, idx) => ({
    id: q.id,
    type: q.type || '未知',
    title: q.title,
    answer: q.answer || '',
    source: q.source || '',
    vector: allVectors[idx],
  }));

  // 创建/覆盖表
  if (vectorTable) {
    // 删除旧表重建
    await db.dropTable('questions_vectors');
  }

  vectorTable = await db.createTable('questions_vectors', records, { mode: 'overwrite' });
  console.log(`[vector] 向量索引构建完成，${records.length} 条`);

  return vectorTable;
}

// ── 向量搜索 ──────────────────────────────────────────────

const TYPE_MAP = {
  single: '单选题', judge: '判断题', fill: '填空题', short: '简答题', calc: '计算题',
};

function resolveType(filter) {
  if (!filter) return null;
  return TYPE_MAP[filter] || filter; // 短码→中文，或直接使用传入值
}

async function searchVector(query, topK = 5, typeFilter = null) {
  if (!vectorTable) throw new Error('向量表未初始化');

  // 1. 查询向量化
  const [queryVector] = await minimaxEmbed([query], 'query');

  // 2. LanceDB 向量搜索
  let search = vectorTable.vectorSearch(queryVector).limit(topK);

  const resolvedType = resolveType(typeFilter);
  if (resolvedType) {
    search = search.where(`type = '${resolvedType}'`);
  }

  const results = await search.toArray();

  return results.map(r => ({
    id: r.id,
    type: r.type,
    title: r.title,
    answer: r.answer,
    source: r.source,
  }));
}

module.exports = { initVectorDB, searchVector, rebuildEmbeddings };
