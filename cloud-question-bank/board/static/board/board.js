(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const csrf = document.querySelector('[name=csrfmiddlewaretoken]').value;
  const formatTime = value => new Date(value).toLocaleString('zh-CN', { hour12: false });
  let requestId = 0, controller, timer, sending = false;
  let renderedMessages = '', renderedDevices = '';
  const text = (tag, value, className) => { const node = document.createElement(tag); node.textContent = value; if (className) node.className = className; return node; };
  const problem = message => { $('page-error').textContent = message; $('page-error').hidden = !message; };
  async function api(url, data, signal) {
    const response = await fetch(url, { method: data === undefined ? 'GET' : 'POST', credentials: 'same-origin', signal,
      headers: { Accept: 'application/json', ...(data === undefined ? {} : { 'Content-Type': 'application/json', 'X-CSRFToken': csrf }) },
      ...(data === undefined ? {} : { body: JSON.stringify(data) }) });
    if (response.redirected || response.status === 403) throw new Error('登录已失效，请打开题库后台重新登录。');
    let result; try { result = await response.json(); } catch { throw new Error('服务器暂时不可用，请稍后重试。'); }
    if (!response.ok) throw new Error(result.error || '请求未完成，请重试。');
    return result;
  }
  function render(data) {
    const messageStamp = JSON.stringify(data.messages);
    if (messageStamp !== renderedMessages) {
    renderedMessages = messageStamp;
    $('message-count').textContent = `${data.messages.length} 条`;
    const list = document.createDocumentFragment();
    if (!data.messages.length) list.append(text('p', '还没有留言。写下第一条，发送到手表。', 'empty'));
    for (const item of data.messages) {
      const article = document.createElement('article'); article.className = 'message';
      article.append(text('p', item.body, 'message-body'));
      const footer = text('div', '', 'message-footer');
      const date = text('time', formatTime(item.createdAt)); date.dateTime = item.createdAt; footer.append(date);
      const remove = text('button', '撤回', 'text-button'); remove.type = 'button'; remove.setAttribute('aria-label', '撤回这条留言');
      remove.addEventListener('click', async () => {
        if (!confirm('撤回这条留言？已连接的手表会在下次同步时移除。')) return;
        remove.disabled = true;
        try { await api(`/board/messages/${item.id}/delete/`, {}); await refresh(); } catch (error) { problem(error.message); remove.disabled = false; }
      }); footer.append(remove); article.append(footer); list.append(article);
    }
    $('messages').replaceChildren(list);
    }
    const deviceStamp = JSON.stringify([data.devices, data.cursor]);
    if (deviceStamp === renderedDevices) return;
    renderedDevices = deviceStamp;
    const devices = document.createDocumentFragment();
    if (!data.devices.length) devices.append(text('p', '尚未连接设备', 'subtle'));
    for (const item of data.devices) {
      const row = text('div', '', 'device'), info = document.createElement('div');
      info.append(text('strong', item.name));
      info.append(text('p', item.lastSeenAt ? (item.cursor >= data.cursor ? '已同步最新留言' : '等待手表同步') : '已连接，等待首次同步', 'subtle'));
      if (item.lastSeenAt) info.append(text('p', `最近同步 ${formatTime(item.lastSeenAt)}`, 'subtle'));
      const remove = text('button', '取消连接', 'text-button'); remove.type = 'button';
      remove.addEventListener('click', async () => {
        if (!confirm('取消这台设备的连接？它将无法继续接收留言。')) return;
        remove.disabled = true;
        try { await api(`/board/devices/${item.id}/revoke/`, {}); await refresh(); } catch (error) { problem(error.message); remove.disabled = false; }
      }); row.append(info, remove); devices.append(row);
    }
    $('devices').replaceChildren(devices);
  }
  async function refresh() {
    clearTimeout(timer);
    if (document.visibilityState === 'hidden') return;
    const id = ++requestId; controller?.abort(); controller = new AbortController();
    try {
      const data = await api('/board/state/', undefined, controller.signal);
      if (id !== requestId) return;
      render(data); problem(''); $('connection').classList.add('connected'); $('connection').lastChild.textContent = '已连接';
    } catch (error) {
      if (error.name === 'AbortError' || id !== requestId) return;
      $('connection').classList.remove('connected'); $('connection').lastChild.textContent = '连接中断'; problem(error.message);
    } finally { if (id === requestId) timer = setTimeout(refresh, 3000); }
  }
  $('message-body').addEventListener('input', () => { $('char-count').textContent = `${Array.from($('message-body').value).length} / 4000`; });
  $('message-body').addEventListener('keydown', event => { if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') { event.preventDefault(); $('compose-form').requestSubmit(); } });
  $('compose-form').addEventListener('submit', async event => {
    event.preventDefault(); if (sending) return;
    const body = $('message-body').value.trim(); if (!body) return;
    sending = true; $('send-button').disabled = true; $('send-button').setAttribute('aria-busy', 'true'); $('send-status').textContent = '正在发送…';
    try { await api('/board/messages/', { body }); $('message-body').value = ''; $('char-count').textContent = '0 / 4000'; $('send-status').textContent = '已发布，手表打开 App 后自动接收。'; await refresh(); }
    catch (error) { problem(error.message); $('send-status').textContent = '发送未完成，内容已保留。'; }
    finally { sending = false; $('send-button').disabled = false; $('send-button').removeAttribute('aria-busy'); }
  });
  $('pair-button').addEventListener('click', async () => {
    $('pair-button').disabled = true;
    try { const data = await api('/board/pair-code/', {}); $('pair-code').textContent = data.code; $('pair-expiry').textContent = `${formatTime(data.expiresAt)} 前有效`; $('pair-result').hidden = false; }
    catch (error) { problem(error.message); }
    finally { $('pair-button').disabled = false; }
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') void refresh(); else { clearTimeout(timer); controller?.abort(); } });
  void refresh();
})();
