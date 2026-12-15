'use strict';
const $ = id => document.getElementById(id);
const state = {bankId:'', banks:[], page:1, total:0, query:'', frames:[], matches:[], tabId:null, mode:'page', searchSequence:0};
const typeNames = {single_choice:'单选题',multi_choice:'多选题',true_false:'判断题',fill_blank:'填空题',short_answer:'简答题',single:'单选题',multiple:'多选题',judge:'判断题',fill:'填空题',short:'简答题'};
function status(text, tone = '') { $('status').textContent = text; $('status').className = 'status ' + tone; }
async function send(message) {
  const result = await chrome.runtime.sendMessage(message);
  if (!result?.ok) throw new Error(result?.error || '扩展后台没有响应');
  return result;
}
function invalidatePage() { state.frames = []; state.matches = []; state.tabId = null; $('apply').disabled = true; $('page-results').replaceChildren(); }
function setBusy(busy) { $('bank').disabled = busy; $('refresh').disabled = busy; $('scan').disabled = busy; if (busy) $('apply').disabled = true; }
function make(tag, text, className) {
  const el = document.createElement(tag);
  if (text != null) el.textContent = text;
  if (className) el.className = className;
  return el;
}
function setMode(mode) {
  state.mode = mode;
  $('page-view').hidden = mode !== 'page'; $('search-view').hidden = mode !== 'search';
  $('tab-page').classList.toggle('active', mode === 'page');
  $('tab-search').classList.toggle('active', mode === 'search');
  if (mode === 'search' && state.bankId && !$('search-results').children.length) browse(1);
}
async function refreshBanks() {
  try {
    status('正在读取题库…');
    const r = await send({type:'LIST_BANKS'});
    state.banks = r.banks;
    const select = $('bank'); select.replaceChildren();
    if (!r.banks.length) {
      select.add(new Option('当前账号没有题库', ''));
      state.bankId = ''; status('已连接，但当前账号没有题库。'); return;
    }
    for (const b of r.banks) select.add(new Option(`${b.name}（${b.questionCount} 题）`, b.id));
    state.bankId = r.banks.some(b => b.id === r.selectedBank) ? r.selectedBank : r.banks[0].id;
    select.value = state.bankId;
    if (r.selectedBank !== state.bankId) await send({type:'SELECT_BANK', bankId:state.bankId});
    status(`已连接 ${r.banks.length} 个题库。`, 'success');
    if (state.mode === 'search') await browse(1);
  } catch (e) {
    state.bankId = ''; $('bank').replaceChildren(new Option('请先设置令牌', ''));
    status(e.message, 'error');
  }
}
async function browse(page) {
  if (!state.bankId) return status('请先连接并选择题库', 'error');
  const sequence = ++state.searchSequence;
  const bankId = state.bankId, query = state.query;
  $('search-results').replaceChildren(); $('prev').disabled = $('next').disabled = true;
  try {
    status('正在读取题目…');
    const r = await send({type:'SEARCH',bankId,page,query});
    if (sequence !== state.searchSequence || bankId !== state.bankId) return;
    state.page = r.page; state.total = r.total;
    for (const q of r.questions) $('search-results').appendChild(questionCard(q));
    if (!r.questions.length) $('search-results').appendChild(make('p','没有找到题目。','hint'));
    $('page-label').textContent = `第 ${r.page} 页，共 ${r.total} 题`;
    $('prev').disabled = r.page <= 1; $('next').disabled = r.page * r.size >= r.total;
    status(`已读取 ${r.questions.length} 题。`, 'success');
  } catch (e) { if (sequence === state.searchSequence) status(e.message, 'error'); }
}
function imageFor(parent, media) {
  if (!/^[0-9a-f]{64}$/.test(String(media.id || ''))) return;
  const img = document.createElement('img'); img.alt = '题目配图';
  parent.appendChild(img);
  send({type:'MEDIA', id:media.id}).then(r => { img.src = r.dataUrl; })
    .catch(() => { img.replaceWith(make('p','配图加载失败','skipped')); });
}
function questionCard(q) {
  const card = make('article', null, 'card');
  card.append(make('p', `${typeNames[q.type] || q.type || '题目'}${q.chapter ? ' · ' + q.chapter : ''}`, 'meta'));
  card.append(make('h2', q.stem || '（图片题）'));
  for (const m of q.media || []) if (m.target === 'stem') imageFor(card, m);
  (q.options || []).forEach((option, i) => {
    card.append(make('p', `${String.fromCharCode(65 + i)}. ${option}`));
    for (const m of q.media || []) if (m.target === 'option' && m.optionIndex === i) imageFor(card, m);
  });
  const hidden = !String(q.answer || '').trim() || /(unpublished|未公布|未发布|待公布)/i.test(String(q.answerStatus || '').trim());
  card.append(make('p', hidden ? '答案：未公布' : `答案：${q.answer}`, hidden ? 'skipped' : 'answer'));
  if (q.analysis) card.append(make('p', `解析：${q.analysis}`));
  if (q.aiAnalysis) card.append(make('p', `补充解析：${q.aiAnalysis}`));
  return card;
}
function answerDescription(q, match) {
  if (!Array.isArray(match.answer) || !match.answer.length) return match.reason;
  const opts = Array.isArray(q.options) ? q.options : [];
  if (['single','multiple','judge'].includes(q.type)) {
    return match.answer.map(key => {
      const opt = opts.find(o => o.key === key);
      if (!opt) return key;
      const label = String(opt.label || '').replace(new RegExp('^\\s*' + key + '\\s*[、.．:：)）]\\s*', 'i'), '');
      return `${key}. ${label}`;
    }).join('；');
  }
  return match.answer.join('；');
}
function showMatches(questions, matches) {
  const container = $('page-results'); container.replaceChildren();
  questions.forEach((q, i) => {
    const match = matches[i];
    const card = make('article', null, 'card');
    card.append(make('p', `第 ${i + 1} 题 · ${typeNames[q.type] || '未知题型'}`, 'meta'));
    card.append(make('h2', q.stem || '（图片题）'));
    const hasAnswer = Array.isArray(match.answer) && match.answer.length > 0;
    card.append(make('p', (hasAnswer ? '题库答案：' : '跳过：') + answerDescription(q, match), hasAnswer ? 'answer' : 'skipped'));
    if (hasAnswer && !match.fillable) card.append(make('p', match.reason, 'meta'));
    container.append(card);
  });
}
async function activeTabId() {
  const tabs = await chrome.tabs.query({active:true,currentWindow:true});
  if (!tabs[0]?.id) throw new Error('没有找到当前标签页');
  return tabs[0].id;
}
async function frameMessage(tabId, frameId, message) {
  try { return await chrome.tabs.sendMessage(tabId, message, {frameId}); } catch (_) { return null; }
}
async function scanPage() {
  invalidatePage();
  if (!state.bankId) return status('请先连接并选择题库', 'error');
  setBusy(true);
  try {
    status('正在识别当前标签页中的题目…');
    const tabId = await activeTabId();
    const frames = await chrome.webNavigation.getAllFrames({tabId});
    if (!frames?.length) throw new Error('无法读取当前页面，请先打开学习通作业或测验页');
    const replies = await Promise.all(frames.map(async f => ({frameId:f.frameId,reply:await frameMessage(tabId, f.frameId, {type:'SCAN_FRAME'})})));
    const found = replies.filter(x => x.reply?.ok && x.reply.questions?.length)
      .map(x => ({frameId:x.frameId, snapshot:x.reply.questions}));
    const questions = found.flatMap(x => x.snapshot);
    if (!questions.length) throw new Error('没有识别到题目。请打开具体作业或测验页，刷新后重试。');
    if (questions.length > 1000) throw new Error('本页题目超过 1000 道，请分页面操作');
    status(`正在从题库匹配 ${questions.length} 题…`);
    const result = await send({type:'LOOKUP',bankId:state.bankId,questions});
    state.frames = found; state.tabId = tabId; state.matches = result.matches;
    showMatches(questions, state.matches);
    const n = state.matches.filter(x => x.fillable).length;
    $('apply').disabled = n === 0;
    const matched = state.matches.filter(x => Array.isArray(x.answer) && x.answer.length).length;
    status(`识别 ${questions.length} 题，匹配 ${matched} 题，可填写 ${n} 题；请核对结果。`, matched ? 'success' : '');
  } catch (e) { status(e.message, 'error'); }
  finally { setBusy(false); }
}
async function applyPage() {
  if (!state.frames.length || !state.matches.some(x => x.fillable)) return;
  setBusy(true);
  try {
    if (await activeTabId() !== state.tabId) throw new Error('当前标签页已变化，请重新识别');
    const questions = state.frames.flatMap(x => x.snapshot);
    status('正在重新核对题库和页面…');
    const latest = await send({type:'LOOKUP',bankId:state.bankId,questions});
    if (JSON.stringify(latest.matches) !== JSON.stringify(state.matches)) throw new Error('题库答案已变化，请重新识别');
    for (const frame of state.frames) {
      const current = await frameMessage(state.tabId, frame.frameId, {type:'SCAN_FRAME'});
      if (!current?.ok || JSON.stringify(current.questions) !== JSON.stringify(frame.snapshot)) throw new Error('页面题目已变化，请重新识别');
    }
    let offset = 0, applied = 0, failed = 0;
    for (const frame of state.frames) {
      const matches = state.matches.slice(offset, offset + frame.snapshot.length); offset += frame.snapshot.length;
      const r = await frameMessage(state.tabId, frame.frameId, {type:'FILL_FRAME',snapshot:frame.snapshot,matches});
      if (!r?.ok) { failed += matches.filter(x => x.fillable).length; continue; }
      applied += r.applied; failed += r.failed;
    }
    status(`已填写 ${applied} 题${failed ? `，${failed} 题填写失败` : ''}。请在页面核对，提交由你自己操作。`, applied ? 'success' : 'error');
  } catch (e) { status(e.message, 'error'); }
  finally { setBusy(false); }
}
$('settings').addEventListener('click', () => chrome.runtime.openOptionsPage());
$('refresh').addEventListener('click', () => { invalidatePage(); refreshBanks(); });
$('tab-page').addEventListener('click', () => setMode('page'));
$('tab-search').addEventListener('click', () => setMode('search'));
$('bank').addEventListener('change', async event => {
  invalidatePage(); state.searchSequence++; $('search-results').replaceChildren(); state.bankId = event.target.value;
  if (!state.bankId) return;
  try { await send({type:'SELECT_BANK',bankId:state.bankId}); status('题库已切换。','success'); if (state.mode === 'search') browse(1); }
  catch (e) { status(e.message,'error'); }
});
$('search-form').addEventListener('submit', event => { event.preventDefault(); state.query = $('query').value.trim(); browse(1); });
$('prev').addEventListener('click', () => browse(state.page - 1));
$('next').addEventListener('click', () => browse(state.page + 1));
$('scan').addEventListener('click', scanPage);
$('apply').addEventListener('click', applyPage);
refreshBanks();
