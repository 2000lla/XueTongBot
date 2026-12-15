// ==UserScript==
// @name         学习通题库采集助手
// @namespace    XueTongBot
// @version      2.2.1
// @author       XueTongBot
// @description  解析学习通页面题目，直传服务器
// @icon         data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBzdGFuZGFsb25lPSJubyI/PjwhRE9DVFlQRSBzdmcgUFVCTElDICItLy9XM0MvL0RURCBTVkcgMS4xLy9FTiIgImh0dHA6Ly93d3cudzMub3JnL0dyYXBoaWNzL1NWRy8xLjEvRFREL3N2ZzExLmR0ZCI+PHN2ZyB0PSIxNzU3MDcxNDYxMDkyIiBjbGFzcz0iaWNvbiIgdmlld0JveD0iMCAwIDEwMjQgMTAyNCIgdmVyc2lvbj0iMS4xIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHAtaWQ9IjI3NTMiIGlkPSJteF9uXzE3NTcwNzE0NjEwOTMiIHhtbG5zOnhsaW5rPSJodHRwOi8vd3d3LnczLm9yZy8xOTk5L3hsaW5rIiB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCI+PHBhdGggZD0iTTUxMiAwQzIyOS4yMDYgMCAwLjAyIDIyOS4yMjYgMC4wMiA1MTIuMDIgMC4wMiA3OTQuNzc1IDIyOS4yMDcgMTAyNCA1MTIgMTAyNHM1MTEuOTgtMjI5LjIyNiA1MTEuOTgtNTExLjk4QzEwMjMuOTggMjI5LjIyNyA3OTQuNzkzIDAgNTEyIDB6IG0zMDMuMzcyIDMxOC45NUw0NjguNzIgNzgwLjE1NGMtMTAuODMgMTQuMzctMjcuMzI2IDIzLjQxLTQ1LjI4IDI0Ljc0M2E1OC44OSA1OC44OSAwIDAgMS00LjY2NCAwLjE2NmMtMTYuMzMgMC0zMi4wNzUtNi4zNzMtNDMuNzgtMTcuOTExTDE4Mi4wOTQgNTk3LjcwNWMtMjQuNjE4LTI0LjIwMi0yNC45OTMtNjMuNzMyLTAuNzkxLTg4LjM1IDI0LjIwMS0yNC42NiA2My43MzEtMjQuOTUxIDg4LjM1LTAuODMzbDE0Mi4wNDIgMTM5LjUwMiAzMDMuNzg5LTQwNC4yMThjMjAuNzQ0LTI3LjU3NiA1OS45LTMzLjExNiA4Ny41MTYtMTIuNDE0IDI3LjUzNCAyMC44MjggMzMuMTE2IDU5Ljk4MyAxMi4zNzIgODcuNTU5eiIgcC1pZD0iMjc1NCIgZmlsbD0iIzEyOTZkYiI+PC9wYXRoPjwvc3ZnPg==
// @match        *://*.chaoxing.com/*
// @grant        GM_addStyle
// @run-at       document-end
// ==/UserScript==

(function () {
  'use strict';

  const SERVER = 'http://localhost:3456';

  // ==================== 工具函数 ====================

  const strip = (html) => {
    if (!html) return '';
    return html
      .replace(/<[^>]+>/g, '')
      .replace(/&nbsp;/g, ' ')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#13;/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  };

  const esc = (s) => {
    const d = document.createElement('div');
    d.textContent = s;
    return d.innerHTML;
  };

  // ==================== 题型识别 ====================

  const TYPE_PATTERNS = [
    [/单选/, '单选题'],
    [/多选/, '多选题'],
    [/判断/, '判断题'],
    [/填空/, '填空题'],
    [/简答|问答/, '简答题'],
    [/名词解释/, '名词解释'],
    [/论述/, '论述题'],
    [/计算/, '计算题'],
    [/翻译/, '翻译题'],
    [/听力/, '听力题'],
    [/阅读/, '阅读理解'],
    [/完形/, '完形填空'],
    [/写作|作文/, '写作题'],
    [/匹配|连线/, '匹配题'],
    [/排序/, '排序题'],
  ];

  function normType(text) {
    if (!text) return '';
    for (const [re, name] of TYPE_PATTERNS) {
      if (re.test(text)) return name;
    }
    return '';
  }

  function findSectionType(el) {
    let p = el;
    while (p) {
      let sib = p.previousElementSibling;
      while (sib) {
        if (sib.matches && sib.matches('.type_tit')) return normType(sib.textContent);
        const inner = sib.querySelector('.type_tit');
        if (inner) return normType(inner.textContent);
        sib = sib.previousElementSibling;
      }
      if (p.parentElement) {
        const prev = p.parentElement.querySelector('.type_tit');
        if (prev) return normType(prev.textContent);
      }
      p = p.parentElement;
    }
    return '';
  }

  // ==================== 题目解析 ====================

  function parseTiMu(el) {
    const typeEl = el.querySelector('.newZy_TItle');
    const titleEl = el.querySelector('.Zy_TItle .fontLabel');
    if (!titleEl) return null;

    let type = normType(typeEl ? typeEl.textContent : '');
    if (!type) type = findSectionType(el) || '未知';

    const title = strip(titleEl.innerHTML);
    if (!title) return null;

    const opts = [];
    el.querySelectorAll('.Zy_ulTop li').forEach(li => {
      const label = li.querySelector('.after');
      const valEl = li.querySelector('.num_option, .num_option_dx');
      if (label) {
        opts.push({
          t: strip(label.innerHTML),
          v: valEl ? (valEl.getAttribute('data') || valEl.textContent.trim()) : ''
        });
      }
    });

    let ans = '';
    const ansEl = el.querySelector('.rightAnswerContent');
    if (ansEl) ans = ansEl.textContent.trim();
    if (!ans) {
      const checked = el.querySelectorAll('.check_answer, .checkAns, .greenColor');
      if (checked.length > 0) {
        ans = Array.from(checked).map(c => c.textContent.trim()).join('');
      }
    }

    return { type, title, opts, ans };
  }

  function parseQuestionLi(el) {
    const titleEl = el.querySelector('.mark_name');
    if (!titleEl) return null;

    const typeSpan = titleEl.querySelector('.colorShallow');
    let type = normType(typeSpan ? typeSpan.textContent : '');
    if (!type) type = findSectionType(el) || '未知';

    let html = titleEl.innerHTML;
    if (typeSpan) {
      html = html.replace(/<span[^>]*class="colorShallow"[^>]*>[\s\S]*?<\/span>/g, '');
    }
    html = html.replace(/^\d+\./, '');
    const title = strip(html);
    if (!title) return null;

    const opts = [];
    const container = el.querySelector('.stem_answer');
    if (container) {
      container.querySelectorAll('.answerBg, .clearfix').forEach(opt => {
        const valEl = opt.querySelector('[data]');
        const textEl = opt.querySelector('.answer_p, p');
        if (textEl) {
          opts.push({
            t: strip(textEl.innerHTML),
            v: valEl ? (valEl.getAttribute('data') || valEl.textContent.trim()) : ''
          });
        }
      });
    }

    // 已完成作业详情页使用 mark_letter，选项字母直接写在 li 文本中。
    if (opts.length === 0) {
      el.querySelectorAll('.mark_letter > li').forEach((opt, i) => {
        const text = strip(opt.innerHTML);
        const label = text.match(/^([A-Z])[.．、]\s*/);
        opts.push({
          t: label ? text.slice(label[0].length).trim() : text,
          v: label ? label[1] : String.fromCharCode(65 + i)
        });
      });
    }

    let ans = '';
    const ansEl = el.querySelector('.rightAnswerContent');
    if (ansEl) ans = ansEl.textContent.trim();
    if (!ans) {
      const checked = el.querySelectorAll('.rightAnswer, .correctAnswer, .answer');
      if (checked.length > 0) {
        ans = Array.from(checked).map(c => c.textContent.trim()).join('');
      }
    }

    return { type, title, opts, ans };
  }

  let _parseCache = null;
  let _parseCacheUrl = '';

  function parse(force = false) {
    if (!force && _parseCache && _parseCacheUrl === location.href) return _parseCache;
    _parseCacheUrl = location.href;

    const qs = [];
    const seen = new Set();

    document.querySelectorAll('.TiMu').forEach(el => {
      const q = parseTiMu(el);
      if (q && !seen.has(q.title)) { seen.add(q.title); qs.push(q); }
    });

    document.querySelectorAll('.questionLi').forEach(el => {
      const q = parseQuestionLi(el);
      if (q && !seen.has(q.title)) { seen.add(q.title); qs.push(q); }
    });

    _parseCache = qs;
    return qs;
  }

  // ==================== 网络请求 ====================

  async function api(endpoint, options = {}) {
    const res = await fetch(`${SERVER}${endpoint}`, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      throw new Error(body.error || `HTTP ${res.status}`);
    }
    return res.json();
  }

  // ==================== 采集上传 ====================

  let _uploading = false;

  async function collectAndUpload(force = false) {
    if (_uploading) return 0;
    const pageQs = parse(force);
    if (pageQs.length === 0) { toast('当前页面未检测到题目', 'warn'); return 0; }

    _uploading = true;
    showLoading(true);

    try {
      const titles = pageQs.map(q => q.title);
      const { missing, missingCount } = await api('/api/exists', {
        method: 'POST',
        body: JSON.stringify({ titles }),
      });

      if (missingCount === 0) {
        toast(`服务器已有全部 ${titles.length} 题，无须上传`);
        return 0;
      }

      const toUpload = pageQs.filter(q => missing.includes(q.title));
      const result = await api('/api/questions', {
        method: 'POST',
        body: JSON.stringify(toUpload),
      });

      toast(`上传完成: 新增 ${result.added}, 更新 ${result.updated}, 共 ${result.total} 题`);
      return result.added;
    } catch (e) {
      toast(`连接失败: ${e.message}，请确认服务已启动`, 'err');
      return 0;
    } finally {
      _uploading = false;
      showLoading(false);
    }
  }

  // ==================== Toast ====================

  let toastTimer;
  let toastEl;

  function toast(msg, level = 'ok') {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.id = 'cx-toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.className = 'on ' + level;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 2500);
  }

  // ==================== UI ====================

  GM_addStyle(`
    #cx-btn{position:fixed;bottom:80px;right:20px;z-index:99999;width:44px;height:44px;
      border-radius:50%;background:#1890ff;color:#fff;border:none;cursor:pointer;
      font-size:18px;box-shadow:0 3px 12px rgba(0,0,0,.25);line-height:44px;text-align:center;
      transition:transform .2s,opacity .2s;}
    #cx-btn:hover{transform:scale(1.1);}
    #cx-btn.collected{animation:cx-pop .4s ease;}
    #cx-btn.loading{opacity:.6;pointer-events:none;}
    @keyframes cx-pop{0%,100%{transform:scale(1)}50%{transform:scale(1.3)}}
    #cx-panel{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);z-index:99998;
      width:520px;max-height:80vh;background:#fff;border-radius:12px;
      box-shadow:0 8px 40px rgba(0,0,0,.2);display:none;flex-direction:column;
      font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;overflow:hidden;}
    #cx-panel.on{display:flex;}
    #cx-panel .h{display:flex;justify-content:space-between;align-items:center;
      padding:12px 16px;background:#1890ff;color:#fff;cursor:move;user-select:none;}
    #cx-panel .h span{font-size:15px;font-weight:600;}
    #cx-panel .h button{background:rgba(255,255,255,.2);border:none;color:#fff;
      width:26px;height:26px;border-radius:6px;cursor:pointer;font-size:14px;}
    #cx-panel .b{flex:1;overflow-y:auto;padding:12px;max-height:60vh;}
    #cx-panel .bar{display:flex;justify-content:space-between;align-items:center;
      margin-bottom:8px;padding:8px 12px;background:#f6f8fa;border-radius:8px;font-size:12px;color:#666;}
    #cx-panel .bar.top{border-bottom:1px solid #f0f0f0;border-radius:8px 8px 0 0;margin-bottom:0;}
    #cx-search{width:100%;padding:6px 10px;border:1px solid #e8e8e8;border-radius:6px;
      font-size:12px;outline:none;box-sizing:border-box;}
    #cx-search:focus{border-color:#1890ff;}
    #cx-panel .q{border:1px solid #f0f0f0;border-radius:8px;padding:10px 12px;margin-bottom:8px;position:relative;}
    #cx-panel .q:hover{background:#fafafa;border-color:#d9d9d9;}
    #cx-panel .q .t{font-weight:500;margin-bottom:4px;font-size:13px;word-break:break-all;padding-right:20px;}
    #cx-panel .q .o{padding:3px 8px;margin:2px 0;background:#fafafa;border-radius:4px;font-size:12px;color:#666;}
    #cx-panel .q .tp{display:inline-block;padding:1px 6px;border-radius:4px;font-size:11px;
      margin-right:4px;background:#e6f4ff;color:#1890ff;}
    #cx-panel .btn{padding:6px 16px;border-radius:6px;border:1px solid #d9d9d9;
      background:#fff;cursor:pointer;font-size:13px;margin-right:6px;transition:all .2s;}
    #cx-panel .btn:hover{border-color:#1890ff;color:#1890ff;}
    #cx-panel .btn.p{background:#1890ff;border-color:#1890ff;color:#fff;}
    #cx-panel .btn.d{background:#ff4d4f;border-color:#ff4d4f;color:#fff;}
    #cx-panel .btn.p:hover{background:#40a9ff;border-color:#40a9ff;}
    #cx-panel .btn.s{padding:2px 8px;font-size:12px;}
    #cx-panel .empty{text-align:center;color:#999;padding:40px 0;font-size:14px;}
    #cx-panel .q .del{position:absolute;top:6px;right:8px;cursor:pointer;color:#ccc;font-size:16px;
      line-height:1;padding:2px 6px;border-radius:4px;z-index:1;}
    #cx-panel .q .del:hover{color:#ff4d4f;background:#fff1f0;}
    #cx-panel .q .del.loading{color:#faad14;pointer-events:none;}
    #cx-toast{position:fixed;bottom:30px;left:50%;transform:translateX(-50%);z-index:99999;
      padding:8px 20px;background:#52c41a;color:#fff;border-radius:6px;font-size:13px;
      opacity:0;transition:opacity .3s;pointer-events:none;max-width:80vw;text-align:center;}
    #cx-toast.on{opacity:1;}
    #cx-toast.warn{background:#faad14;color:#fff;}
    #cx-toast.err{background:#ff4d4f;}
    #cx-spinner{display:none;position:fixed;bottom:130px;right:22px;z-index:99999;
      width:40px;height:40px;border:3px solid #e8e8e8;border-top-color:#1890ff;
      border-radius:50%;animation:cx-spin .6s linear infinite;}
    #cx-spinner.on{display:block;}
    @keyframes cx-spin{to{transform:rotate(360deg)}}
  `);

  let renderMsg = '';

  function renderList(all, kw, container) {
    const filtered = kw ? all.filter(q => {
      const s = (q.type + q.title + (q.opts || []).map(o => o.t + o.v).join('')).toLowerCase();
      return s.includes(kw);
    }) : all;

    if (filtered.length === 0) {
      container.innerHTML = `<div class="empty">${kw ? '无匹配题目' : '暂无题目'}</div>`;
      return;
    }

    container.innerHTML = filtered.map((q, i) => {
      const idx = all.indexOf(q);
      return `<div class="q">
        <span class="del" data-title="${esc(q.title)}" title="从服务器删除">×</span>
        <div class="t"><span class="tp">${esc(q.type)}</span>${idx + 1}. ${esc(q.title)}</div>
        ${(q.opts || []).map((o, j) =>
          `<div class="o">${String.fromCharCode(65 + j)}. ${esc(o.t)}</div>`
        ).join('')}
        ${q.ans ? `<div style="margin-top:4px;font-size:12px;color:#52c41a;">✓ ${esc(q.ans)}</div>` : ''}
      </div>`;
    }).join('');

    // 删除按钮事件（通过 title 精确删除）
    container.querySelectorAll('.del').forEach(btn => {
      btn.addEventListener('click', async () => {
        const title = btn.dataset.title;
        if (!title || btn.classList.contains('loading')) return;
        btn.classList.add('loading');
        btn.textContent = '⋯';
        try {
          const result = await api('/api/questions', {
            method: 'DELETE',
            body: JSON.stringify({ titles: [title] }),
          });
          if (result.deleted > 0) {
            _parseCache = null;
            toast('已从服务器删除');
            refreshPanel();
          } else {
            toast('删除失败：题目不存在', 'warn');
          }
        } catch (e) {
          toast('删除失败: ' + e.message, 'err');
        } finally {
          btn.classList.remove('loading');
          btn.textContent = '×';
        }
      });
    });
  }

  let _bodyEl = null;
  let _searchHandler = null;
  let _collectHandler = null;
  let _importHandler = null;
  let _statsHandler = null;
  let _delHandler = null;

  function refreshPanel() {
    if (_bodyEl) renderPanel(_bodyEl);
  }

  function renderPanel(body) {
    _bodyEl = body;
    const pageQs = parse();

    let html = `<div class="bar top">
      <span>当前页: ${pageQs.length} 题</span>
      <span>${renderMsg}</span>
    </div>`;

    if (pageQs.length > 0) {
      html += `<div class="bar">
        <button class="btn p s" id="cx-collect">＋ 采集并上传 (${pageQs.length}题)</button>
        <span style="font-size:11px;color:#999">直接上传服务器</span>
        <button class="btn d s" id="cx-del-page" style="margin-left:auto;">删当前页题目</button>
      </div>`;
    }

    html += `<div class="bar" style="gap:8px;">
      <input type="text" id="cx-search" placeholder="搜索当前页题目...">
    </div>`;

    html += `<div id="cx-list">`;
    if (pageQs.length === 0) {
      html += `<div class="empty">当前页面未检测到题目<br><span style="font-size:12px">到学习通题目页面点击采集，或按 Ctrl+Shift+C 快速采集</span></div>`;
    } else {
      renderList(pageQs, '', body.querySelector('#cx-list') || document.createElement('div'));
    }
    html += `</div>`;

    html += `<div class="bar" style="margin-top:8px;margin-bottom:0;">
      <span>
        <button class="btn s" id="cx-import">导入 JSON</button>
        <button class="btn s" id="cx-stats">题库统计</button>
      </span>
    </div>`;

    body.innerHTML = html;

    // 搜索
    const searchInput = body.querySelector('#cx-search');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        const kw = searchInput.value.trim().toLowerCase();
        const listEl = body.querySelector('#cx-list');
        if (listEl) renderList(pageQs, kw, listEl);
      });
    }

    // 采集上传
    body.querySelector('#cx-collect')?.addEventListener('click', async () => {
      const added = await collectAndUpload(true);
      renderMsg = added > 0 ? `✓ 上传成功: 新增 ${added} 题` : '无新增题目';
      const t = setTimeout(() => { renderMsg = ''; refreshPanel(); }, 2500);
      refreshPanel();
    });

    // 删除当前页全部
    body.querySelector('#cx-del-page')?.addEventListener('click', async () => {
      if (!confirm(`确定要从服务器删除当前页全部 ${pageQs.length} 题吗？此操作不可撤销。`)) return;
      const titles = pageQs.map(q => q.title);
      showLoading(true);
      try {
        const result = await api('/api/questions', {
          method: 'DELETE',
          body: JSON.stringify({ titles }),
        });
        toast(`已从服务器删除 ${result.deleted} 题`);
        _parseCache = null;
        refreshPanel();
      } catch (e) {
        toast('删除失败: ' + e.message, 'err');
      } finally {
        showLoading(false);
      }
    });

    // 导入 JSON 文件
    body.querySelector('#cx-import')?.addEventListener('click', () => {
      document.getElementById('cx-file-input').click();
    });

    // 题库统计
    body.querySelector('#cx-stats')?.addEventListener('click', async () => {
      try {
        const d = await api('/api/stats');
        alert(`题库统计：共 ${d.total} 题\n` + d.byType.map(t => `${t.type} ${t.c}题`).join('\n'));
      } catch (e) {
        alert('无法连接服务器，请先启动: cd server && npm start');
      }
    });
  }

  function showLoading(on) {
    const spinner = document.getElementById('cx-spinner');
    const btn = document.getElementById('cx-btn');
    if (spinner) spinner.classList.toggle('on', on);
    if (btn) btn.classList.toggle('loading', on);
  }

  // ==================== 粘贴限制解除 ====================

  function fixPasteForFrame(iframe) {
    try {
      const doc = iframe.contentDocument || iframe.contentWindow.document;
      const body = doc.querySelector('body');
      if (body && !body.dataset.cxPasteFixed) {
        body.dataset.cxPasteFixed = '1';
        body.addEventListener('paste', e => {
          e.stopImmediatePropagation();
          const text = (e.clipboardData || window.clipboardData).getData('text');
          if (text) doc.execCommand('insertText', false, text);
        }, true);
      }
    } catch (e) { /* cross-origin iframe */ }
  }

  function fixPaste() {
    document.querySelectorAll('.edui-editor-iframeholder iframe').forEach(fixPasteForFrame);
  }

  function observePaste() {
    fixPaste();
    const mo = new MutationObserver(mutations => {
      for (const m of mutations) {
        for (const node of m.addedNodes) {
          if (node.nodeType === 1) {
            if (node.matches && node.matches('.edui-editor-iframeholder iframe')) {
              fixPasteForFrame(node);
            }
            if (node.querySelectorAll) {
              node.querySelectorAll('.edui-editor-iframeholder iframe').forEach(fixPasteForFrame);
            }
          }
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  // ==================== 入口 ====================

  function init() {
    // 隐藏的文件选择器
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.id = 'cx-file-input';
    fileInput.accept = '.json';
    fileInput.style.display = 'none';
    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          const incoming = JSON.parse(reader.result);
          if (!Array.isArray(incoming)) throw new Error('格式错误：需要 JSON 数组');
          if (incoming.length === 0) { toast('文件中没有题目', 'warn'); return; }

          const titles = incoming.map(q => q.title).filter(Boolean);
          if (titles.length === 0) { toast('题目数据缺少 title 字段', 'warn'); return; }

          showLoading(true);
          const { missing, missingCount } = await api('/api/exists', {
            method: 'POST',
            body: JSON.stringify({ titles }),
          });

          if (missingCount === 0) {
            toast(`服务器已有全部 ${incoming.length} 题`);
            showLoading(false);
            return;
          }

          const toUpload = incoming.filter(q => missing.includes(q.title));
          const result = await api('/api/questions', {
            method: 'POST',
            body: JSON.stringify(toUpload),
          });

          toast(`导入: 新增 ${result.added}, 更新 ${result.updated}, 共 ${result.total} 题`);
          _parseCache = null;
          refreshPanel();
        } catch (e) {
          toast('导入失败: ' + e.message, 'err');
        } finally {
          showLoading(false);
          fileInput.value = '';
        }
      };
      reader.readAsText(file);
    });
    document.body.appendChild(fileInput);

    // 面板
    const panel = document.createElement('div');
    panel.id = 'cx-panel';
    panel.innerHTML = `
      <div class="h">
        <span>题库采集助手</span>
        <button id="cx-close">✕</button>
      </div>
      <div class="b" id="cx-body"></div>
    `;
    document.body.appendChild(panel);

    // 加载中旋转指示器
    const spinner = document.createElement('div');
    spinner.id = 'cx-spinner';
    document.body.appendChild(spinner);

    // 浮动按钮
    const btn = document.createElement('div');
    btn.id = 'cx-btn';
    btn.title = '题库采集助手 (Ctrl+Shift+C 快速采集)';
    btn.textContent = '📚';
    document.body.appendChild(btn);

    const body = document.getElementById('cx-body');

    btn.addEventListener('click', () => {
      panel.classList.toggle('on');
      if (panel.classList.contains('on')) {
        _parseCache = null;
        renderPanel(body);
      }
    });

    document.getElementById('cx-close').addEventListener('click', () => panel.classList.remove('on'));

    // 键盘快捷键
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        panel.classList.remove('on');
      }
      if (e.ctrlKey && e.shiftKey && e.key === 'C') {
        e.preventDefault();
        collectAndUpload(true).then(added => {
          if (added > 0) {
            btn.classList.add('collected');
            setTimeout(() => btn.classList.remove('collected'), 400);
          }
        });
      }
    });

    // 拖拽面板
    let dragging = false, sx, sy, sl, st;
    panel.querySelector('.h').addEventListener('mousedown', e => {
      dragging = true;
      sx = e.clientX; sy = e.clientY;
      const r = panel.getBoundingClientRect();
      sl = r.left; st = r.top;
      panel.style.transform = 'none';
      panel.style.left = sl + 'px';
      panel.style.top = st + 'px';
    });

    document.addEventListener('mousemove', e => {
      if (!dragging) return;
      panel.style.left = sl + (e.clientX - sx) + 'px';
      panel.style.top = st + (e.clientY - sy) + 'px';
    }, { passive: true });
    document.addEventListener('mouseup', () => { dragging = false; });

    observePaste();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
