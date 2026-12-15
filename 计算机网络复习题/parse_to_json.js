/**
 * Parse 计算机网络复习题 Markdown files → Questions.json
 * Output: VitalWatch/Resources/Questions.json
 */
const fs = require('fs');
const path = require('path');

const BASE = __dirname;
const OUTPUT = path.join(BASE, '..', 'VitalWatch', 'VitalWatch', 'Resources', 'Questions.json');

// ── Helpers ──────────────────────────────────────────────

// Match: > **答案：C**  or  > **答案:** text
function extractAnswer(line) {
  // Answer inside bold: > **答案：C**
  let m = line.match(/^>\s*\*\*答案[：:](.+?)\*\*/);
  if (m) return m[1].trim();
  // Answer with bold closed before content: > **答案：** text
  m = line.match(/^>\s*\*\*答案[：:]\*\*\s*(.+)/);
  if (m) return m[1].trim();
  return null;
}

// Check if line is the START of a multi-line answer: > **答案：**
function isAnswerHeader(line) {
  return /^>\s*\*\*答案[：:]\*\*\s*$/.test(line.trim());
}

function cleanTitle(text) {
  return text.replace(/^\*\*Q?\d+\.\*\*\s*/, '').trim();
}

function isHeading(line) {
  return /^#\s/.test(line.trim());
}

// Split into question blocks, skipping headings
function splitQuestions(text) {
  const all = text.split(/\n(?=\*\*Q?\d+\.\*\*)/);
  return all.filter(block => {
    const trimmed = block.trim();
    if (!trimmed) return false;
    if (isHeading(trimmed.split('\n')[0])) return false;
    return true;
  });
}

// ── Parse 复习题1 (single choice) ────────────────────────

function parseReview1(text) {
  const questions = [];
  const blocks = splitQuestions(text);
  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    const title = cleanTitle(lines[0]);
    const options = [];
    let answer = '';
    for (let i = 1; i < lines.length; i++) {
      const a = extractAnswer(lines[i]);
      if (a !== null) { answer = a; continue; }
      if (/^[A-D][\.\s．]/.test(lines[i])) options.push(lines[i]);
    }
    if (title) {
      questions.push({ id: questions.length + 1, type: 'single', title, options, answer });
    }
  }
  return { id: 'review1', title: '复习题1 - 单选题', count: questions.length, questions };
}

// ── Parse 复习题2 (judge) ────────────────────────────────

function parseReview2(text) {
  const questions = [];
  const blocks = splitQuestions(text);
  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    const title = cleanTitle(lines[0]);
    let answer = '';
    for (let i = 1; i < lines.length; i++) {
      const a = extractAnswer(lines[i]);
      if (a !== null) { answer = a; break; }
    }
    if (title) {
      questions.push({ id: questions.length + 1, type: 'judge', title, options: [], answer });
    }
  }
  return { id: 'review2', title: '复习题2 - 判断题', count: questions.length, questions };
}

// ── Parse review3/review4 (multi-line answers) ────────────

function parseWithMultiLineAnswer(text, type, setId, titleStr) {
  const questions = [];
  const blocks = splitQuestions(text);
  for (const block of blocks) {
    const lines = block.split('\n');
    const title = cleanTitle(lines[0].trim());
    // Find answer: either inline (> **答案：X**) or header (> **答案：** followed by > lines)
    let answerLines = [];
    let inAnswer = false;
    for (let i = 1; i < lines.length; i++) {
      const trimmed = lines[i].trim();
      const inline = extractAnswer(trimmed);
      if (inline !== null) {
        answerLines.push(inline);
      } else if (isAnswerHeader(trimmed)) {
        inAnswer = true;
      } else if (inAnswer && trimmed.startsWith('>')) {
        answerLines.push(trimmed.replace(/^>\s*/, ''));
      } else if (inAnswer && !trimmed.startsWith('>')) {
        inAnswer = false;
      }
    }
    const answer = answerLines.join('\n').trim();
    if (title) {
      questions.push({ id: questions.length + 1, type, title, options: [], answer });
    }
  }
  return { id: setId, title: titleStr, count: questions.length, questions };
}

function parseReview3(text) {
  return parseWithMultiLineAnswer(text, 'calc', 'review3', '复习题3 - 计算题');
}

function parseReview4(text) {
  return parseWithMultiLineAnswer(text, 'short', 'review4', '复习题4 - 简答题');
}

// ── Parse 复习题5 (fill blank) ───────────────────────────

function parseReview5(text) {
  const questions = [];
  const blocks = splitQuestions(text);
  for (const block of blocks) {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    const title = cleanTitle(lines[0]);
    let answer = '';
    for (let i = 1; i < lines.length; i++) {
      const a = extractAnswer(lines[i]);
      if (a !== null) { answer = a; break; }
    }
    if (title) {
      questions.push({ id: questions.length + 1, type: 'fill', title, options: [], answer });
    }
  }
  return { id: 'review5', title: '复习题5 - 填空题', count: questions.length, questions };
}

// ── Parse Mock Exam ──────────────────────────────────────

function parseMockExam(paperText, answerText) {
  // Extract answer arrays from answer file tables
  function parseTableAnswers(text, sectionLabel) {
    const results = [];
    const section = text.split(new RegExp(`##\\s+${sectionLabel}`))[1]?.split('\n##')[0] || '';
    for (const line of section.split('\n')) {
      if (!line.startsWith('|') || line.includes('---') || line.includes('题号')) continue;
      const cells = line.split('|').map(c => c.trim()).filter(Boolean);
      if (sectionLabel.startsWith('三') || sectionLabel.startsWith('四') || sectionLabel.startsWith('五')) {
        // | 1 | answer text |
        if (cells.length >= 2) results.push(cells[1]);
      } else {
        // | 答案 | C | D | ... |
        for (let i = 1; i < cells.length; i++) {
          if (cells[i] && cells[i] !== '答案') results.push(cells[i]);
        }
      }
    }
    return results;
  }

  const singleAns = parseTableAnswers(answerText, '一、单选题');
  const judgeAns = parseTableAnswers(answerText, '二、判断题');
  const fillAns = parseTableAnswers(answerText, '三、填空题');
  const calcAns = parseTableAnswers(answerText, '五、计算题');

  // Parse short answers as full text blocks
  const shortAnswerSection = answerText.split('## 四、简答题')[1]?.split('## 五、')[0] || '';
  const shortAnsBlocks = shortAnswerSection.split(/\n(?=\*\*\d+\.\s*)/)
    .filter(b => b.trim() && !/^#/.test(b.trim()))
    .map(b => b.trim());

  // Parse question text from paper, section by section
  let allQuestions = [];
  let globalId = 1;

  const sectionDefs = [
    { label: '一、单选题', type: 'single', ans: singleAns },
    { label: '二、判断题', type: 'judge', ans: judgeAns },
    { label: '三、填空题', type: 'fill', ans: fillAns },
  ];

  for (const sec of sectionDefs) {
    const secText = paperText.split(`## ${sec.label}`)[1]?.split('\n## ')[0] || '';
    const qBlocks = secText.split(/\n(?=\*\*\d+\.\*\*\s*)/);
    let ansIdx = 0;
    for (const block of qBlocks) {
      const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
      const title = lines[0].replace(/^\*\*\d+\.\*\*\s*/, '').trim();
      if (!title || title.startsWith('（共') || title.startsWith('每题')) continue;
      let options = [];
      if (sec.type === 'single') {
        options = lines.slice(1).filter(l => /^[A-D][\s\.．]/.test(l));
      }
      const answer = sec.ans[ansIdx] || '';
      ansIdx++;
      allQuestions.push({ id: globalId++, type: sec.type, title, options, answer });
    }
  }

  // Short answer from paper
  const shortPaperSection = paperText.split('## 四、简答题')[1]?.split('\n## 五、')[0] || '';
  const shortQBlocks = shortPaperSection.split(/\n(?=\*\*\d+\.\*\*\s*)/);
  let shortIdx = 0;
  for (const block of shortQBlocks) {
    const title = block.split('\n')[0].trim().replace(/^\*\*\d+\.\*\*\s*/, '').trim();
    if (!title || title.startsWith('（共') || title.startsWith('每题')) continue;
    const answer = shortAnsBlocks[shortIdx] || '';
    shortIdx++;
    allQuestions.push({ id: globalId++, type: 'short', title, options: [], answer });
  }

  // Calc from paper
  const calcPaperSection = paperText.split('## 五、计算题')[1]?.split('\n---')[0] || '';
  const calcQBlocks = calcPaperSection.split(/\n(?=\*\*\d+\.\*\*\s*)/);
  let calcIdx = 0;
  for (const block of calcQBlocks) {
    const title = block.split('\n')[0].trim().replace(/^\*\*\d+\.\*\*\s*/, '').trim();
    if (!title || title.startsWith('（共') || title.startsWith('每题')) continue;
    const answer = calcAns[calcIdx] || '';
    calcIdx++;
    allQuestions.push({ id: globalId++, type: 'calc', title, options: [], answer });
  }

  return { id: 'mock_exam', title: '模拟试卷 (100分)', count: allQuestions.length, questions: allQuestions };
}

// ── Main ──────────────────────────────────────────────────

function main() {
  const review1 = parseReview1(fs.readFileSync(path.join(BASE, '复习题1_合并版.md'), 'utf8'));
  const review2 = parseReview2(fs.readFileSync(path.join(BASE, '复习题2_合并版.md'), 'utf8'));
  const review3 = parseReview3(fs.readFileSync(path.join(BASE, '复习题3_合并版.md'), 'utf8'));
  const review4 = parseReview4(fs.readFileSync(path.join(BASE, '复习题4_合并版.md'), 'utf8'));
  const review5 = parseReview5(fs.readFileSync(path.join(BASE, '复习题5_合并版.md'), 'utf8'));
  const mockPaper = fs.readFileSync(path.join(BASE, '计算机网络模拟试卷.md'), 'utf8');
  const mockAnswer = fs.readFileSync(path.join(BASE, '计算机网络模拟试卷_答案.md'), 'utf8');
  const mockExam = parseMockExam(mockPaper, mockAnswer);

  // ── Regroup all questions by type ────────────────────────
  const allQuestions = [
    ...review1.questions, ...review2.questions,
    ...review3.questions, ...review4.questions, ...review5.questions,
    ...mockExam.questions
  ];

  const typeGroups = {
    single: { id: 'single', title: '单选题', icon: 'doc.text.fill', color: 'blue', questions: [] },
    judge:  { id: 'judge',  title: '判断题', icon: 'checkmark.circle.fill', color: 'green', questions: [] },
    fill:   { id: 'fill',   title: '填空题', icon: 'pencil.circle.fill', color: 'teal', questions: [] },
    short:  { id: 'short',  title: '简答题', icon: 'text.bubble.fill', color: 'purple', questions: [] },
    calc:   { id: 'calc',   title: '计算题', icon: 'function', color: 'orange', questions: [] },
  };

  for (const q of allQuestions) {
    if (typeGroups[q.type]) {
      typeGroups[q.type].questions.push(q);
    }
  }

  // Re-index questions within each group
  const sets = Object.values(typeGroups)
    .filter(g => g.questions.length > 0)
    .map(g => ({
      id: g.id,
      title: g.title,
      count: g.questions.length,
      questions: g.questions.map((q, i) => ({ ...q, id: i + 1 }))
    }));

  const data = { sets };

  fs.mkdirSync(path.dirname(OUTPUT), { recursive: true });
  fs.writeFileSync(OUTPUT, JSON.stringify(data, null, 2), 'utf8');

  const total = data.sets.reduce((s, set) => s + set.count, 0);
  console.log(`✅ ${total} questions in ${data.sets.length} type groups → ${OUTPUT}`);
  for (const s of data.sets) {
    console.log(`   ${s.id}: ${s.title} — ${s.count} Qs`);
  }
}

main();
