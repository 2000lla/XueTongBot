/* Chrome 独立临时配置的端到端测试；所有题目和令牌均为测试数据。 */
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,rm,writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve} from 'node:path';
import assert from 'node:assert/strict';

const ROOT = resolve('.');
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const BANK_ID = '11111111-1111-4111-8111-111111111111';
const VERSION = '2026-11-15T01:02:03Z';
const TOKEN = 'qb_test_fixture_token';
const IMAGE_ID = 'a'.repeat(64);
const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aXQAAAAASUVORK5CYII=';
const rows = [
  {id:'1',type:'single_choice',stem:'中国的首都是哪座城市？',options:['北京','上海','广州','深圳'],answer:'A',analysis:'模拟解析'},
  {id:'2',type:'multi_choice',stem:'下列属于操作系统的是？',options:['macOS','Windows','Linux','Python'],answer:'AB',analysis:''},
  {id:'3',type:'true_false',stem:'地球绕太阳公转一周约为一年。',options:['正确','错误'],answer:'A',analysis:''},
  {id:'4',type:'short_answer',stem:'简述 HTTPS 相对 HTTP 的主要改进。',options:[],answer:'使用 TLS 加密；身份验证',analysis:''},
  {id:'5',type:'single_choice',stem:'配图模拟题',options:['甲','乙'],answer:'A',analysis:'含配图',media:[{id:IMAGE_ID,target:'stem'}]}
];
const summary = {id:BANK_ID,name:'测试题库',questionCount:rows.length,updatedAt:VERSION};
const wait = ms => new Promise(r=>setTimeout(r,ms));
async function until(fn, description, ms=12000) {
  const end=Date.now()+ms; let last;
  while(Date.now()<end) { try {last=await fn();if(last)return last;} catch(e){last=e;} await wait(100); }
  throw Error(`${description} timed out: ${last instanceof Error ? last.message : JSON.stringify(last)}`);
}
async function connect(url) {
  const ws=new WebSocket(url); await new Promise((res,rej)=>{ws.onopen=res;ws.onerror=rej});
  let next=0; const pending=new Map(), listeners=new Map();
  ws.onmessage=e=>{const m=JSON.parse(e.data); if(m.id){const p=pending.get(m.id);if(!p)return;pending.delete(m.id);m.error?p.reject(Error(`${p.method}: ${m.error.message}`)):p.resolve(m.result||{});} else for(const fn of listeners.get(m.method)||[])fn(m.params);};
  const send=(method,params={})=>new Promise((resolve,reject)=>{const id=++next;pending.set(id,{resolve,reject,method});ws.send(JSON.stringify({id,method,params}));});
  return {send,on:(method,fn)=>{if(!listeners.has(method))listeners.set(method,[]);listeners.get(method).push(fn);},close:()=>ws.close()};
}
async function evaluate(c, expression) {
  const r=await c.send('Runtime.evaluate',{expression,awaitPromise:true,returnByValue:true});
  if(r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
  return r.result?.value;
}
function js(x){return JSON.stringify(x)}

const profile=await mkdtemp(join(tmpdir(),'cq-ext-e2e-'));
const chrome=spawn(CHROME,['--headless=new','--no-first-run','--no-default-browser-check','--no-sandbox','--disable-gpu','--no-proxy-server','--remote-debugging-port=0','--remote-allow-origins=*','--enable-unsafe-extension-debugging',`--user-data-dir=${profile}`,'about:blank'],{stdio:'ignore'});
const clients=[];
try {
  const lines=await until(async()=>{try{return (await readFile(join(profile,'DevToolsActivePort'),'utf8')).trim().split('\n')}catch{return null}},'Chrome startup');
  const port=lines[0];
  const browser=await connect(`ws://127.0.0.1:${port}${lines[1]}`); clients.push(browser);
  const {id}=await browser.send('Extensions.loadUnpacked',{path:ROOT});
  const targets=async()=>(await (await fetch(`http://127.0.0.1:${port}/json/list`)).json());
  const findTarget=async predicate=>until(async()=>(await targets()).find(predicate),'browser target');
  const connectTarget=async target=>{const c=await connect(target.webSocketDebuggerUrl);clients.push(c);await c.send('Runtime.enable');return c;};
  const optionUrl=`chrome-extension://${id}/src/options/options.html`;
  await browser.send('Target.createTarget',{url:optionUrl});
  const optionTarget=await findTarget(t=>t.url===optionUrl);
  const option=await connectTarget(optionTarget);
  const swTarget=await findTarget(t=>t.type==='service_worker'&&t.url===`chrome-extension://${id}/src/background/service-worker.js`);
  const sw=await connectTarget(swTarget);
  let requests=0, invalidRequests=0;
  sw.on('Fetch.requestPaused', p=>{
    const u=new URL(p.request.url); requests++;
    if(p.request.method!=='GET' || p.request.headers.Authorization!==`Bearer ${TOKEN}`) invalidRequests++;
    let content, mime='application/json';
    if(u.pathname==='/api/v1/banks') content=JSON.stringify({banks:[summary]});
    else if(u.pathname===`/api/v1/banks/${BANK_ID}`) content=JSON.stringify(summary);
    else if(u.pathname===`/api/v1/banks/${BANK_ID}/questions`) {
      const query=u.searchParams.get('q')||'';const page=Number(u.searchParams.get('page')||1), size=Number(u.searchParams.get('size')||10);
      const filtered=rows.filter(q=>(q.stem+' '+q.analysis).includes(query));
      content=JSON.stringify({questions:filtered.slice((page-1)*size,page*size),total:filtered.length,page,size});
    } else if(u.pathname===`/api/v1/media/${IMAGE_ID}`) {content=Buffer.from(png,'base64');mime='image/png';}
    else content=JSON.stringify({error:'unknown fixture endpoint'});
    sw.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:mime}],body:Buffer.from(content).toString('base64')}).catch(()=>{});
  });
  await sw.send('Fetch.enable',{patterns:[{urlPattern:'https://bank.example.com/api/v1/*'}]});
  await until(()=>evaluate(option,"document.readyState === 'complete' && !!document.querySelector('#token')"),'options page');
  await evaluate(option,`document.querySelector('#token').value=${js(TOKEN)}; document.querySelector('#form').requestSubmit();`);
  let optionStatus;
  try { optionStatus=await until(async()=>{const t=await evaluate(option,"document.querySelector('#status').textContent");return t.includes('连接成功')?t:null;},'save token',5000); }
  catch(e) { console.error('Options diagnostic:',await evaluate(option,"({status:document.querySelector('#status').textContent,ready:document.readyState, url:location.href, script:[...document.scripts].map(s=>s.src), statusElType:typeof statusEl,valid:document.querySelector('#form').checkValidity(),disabled:document.querySelector('button[type=submit]').disabled})"),'fixture requests:',requests,'invalid requests:',invalidRequests); throw e; }
  assert.match(optionStatus,/1 个题库/);
  assert.equal(await evaluate(option,"document.querySelector('#token').value"),'');

  const mock=(await readFile(join(ROOT,'tests/mock-chaoxing.html'))).toString('base64');
  const review=(await readFile(join(ROOT,'tests/mock-review.html'))).toString('base64');
  const exam=(await readFile(join(ROOT,'tests/mock-exam.html'))).toString('base64');
  const {targetId:pageId}=await browser.send('Target.createTarget',{url:'about:blank'});
  const pageTarget=await findTarget(t=>t.id===pageId);
  const page=await connectTarget(pageTarget);
  page.on('Fetch.requestPaused', p=>{const path=new URL(p.request.url).pathname;page.send('Fetch.fulfillRequest',{requestId:p.requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/html; charset=utf-8'}],body:path.endsWith('/view') ? review : path.endsWith('/preview') ? exam : mock}).catch(()=>{});});
  await page.send('Fetch.enable',{patterns:[{urlPattern:'https://mooc1.chaoxing.com/*'}]});
  await page.send('Page.navigate',{url:'https://mooc1.chaoxing.com/work/doHomeWorkNew'});
  await until(()=>evaluate(page,"document.querySelectorAll('.TiMu').length >= 5"),'mock course page');

  const popupUrl=`chrome-extension://${id}/src/popup/popup.html`;
  const {targetId:popupId}=await browser.send('Target.createTarget',{url:popupUrl,background:true});
  const popupTarget=await findTarget(t=>t.id===popupId);
  const popup=await connectTarget(popupTarget);
  await (await fetch(`http://127.0.0.1:${port}/json/activate/${pageId}`)).text();
  await until(()=>evaluate(popup,"document.querySelector('#bank')?.value"),'popup bank list');
  await evaluate(popup,"document.querySelector('#tab-search').click(); document.querySelector('#query').value='中国'; document.querySelector('#search-form').requestSubmit();");
  const searchText=await until(async()=>{const t=await evaluate(popup,"document.querySelector('#search-results').textContent");return t.includes('中国的首都')?t:null;},'question search');
  assert.match(searchText,/答案：A/);assert.match(searchText,/模拟解析/);
  await evaluate(popup,"document.querySelector('#query').value='配图'; document.querySelector('#search-form').requestSubmit();");
  await until(()=>evaluate(popup,"document.querySelector('#search-results img')?.complete && document.querySelector('#search-results img')?.naturalWidth > 0"),'authenticated image');
  await evaluate(popup,"document.querySelector('#tab-page').click(); document.querySelector('#scan').click();");
  await until(()=>evaluate(popup,"document.querySelectorAll('#page-results .card').length >= 5"),'question scan and matching');
  const before=await evaluate(popup,"({status:document.querySelector('#status').textContent,items:[...document.querySelectorAll('#page-results .card')].map(e=>e.textContent)})");
  assert.ok(before.items.some(x=>x.includes('B. 北京')),JSON.stringify(before));
  assert.ok(before.items.some(x=>x.includes('A. Windows') && x.includes('D. macOS')),JSON.stringify(before));
  assert.ok(before.items.some(x=>x.includes('A. 对')),JSON.stringify(before));
  await evaluate(popup,"document.querySelector('#apply').click()");
  const afterStatus=await until(async()=>{const s=await evaluate(popup,"document.querySelector('#status').textContent");return s.includes('已填写')?s:null;},'confirmed fill');
  const checked=await evaluate(page,"Object.fromEntries(['q1001','q1002','q1003'].map(id=>[id,[...document.querySelectorAll(`[data-questionid=${id}] input:checked`)].map(e=>e.value)]))");
  assert.deepEqual(checked.q1001,['B']);assert.deepEqual(checked.q1002,['A','D']);assert.deepEqual(checked.q1003,['A']);
  await evaluate(page,"document.querySelector('[data-questionid=q1001] input[value=A]').checked=true; document.querySelector('[data-questionid=q1004] textarea').value='用户原有答案'");
  await evaluate(popup,"document.querySelector('#scan').click()");
  await until(async()=>{const s=await evaluate(popup,"document.querySelector('#status').textContent");return s.includes('识别 8 题')?s:null;},'conflict scan');
  await evaluate(popup,"document.querySelector('#apply').click()");
  await until(async()=>{const s=await evaluate(popup,"document.querySelector('#status').textContent");return s.includes('填写失败')?s:null;},'conflict fill');
  assert.equal(await evaluate(page,"document.querySelector('[data-questionid=q1001] input:checked').value"),'A');
  assert.equal(await evaluate(page,"document.querySelector('[data-questionid=q1004] textarea').value"),'用户原有答案');
  await page.send('Page.navigate',{url:'https://mooc1.chaoxing.com/mooc2/work/view'});
  await until(()=>evaluate(page,"document.title === '已完成作业模拟页'"),'review page');
  await evaluate(popup,"document.querySelector('#scan').click()");
  await until(async()=>{const s=await evaluate(popup,"document.querySelector('#status').textContent");return s.includes('识别 3 题')?s:null;},'review page recognition');
  const reviewResult=await evaluate(popup,"({status:document.querySelector('#status').textContent,items:[...document.querySelectorAll('#page-results .card')].map(e=>e.textContent),disabled:document.querySelector('#apply').disabled})");
  if (!/匹配 3 题，可填写 0 题/.test(reviewResult.status)) console.log('Review diagnostic:', JSON.stringify(reviewResult));
  assert.match(reviewResult.status,/匹配 3 题，可填写 0 题/);
  assert.equal(reviewResult.items.length,3);
  assert.ok(reviewResult.items[0].includes('B. 北京') && reviewResult.items[0].includes('仅供查看'),JSON.stringify(reviewResult));
  assert.ok(!reviewResult.items[0].includes('我的答案'),JSON.stringify(reviewResult));
  assert.equal(reviewResult.disabled,true);
  await page.send('Page.navigate',{url:'https://mooc1.chaoxing.com/exam-ans/mooc2/exam/preview'});
  await until(()=>evaluate(page,"document.title === '考试预览模拟页'"),'exam page');
  await evaluate(popup,"document.querySelector('#scan').click()");
  const examStatus=await until(async()=>{const s=await evaluate(popup,"document.querySelector('#status').textContent");return s.includes('识别 2 题')?s:null;},'exam scan');
  assert.match(examStatus,/匹配 2 题，可填写 2 题/);
  await evaluate(popup,"document.querySelector('#apply').click()");
  await until(()=>evaluate(page,"document.querySelectorAll('[aria-checked=true]').length === 1"),'exam fill');
  assert.equal(await evaluate(page,"document.querySelector('[aria-checked=true] .num_option').textContent"),'B');
  assert.deepEqual(await evaluate(page,"[...document.querySelectorAll('.check_answer_dx')].map(x=>x.textContent)"),['A','D']);
  assert.equal(invalidRequests,0);assert.ok(requests>=5);
  const screenshot=await popup.send('Page.captureScreenshot',{format:'png'});
  await writeFile('/tmp/chaoxing-bank-extension-popup.png',Buffer.from(screenshot.data,'base64'));
  console.log(JSON.stringify({result:'PASS',extensionLoaded:true,settings:true,authenticatedFixtureSearch:true,authenticatedFixtureImage:true,detected:before.items.length,fillStatus:afterStatus,checked,reviewStatus:reviewResult.status,fixtureRequests:requests,networkMethods:'GET only',screenshot:'/tmp/chaoxing-bank-extension-popup.png'},null,2));
} finally {
  for(const c of clients) try{c.close()}catch{}
  chrome.kill('SIGTERM');await wait(700);await rm(profile,{recursive:true,force:true});
}
