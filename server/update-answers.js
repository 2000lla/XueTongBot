// 从本地 JSON 数组读取更新项，每项包含 id 和 ans。
const http = require('http');
const fs = require('node:fs');
const path = require('node:path');

const source = path.join(__dirname, 'answers.local.json');
if (!fs.existsSync(source)) {
  throw new Error('请先在 server/answers.local.json 提供本地答案数据');
}
const answers = JSON.parse(fs.readFileSync(source, 'utf8'));
if (!Array.isArray(answers) || !answers.length || answers.some(item =>
  !item || !Number.isSafeInteger(item.id) || item.id <= 0 || typeof item.ans !== 'string'
)) {
  throw new Error('答案须为非空数组，每项须包含正整数 id 和字符串 ans');
}

// 先获取每道题的完整信息用于更新
function getQuestion(id) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3456/api/questions?size=1&q=${id}`, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve(JSON.parse(data)); }
        catch(e) { reject(e); }
      });
    });
  });
}

// 直接通过 export 获取全部，然后构造更新请求
async function updateAll() {
  // 先获取全部题目
  const all = await new Promise((resolve, reject) => {
    http.get('http://localhost:3456/api/export', res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    });
  });

  // 构造带答案的完整题目列表
  const ansMap = new Map(answers.map(a => [parseInt(a.id), a.ans]));
  let count = 0;
  const toUpdate = [];

  for (const q of all) {
    const newAns = ansMap.get(q.id);
    if (newAns !== undefined) {
      toUpdate.push({
        type: q.type,
        title: q.title,
        ans: newAns,
        source: q.source || '',
        opts: (q.opts || []).map(o => ({ l: o.l || '', t: o.t || '', v: o.v || '' }))
      });
      count++;
    }
  }

  console.log(`准备更新 ${count} 道题...`);

  // POST 更新
  const body = JSON.stringify(toUpdate);
  const result = await new Promise((resolve, reject) => {
    const req = http.request({
      hostname: 'localhost', port: 3456, path: '/api/questions',
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(body) }
    }, res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    });
    req.on('error', reject);
    req.write(body);
    req.end();
  });

  console.log('结果:', JSON.stringify(result, null, 2));

  // 最终统计
  const stats = await new Promise((resolve, reject) => {
    http.get('http://localhost:3456/api/stats', res => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => resolve(JSON.parse(data)));
    });
  });
  console.log('\n最终统计:');
  console.log(`  总题数: ${stats.total}`);
  for (const t of stats.byType) {
    console.log(`  ${t.type}: ${t.c}`);
  }
}

updateAll().catch(console.error);
