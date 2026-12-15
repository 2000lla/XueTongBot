import {createIndex, matchQuestion} from './matcher.js';

const BASE = 'https://bank.example.com';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
let cache = null;

function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('chaoxing-cloud-bank', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('settings');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('无法打开插件本地存储'));
  });
}
async function read(key) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readonly');
    const request = tx.objectStore('settings').get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(new Error('无法读取插件本地设置'));
    tx.oncomplete = () => db.close();
    tx.onabort = () => { db.close(); reject(new Error('读取插件本地设置失败')); };
  });
}
async function write(key, value) {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction('settings', 'readwrite');
    if (value == null) tx.objectStore('settings').delete(key);
    else tx.objectStore('settings').put(value, key);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onabort = tx.onerror = () => { db.close(); reject(new Error('无法保存插件本地设置')); };
  });
}
async function getToken() {
  const token = await read('token');
  if (!token) throw new Error('请先打开插件设置，保存题库接口令牌');
  return token;
}
async function request(path, token, asImage = false) {
  if (!path.startsWith('/api/v1/')) throw new Error('不支持的请求地址');
  const url = new URL(path, BASE);
  if (url.origin !== BASE) throw new Error('题库地址不正确');
  let response;
  try {
    response = await fetch(url.href, {
      method:'GET', headers:{Authorization:'Bearer ' + token}, credentials:'omit',
      cache:'no-store', redirect:'error', signal:AbortSignal.timeout(20000)
    });
  } catch (e) { throw new Error('连接题库失败，请检查网络和题库服务'); }
  if (response.status === 401 || response.status === 403) throw new Error('令牌无效或没有题库读取权限');
  if (!response.ok) throw new Error('题库请求失败（HTTP ' + response.status + '）');
  const limit = asImage ? 10 * 1024 * 1024 : 16 * 1024 * 1024;
  const length = Number(response.headers.get('content-length') || 0);
  if (length > limit) throw new Error('题库响应过大');
  if (asImage) {
    const mime = (response.headers.get('content-type') || '').split(';')[0].trim().toLowerCase();
    if (!['image/png','image/jpeg'].includes(mime)) throw new Error('配图格式不受支持');
    const bytes = new Uint8Array(await response.arrayBuffer());
    if (bytes.length > limit) throw new Error('配图过大');
    let binary = '';
    for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return 'data:' + mime + ';base64,' + btoa(binary);
  }
  const body = await response.text();
  if (body.length > limit) throw new Error('题库响应过大');
  try { return JSON.parse(body); } catch (e) { throw new Error('题库响应不是有效 JSON'); }
}
async function banks(token) {
  const data = await request('/api/v1/banks', token);
  if (!Array.isArray(data.banks)) throw new Error('题库列表格式不正确');
  return data.banks.filter(b => UUID.test(String(b.id || '')));
}
function validId(id) {
  if (!UUID.test(String(id || ''))) throw new Error('请选择一个有效题库');
  return id;
}
async function loadIndex(id, token) {
  validId(id);
  const summaries = await banks(token);
  const bank = summaries.find(b => b.id === id);
  if (!bank) throw new Error('当前令牌无法访问所选题库，请刷新题库列表');
  if (cache && cache.id === id && cache.updatedAt === bank.updatedAt) return cache.index;
  const count = Number(bank.questionCount);
  if (!Number.isInteger(count) || count < 0 || count > 10000) throw new Error('题库题目数量不符合接口限制');
  const questions = [];
  for (let page = 1; questions.length < count; page++) {
    const data = await request(`/api/v1/banks/${id}/questions?page=${page}&size=200`, token);
    if (!Array.isArray(data.questions) || data.total !== count || !data.questions.length) throw new Error('题库读取不完整，请重试');
    questions.push(...data.questions);
    if (questions.length > count) throw new Error('题库分页数据不一致，请重试');
  }
  const current = await request(`/api/v1/banks/${id}`, token);
  if (current.updatedAt !== bank.updatedAt || current.questionCount !== count) throw new Error('读取期间题库发生变化，请重试');
  const index = createIndex(questions);
  cache = {id, updatedAt:bank.updatedAt, index};
  return index;
}
function caller(sender) {
  if (sender.id !== chrome.runtime.id || !sender.url) return '';
  const popup = chrome.runtime.getURL('src/popup/popup.html');
  const options = chrome.runtime.getURL('src/options/options.html');
  if (sender.url === popup) return 'popup';
  if (sender.url === options) return 'options';
  return '';
}
chrome.runtime.onMessage.addListener((message, sender, respond) => {
  const from = caller(sender);
  if (!from || !message?.type) return;
  handle(message, from).then(data => respond({ok:true, ...data}))
    .catch(e => respond({ok:false,error:String(e.message || e)}));
  return true;
});
async function handle(message, from) {
  switch (message.type) {
    case 'STATUS': return {configured:!!(await read('token')), selectedBank:await read('selectedBank') || ''};
    case 'SAVE_TOKEN': {
      if (from !== 'options') throw new Error('只能在插件设置页保存令牌');
      const token = String(message.token || '').trim();
      if (!token || token.length > 1024 || /[\x00-\x20\x7f]/.test(token)) throw new Error('令牌格式不正确');
      const list = await banks(token); // 只有验证成功才替换之前的令牌
      await write('token', token);
      await write('selectedBank', list[0]?.id || null);
      cache = null;
      return {count:list.length};
    }
    case 'DELETE_TOKEN': {
      if (from !== 'options') throw new Error('只能在插件设置页删除令牌');
      await write('token', null); await write('selectedBank', null); cache = null;
      return {};
    }
    case 'LIST_BANKS': return {banks:await banks(await getToken()), selectedBank:await read('selectedBank') || ''};
    case 'SELECT_BANK': {
      const id = validId(message.bankId);
      const list = await banks(await getToken());
      if (!list.some(b => b.id === id)) throw new Error('无法访问此题库');
      await write('selectedBank', id); cache = null; return {};
    }
    case 'SEARCH': {
      const id = validId(message.bankId);
      const page = Number(message.page);
      const query = String(message.query || '').trim();
      if (!Number.isInteger(page) || page < 1 || page > 10000 || query.length > 200) throw new Error('页码或搜索词不正确');
      const qs = new URLSearchParams({page:String(page),size:'10'});
      if (query) qs.set('q', query);
      const data = await request(`/api/v1/banks/${id}/questions?${qs}`, await getToken());
      if (!Array.isArray(data.questions)) throw new Error('题目列表格式不正确');
      return {questions:data.questions,total:data.total,page:data.page,size:data.size};
    }
    case 'LOOKUP': {
      const id = validId(message.bankId);
      if (!Array.isArray(message.questions) || message.questions.length > 1000) throw new Error('本页题目数量过多');
      const index = await loadIndex(id, await getToken());
      return {matches:message.questions.map(q => matchQuestion(q, index))};
    }
    case 'MEDIA': {
      const id = String(message.id || '');
      if (!/^[0-9a-f]{64}$/.test(id)) throw new Error('配图编号不正确');
      return {dataUrl:await request('/api/v1/media/' + id, await getToken(), true)};
    }
    default: throw new Error('不支持的操作');
  }
}
