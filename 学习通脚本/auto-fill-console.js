/**
 * 学习通作业页面 - 本地题库自动答题脚本
 * 使用方式：在作业作答页面（dowork）打开浏览器控制台，粘贴运行
 * 前提：本地题库服务已启动 (localhost:3456)
 */
(async function autoFillFromLocalBank() {
  const BANK = 'http://localhost:3456/api/questions';
  const DELAY = 300; // 每道题间隔 ms

  // ===== 1. 解析页面题目 =====
  const questionEls = document.querySelectorAll('.questionLi');
  if (!questionEls.length) {
    console.log('❌ 未找到题目元素');
    return;
  }

  const questions = [];
  questionEls.forEach(el => {
    const typeName = el.getAttribute('typeName') || '';
    const titleEl = el.querySelector('.mark_name');
    if (!titleEl) return;

    // 提取纯文本题目（去掉题号和类型标注）
    let title = titleEl.textContent.replace(/^\d+\.\s*/, '').replace(/\(单选题\)|\(多选题\)|\(判断题\)|\(填空题\)/g, '').trim();
    // 压缩空白
    title = title.replace(/\s+/g, '');

    // 获取隐藏 input 中的 question id
    const answerInput = el.querySelector('input[id^="answer"][id$=""]');
    const qidMatch = el.querySelector('input[name^="answer"]')?.name?.match(/\d+$/);
    const qid = qidMatch ? qidMatch[0] : null;
    const typeInput = el.querySelector('input[name^="answertype"]');
    const qtype = typeInput ? parseInt(typeInput.value) : null;

    questions.push({ el, typeName, title, qid, qtype });
  });

  console.log(`📋 解析到 ${questions.length} 道题`);

  // ===== 2. 拉取全部题库到本地 =====
  console.log('📡 拉取题库...');
  let bankQuestions = [];
  try {
    const resp = await fetch('http://localhost:3456/api/export');
    bankQuestions = await resp.json();
    console.log(`📚 题库共 ${bankQuestions.length} 题`);
  } catch (err) {
    console.error('❌ 无法连接题库服务器:', err);
    return;
  }

  // ===== 3. 逐题匹配并填写 =====
  let filled = 0, noAnswer = 0, skipped = 0;

  for (const q of questions) {
    try {
      // 匹配：计算标题相似度（统一压缩空白后比较）
      const qClean = q.title.replace(/\s+/g, '');
      let best = null, bestScore = 0;
      for (const dbq of bankQuestions) {
        if (dbq.type !== q.typeName) continue; // 同题型才比
        const dbClean = dbq.title.replace(/\s+/g, '');
        if (qClean === dbClean) {
          best = dbq; bestScore = 1; break; // 精确匹配直接跳出
        }
        const score = similarity(qClean, dbClean);
        if (score > bestScore) { bestScore = score; best = dbq; }
      }

      if (!best || bestScore < 0.5) {
        console.log(`⏭️  第${questions.indexOf(q)+1}题: 匹配度过低(${Math.round(bestScore*100)}%) → "${q.title.substring(0,40)}"`);
        noAnswer++;
        continue;
      }

      const answer = best.ans || best.answer;
      if (!answer) {
        console.log(`⏭️  第${questions.indexOf(q)+1}题: 题库中答案为空 → "${q.title.substring(0,40)}"`);
        noAnswer++;
        continue;
      }

      const fillResult = fillAnswer(q, answer, best);
      if (fillResult) {
        console.log(`✅ 第${questions.indexOf(q)+1}题 [${q.typeName}]: ${answer} (匹配度${Math.round(bestScore*100)}%) → "${q.title.substring(0,40)}"`);
        filled++;
      } else {
        console.log(`⚠️  第${questions.indexOf(q)+1}题: 答案=${answer} 但填写失败`);
        skipped++;
      }

      await sleep(DELAY);
    } catch (err) {
      console.error(`❌ 第${questions.indexOf(q)+1}题出错:`, err);
      skipped++;
    }
  }

  console.log(`\n📊 完成: 填入${filled} | 无答案${noAnswer} | 失败${skipped} | 共${questions.length}`);

  // ===== 辅助函数 =====
  function fillAnswer(q, answer, dbq) {
    const el = q.el;

    if (q.typeName === '单选题') {
      // 单选题: 答案通常是一个字母 A/B/C/D
      const letter = answer.trim()[0].toUpperCase();
      // 方法1: 用 data 属性精确匹配
      let choiceEl = el.querySelector(`.num_option[data="${letter}"]`);
      if (choiceEl) {
        choiceEl.parentElement.click();
        return true;
      }
      // 方法2: aria-label 包含 "A "
      const choiceDiv = el.querySelector(`.answerBg[aria-label*="${letter} "]`);
      if (choiceDiv) {
        choiceDiv.click();
        return true;
      }
      // 方法3: 遍历选项文本匹配
      if (dbq.options?.length) {
        const opt = dbq.options.find(o => o.label === answer.trim());
        if (opt) {
          const alts = el.querySelectorAll('.answerBg');
          for (const alt of alts) {
            if (alt.textContent.includes(opt.text)) {
              alt.click();
              return true;
            }
          }
        }
      }
      return false;
    }

    if (q.typeName === '多选题') {
      // 多选题: 答案可能是 "AC" 或 "A、C" 等
      const letters = answer.replace(/[^A-Za-z]/g, '').toUpperCase().split('');
      let allOk = true;
      for (const letter of letters) {
        // 优先用 data 属性精确匹配
        let el2 = el.querySelector(`.num_option[data="${letter}"]`);
        if (el2) {
          el2.parentElement.click();
        } else {
          // 兜底: aria-label 匹配
          const choiceDiv = el.querySelector(`.answerBg[aria-label*="${letter} "]`);
          if (choiceDiv) choiceDiv.click();
          else allOk = false;
        }
      }
      return allOk;
    }

    if (q.typeName === '判断题') {
      // 判断题: 答案是对/错 或 true/false
      const isTrue = answer === '对' || answer === 'true' || answer === '√' || answer === '正确' || answer === 'A';
      // 用 data 属性精确匹配: data="true"→对, data="false"→错
      const targetData = isTrue ? 'true' : 'false';
      const choiceSpan = el.querySelector(`.answerBg .num_option[data="${targetData}"]`);
      if (choiceSpan) {
        choiceSpan.parentElement.click();
        return true;
      }
      // 兜底: 用 textContent 包含匹配
      const target = isTrue ? '对' : '错';
      const choiceDivs = el.querySelectorAll('.answerBg');
      for (const div of choiceDivs) {
        if (div.textContent.includes(target)) {
          div.click();
          return true;
        }
      }
      return false;
    }

    if (q.typeName === '填空题') {
      // 填空题: 答案可能含分号分隔多个空，如 "操作码；地址码"
      const parts = answer.split(/[;；、，,]/).map(s => s.trim()).filter(Boolean);
      // 找到所有填空 textarea（UEditor 初始化后会隐藏原生 textarea，但 ID 不变）
      const answerRows = el.querySelectorAll('.Answer');
      const textareas = el.querySelectorAll('textarea[id^="answerEditor"]');
      const editorCount = Math.max(answerRows.length, textareas.length, parts.length);

      for (let i = 0; i < Math.min(parts.length, editorCount); i++) {
        const text = parts[i];
        // 优先使用 UEditor API
        if (textareas[i] && typeof UE !== 'undefined') {
          try {
            const editor = UE.getEditor(textareas[i].id);
            if (editor && editor.setContent) {
              editor.setContent(text);
              continue;
            }
          } catch(e) {}
        }
        // fallback: 尝试所有可能的 textarea
        if (textareas[i]) {
          textareas[i].value = text;
          textareas[i].dispatchEvent(new Event('input', { bubbles: true }));
          textareas[i].dispatchEvent(new Event('change', { bubbles: true }));
          // 触发 contentChange 回调
          textareas[i].dispatchEvent(new Event('blur', { bubbles: true }));
        }
      }
      return parts.length > 0;
    }

    return false;
  }

  function similarity(a, b) {
    // 简单的 dice coefficient
    if (a === b) return 1;
    if (!a || !b) return 0;
    if (a.length < 2 || b.length < 2) return a === b ? 1 : 0;

    const bigrams = s => {
      const grams = new Set();
      for (let i = 0; i < s.length - 1; i++) grams.add(s.substring(i, i + 2));
      return grams;
    };
    const ga = bigrams(a);
    const gb = bigrams(b);
    let intersection = 0;
    for (const g of ga) { if (gb.has(g)) intersection++; }
    return (2.0 * intersection) / (ga.size + gb.size);
  }

  function sleep(ms) {
    return new Promise(r => setTimeout(r, ms));
  }
})();
