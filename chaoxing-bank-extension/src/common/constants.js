/* Page selectors adapted from XueXiTong-Ai-Assistant; see LICENSE. */
(function (root) {
  'use strict';
  const CQ = (root.CQ = root.CQ || {});
  CQ.URL_RULES = [
    {page:'作业',re:/\/work\/doHomeWorkNew/i},
    {page:'作业',re:/\/mooc2\/work\/dowork/i},
    {page:'作业预览',re:/\/work\/(doHomeWorkPreview|selectWorkQuestionYiPiYue|viewWork)/i},
    {page:'考试',re:/\/exam(-ans)?\/test\//i},
    {page:'考试',re:/\/(exam-ans|exam)\/exam\//i},
    {page:'考试预览',re:/\/exam-ans\/mooc2\/exam\//i},
    {page:'测验',re:/\/quiz\//i},
    {page:'作业',re:/\/(api|mooc-ans)\/work\//i},
    {page:'答题',re:/[?&](workId|examId|paperId|quizId)=/i}
  ];
  CQ.HOST_RE = /(^|\.)(chaoxing\.(com|cn)|xueyinonline\.com)$/i;
  CQ.CONTAINER_SELECTORS = [
    '.TiMu', '.questionLi', 'div[class*="questionLi"]', 'div[class*="TiMu"]',
    '.Zy_TItle', '.queBox', '.Question', '.question-item', '.questionContent',
    '.queContent', '.examQue', '.questionDetail', '.ans-cc .subject', '.subject',
    '[data-questionid]', 'div[id^="question"]', 'div[id^="ques"]', '.singleQuesId'
  ];
  CQ.STRONG_CONTAINER_SELECTORS = ['.TiMu','.questionLi','div[class*="questionLi"]','div[class*="TiMu"]','.Zy_TItle','.queBox','.singleQuesId','[data-questionid]'];
})(globalThis);
