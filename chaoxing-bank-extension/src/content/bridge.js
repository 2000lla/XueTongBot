/* 只响应扩展弹窗的识别与填写请求；不会提交作业。 */
(() => {
  'use strict';
  const CQ = globalThis.CQ;
  const snapshot = q => CQ.extractor.serialize(q);
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (sender.id !== chrome.runtime.id || !sender.url?.startsWith(chrome.runtime.getURL('src/popup/'))) return;
    if (msg?.type === 'SCAN_FRAME') {
      try { sendResponse({ok:true, questions:CQ.extractor.scan(document).questions.map(snapshot)}); }
      catch (error) { sendResponse({ok:false, error:String(error.message || error)}); }
      return;
    }
    if (msg?.type === 'FILL_FRAME') {
      try {
        const current = CQ.extractor.scan(document).questions;
        const now = current.map(snapshot);
        if (JSON.stringify(now) !== JSON.stringify(msg.snapshot)) {
          sendResponse({ok:false,error:'页面题目已变化，请重新识别并查找'});
          return;
        }
        const map = new Map((msg.matches || []).filter(v => v.fillable && Array.isArray(v.answer) && v.answer.length)
          .map(v => [v.index, {answer:v.answer, confidence:1}]));
        const result = CQ.filler.apply(current, map, {minConfidence:0});
        sendResponse({ok:true, applied:result.applied.length, failed:result.failed.length, skipped:result.skipped.length});
      } catch (error) { sendResponse({ok:false,error:String(error.message || error)}); }
    }
  });
})();
