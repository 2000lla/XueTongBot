const fs = require('fs');
const path = require('path');

const BASE = __dirname;
const API = 'http://localhost:3456/api/questions';

function parseFile1(filePath) {
  // 单选题: Q1-Q60
  const content = fs.readFileSync(filePath, 'utf-8');
  const questions = [];
  const blocks = content.split(/\*\*Q\d+\.\*\*/);
  const numbers = [...content.matchAll(/\*\*Q(\d+)\.\*\*/g)].map(m => parseInt(m[1]));

  for (let i = 0; i < numbers.length; i++) {
    const block = blocks[i + 1];
    if (!block) continue;
    const lines = block.trim().split('\n');
    const title = lines[0].trim();
    const opts = [];
    let answer = '';
    for (const line of lines) {
      if (/^[A-D]\.\s/.test(line.trim())) {
        const label = line.trim()[0];
        const text = line.trim().substring(3).trim();
        opts.push({ label, text, value: label });
      }
      if (line.includes('**答案：')) {
        answer = line.match(/\*\*答案：([A-D])\*\*/)?.[1] || '';
      }
    }
    questions.push({
      type: '单选题',
      title,
      answer,
      source: '复习作业1',
      opts,
    });
  }
  return questions;
}

function parseFile2(filePath) {
  // 判断题: Q1-Q35
  const content = fs.readFileSync(filePath, 'utf-8');
  const questions = [];
  const blocks = content.split(/\*\*Q\d+\.\*\*/);
  const numbers = [...content.matchAll(/\*\*Q(\d+)\.\*\*/g)].map(m => parseInt(m[1]));

  for (let i = 0; i < numbers.length; i++) {
    const block = blocks[i + 1];
    if (!block) continue;
    const lines = block.trim().split('\n');
    const title = lines[0].trim();
    let answer = '';
    for (const line of lines) {
      if (line.includes('**答案：')) {
        const raw = line.match(/\*\*答案：(.+?)\*\*/)?.[1] || '';
        answer = raw.includes('✓') || raw.includes('正确') ? '正确' : '错误';
      }
    }
    questions.push({
      type: '判断题',
      title,
      answer,
      source: '复习作业2',
      opts: [
        { label: 'A', text: '正确', value: '正确' },
        { label: 'B', text: '错误', value: '错误' },
      ],
    });
  }
  return questions;
}

function parseFile3(filePath) {
  // 计算题: Q1-Q6
  const content = fs.readFileSync(filePath, 'utf-8');
  const questions = [];
  const blocks = content.split(/\*\*Q\d+\.\*\*/);
  const numbers = [...content.matchAll(/\*\*Q(\d+)\.\*\*/g)].map(m => parseInt(m[1]));

  for (let i = 0; i < numbers.length; i++) {
    const block = blocks[i + 1];
    if (!block) continue;
    const lines = block.trim().split('\n');
    const title = lines[0].trim();
    // Collect answer after > **答案：**
    const answerStart = block.indexOf('> **答案：**');
    const answerText = answerStart >= 0
      ? block.substring(answerStart).replace('> **答案：**', '').trim()
      : '';
    questions.push({
      type: '计算题',
      title,
      answer: answerText.substring(0, 2000),
      source: '复习作业3',
    });
  }
  return questions;
}

function parseFile4(filePath) {
  // 简答题: Q1-Q4
  const content = fs.readFileSync(filePath, 'utf-8');
  const questions = [];
  const blocks = content.split(/\*\*Q\d+\.\*\*/);
  const numbers = [...content.matchAll(/\*\*Q(\d+)\.\*\*/g)].map(m => parseInt(m[1]));

  for (let i = 0; i < numbers.length; i++) {
    const block = blocks[i + 1];
    if (!block) continue;
    const title = block.substring(0, block.indexOf('\n\n>')).trim();
    const answerStart = block.indexOf('> **答案：**');
    const answerText = answerStart >= 0
      ? block.substring(answerStart).replace('> **答案：**', '').trim()
      : '';
    questions.push({
      type: '简答题',
      title,
      answer: answerText.substring(0, 2000),
      source: '复习作业4',
    });
  }
  return questions;
}

function parseFile5(filePath) {
  // 填空题: Q1-Q26
  const content = fs.readFileSync(filePath, 'utf-8');
  const questions = [];
  const blocks = content.split(/\*\*Q\d+\.\*\*/);
  const numbers = [...content.matchAll(/\*\*Q(\d+)\.\*\*/g)].map(m => parseInt(m[1]));

  for (let i = 0; i < numbers.length; i++) {
    const block = blocks[i + 1];
    if (!block) continue;
    const title = block.substring(0, block.indexOf('\n>')).trim();
    const answerStart = block.indexOf('> **答案：**');
    const answerText = answerStart >= 0
      ? block.substring(answerStart).replace('> **答案：**', '').trim()
      : '';
    questions.push({
      type: '填空题',
      title,
      answer: answerText.substring(0, 2000),
      source: '复习作业5',
    });
  }
  return questions;
}

async function upload(questions, label) {
  const BATCH = 50;
  let total = 0;
  for (let i = 0; i < questions.length; i += BATCH) {
    const batch = questions.slice(i, i + BATCH);
    const resp = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(batch),
    });
    const result = await resp.json();
    if (result.ok) {
      total += result.added + result.updated;
      console.log(`  ${label} 批次 ${Math.floor(i/BATCH)+1}: +${result.added} 新增, ${result.updated} 更新`);
    } else {
      console.error(`  ${label} 批次 ${Math.floor(i/BATCH)+1} 失败:`, result);
    }
  }
  return total;
}

async function main() {
  console.log('=== 解析题库文件 ===\n');

  const files = [
    { path: '复习题1_合并版.md', parser: parseFile1, label: '复习题1(单选题)' },
    { path: '复习题2_合并版.md', parser: parseFile2, label: '复习题2(判断题)' },
    { path: '复习题3_合并版.md', parser: parseFile3, label: '复习题3(计算题)' },
    { path: '复习题4_合并版.md', parser: parseFile4, label: '复习题4(简答题)' },
    { path: '复习题5_合并版.md', parser: parseFile5, label: '复习题5(填空题)' },
  ];

  let grandTotal = 0;
  for (const f of files) {
    const filePath = path.join(BASE, f.path);
    if (!fs.existsSync(filePath)) {
      console.log(`  ${f.label}: 文件不存在，跳过`);
      continue;
    }
    const questions = f.parser(filePath);
    console.log(`  ${f.label}: 解析到 ${questions.length} 题`);
    const count = await upload(questions, f.label);
    grandTotal += count;
  }

  console.log(`\n=== 完成，共上传/更新 ${grandTotal} 题 ===`);

  // 显示最终统计
  const statsResp = await fetch('http://localhost:3456/api/stats');
  const stats = await statsResp.json();
  console.log(`\n题库总计: ${stats.total} 题`);
  for (const t of stats.byType) {
    console.log(`  ${t.type}: ${t.c} 题`);
  }
}

main().catch(console.error);
