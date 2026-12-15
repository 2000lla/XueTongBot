'use strict';
const statusEl = document.getElementById('status');
function status(message, tone = '') { statusEl.textContent = message; statusEl.className = tone; }
async function send(msg) {
  const result = await chrome.runtime.sendMessage(msg);
  if (!result?.ok) throw new Error(result?.error || '扩展后台没有响应');
  return result;
}
document.getElementById('form').addEventListener('submit', async event => {
  event.preventDefault();
  const field = document.getElementById('token');
  const button = event.submitter || document.querySelector('#form button[type=submit]');
  button.disabled = true; status('正在验证令牌…');
  try {
    const result = await send({type:'SAVE_TOKEN', token:field.value});
    field.value = '';
    status(`连接成功，当前账号可访问 ${result.count} 个题库。现在可以打开扩展选择题库。`, 'success');
  } catch (error) { status(error.message, 'error'); }
  finally { button.disabled = false; }
});
document.getElementById('clear').addEventListener('click', async () => {
  try { await send({type:'DELETE_TOKEN'}); document.getElementById('token').value = ''; status('已删除本地令牌。', 'success'); }
  catch (error) { status(error.message, 'error'); }
});
send({type:'STATUS'}).then(r => { if (r.configured) status('已保存令牌；重新填写并保存可以替换。', 'success'); })
  .catch(e => status(e.message, 'error'));
