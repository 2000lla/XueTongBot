/* 本地题库匹配：宁可跳过，也不猜答案。 */
const TYPE_MAP = {
  single: 'single_choice', multiple: 'multi_choice', judge: 'true_false',
  fill: 'fill_blank', short: 'short_answer'
};

// 不忽略英文字母大小写，也不抹掉代码内部空格，避免把不同代码题当成同一题。
export function normalizeText(input) {
  return String(input ?? '').normalize('NFC').replace(/[\u00a0\u200b\ufeff]/g, ' ')
    .replace(/\s+/g, ' ').trim()
    .replace(/(?<=[\u3400-\u9fff]) +(?=[\u3400-\u9fff])/gu, '');
}
export function normalizeStem(input, type) {
  let s = normalizeText(input);
  for (let i = 0; i < 2; i++) {
    s = s.replace(/^\s*(?:第\s*\d+\s*题|\d+\s*[、.．)）])\s*/, '')
      .replace(/^[\[【(（]\s*(?:单选|多选|判断|填空|简答|论述|分析|问答|综合)(?:题)?\s*[\]】)）]\s*/, '');
  }
  s = normalizeText(s.replace(/[（(]\s*\d+(?:\.\d+)?\s*分\s*[)）]\s*$/, ''));
  // 选择和判断题中，平台常在题干末尾追加空括号并替换问号字形。
  if (['single_choice', 'multi_choice', 'true_false'].includes(type)) {
    s = s.replace(/\s*[（(]\s*[)）]\s*$/, '').replace(/[?？]$/, '？');
  }
  return s;
}
function normalizeOption(input) {
  return normalizeText(input);
}
function truth(input) {
  const value = normalizeOption(input).toUpperCase();
  if (['对', '正确', '是', 'TRUE', 'T', '√', 'YES'].includes(value)) return 'TRUE';
  if (['错', '错误', '否', 'FALSE', 'F', '×', 'X', 'NO'].includes(value)) return 'FALSE';
  return null;
}
function keyForOption(input, isJudge) {
  const text = normalizeOption(input);
  return isJudge ? (truth(text) || text) : text;
}
function unpublished(q) {
  return !String(q.answer ?? '').trim() || /(unpublished|未公布|未发布|待公布)/i.test(String(q.answerStatus ?? '').trim());
}
function candidate(page, bank) {
  if ((bank.media || []).length || (page.images || []).length || (page.options || []).some(o => o.image)) {
    return {unsafe:'题目或选项包含图片，无法核对配图，请手动查看'};
  }
  if (page.type === 'single' || page.type === 'multiple' || page.type === 'judge') {
    const judge = page.type === 'judge';
    const source = Array.isArray(bank.options) ? bank.options : [];
    const dest = Array.isArray(page.options) ? page.options : [];
    if (source.length < 2 || source.length !== dest.length) return {incompatible:true};
    const cannotFill = ((Number.isInteger(page.inputCount) && page.inputCount !== dest.length) || page.disabledChoices)
      ? '当前页面没有完整可填写的选项控件，仅供查看' : '';
    const srcValues = source.map(o => keyForOption(o, judge));
    const dstValues = dest.map(o => keyForOption(o.label, judge));
    const dstKeys = dest.map(o => String(o.key || '').toUpperCase());
    if (srcValues.some(x => !x) || dstValues.some(x => !x) ||
        new Set(srcValues).size !== srcValues.length || new Set(dstValues).size !== dstValues.length ||
        new Set(dstKeys).size !== dstKeys.length || dstKeys.some(k => !/^[A-H]$/.test(k))) {
      return {unsafe:'选项内容或标记不唯一，无法安全对应'};
    }
    if (srcValues.some(v => !dstValues.includes(v))) return {incompatible:true};
    if (unpublished(bank)) return {unsafe:'题库未公布答案'};
    const raw = String(bank.answer).trim().toUpperCase();
    let sourceIndexes;
    if (/^[A-H]+$/.test(raw)) {
      sourceIndexes = Array.from(raw, c => c.charCodeAt(0) - 65);
    } else if (judge && truth(raw)) {
      sourceIndexes = [srcValues.indexOf(truth(raw))];
    } else {
      return {unsafe:'题库答案格式无法安全识别'};
    }
    if (sourceIndexes.some(i => i < 0 || i >= source.length) || new Set(sourceIndexes).size !== sourceIndexes.length ||
        ((page.type === 'single' || judge) && sourceIndexes.length !== 1)) {
      return {unsafe:'题库答案与选项不一致'};
    }
    const answer = sourceIndexes.map(i => dstKeys[dstValues.indexOf(srcValues[i])]).sort();
    return {answer, cannotFill};
  }
  if (page.type === 'fill' || page.type === 'short') {
    if (unpublished(bank)) return {unsafe:'题库未公布答案'};
    let cannotFill = '';
    if (page.type === 'fill' && page.blanks !== 1) cannotFill = '多空题无法可靠拆分，仅供查看';
    else if (Number.isInteger(page.textCount) && page.textCount === 0) cannotFill = '当前页面没有可填写的文本控件，仅供查看';
    return {answer:[String(bank.answer).trim()], cannotFill};
  }
  return {unsafe:'题型无法识别'};
}

export function createIndex(questions) {
  const index = new Map();
  for (const q of questions) {
    const key = normalizeStem(q.stem, q.type);
    if (!key) continue;
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(q);
  }
  return index;
}

export function matchQuestion(page, index) {
  const type = TYPE_MAP[page.type];
  if (!type) return {index:page.index, fillable:false, reason:'题型无法识别'};
  const exact = (index.get(normalizeStem(page.stem, type)) || []).filter(q => q.type === type);
  if (!exact.length) return {index:page.index, fillable:false, reason:'题库中没有完全匹配的题干和题型'};
  const checked = exact.map(q => candidate(page, q)).filter(x => !x.incompatible);
  if (!checked.length) return {index:page.index, fillable:false, reason:'题干相同但选项不一致'};
  const unsafe = checked.find(x => x.unsafe);
  if (unsafe) return {index:page.index, fillable:false, reason:unsafe.unsafe};
  const answers = new Map(checked.map(x => [JSON.stringify(x.answer), x.answer]));
  if (answers.size !== 1) return {index:page.index, fillable:false, reason:'相同题目存在冲突答案，请手动核对'};
  const cannotFill = checked.find(x => x.cannotFill)?.cannotFill || '';
  return {index:page.index, fillable:!cannotFill, answer:[...answers.values()][0], reason:cannotFill || '题干、题型和选项匹配'};
}
