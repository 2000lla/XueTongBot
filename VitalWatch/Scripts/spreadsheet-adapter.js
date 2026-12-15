function requireModule(id) {
  if (id === 'xlsx') return global.XLSX;
  if (id === '@/utils/xlsxMediaParser') return { extractXlsxImages: () => [], groupImagesByRow: () => new Map() };
  const name = id === '@exameow/shared' ? 'types' : id.replace('@/utils/', '');
  if (!modules[name]) throw new Error('不支持的解析模块');
  if (!cache[name]) { cache[name] = {}; modules[name](cache[name], requireModule); }
  return cache[name];
}
const parser = requireModule('importParser');
const mediaRules = requireModule('questionMedia');
function bounded(analysis, sheets) {
  if (!analysis) throw new Error('文件中未找到题目');
  if (analysis.rows.length > 10000 || analysis.headers.length > 64) throw new Error('单次最多导入 10000 题、64 列');
  let cells = 0, characters = 0;
  for (const row of analysis.rows) {
    if (row.length > 64) throw new Error('表格最多支持 64 列');
    cells += row.length;
    for (const cell of row) {
      if (String(cell).length > 200000) throw new Error('单元格内容过长，请拆分后导入');
      characters += String(cell).length;
    }
  }
  if (cells > 250000 || characters > 8 * 1024 * 1024) throw new Error('表格内容过大，请拆分后导入');
  return JSON.stringify({
    headers: analysis.headers, rows: analysis.rows, hasHeader: analysis.hasHeader,
    mapping: analysis.mapping, missing: analysis.missing, rowOffset: analysis.rowOffset || 0,
    imageColumns: Array.from(analysis.imageColumns || []), sheetCount: sheets || 1
  });
}
global.VitalSpreadsheet = {
  header(serialized, hasHeader) {
    const a = JSON.parse(serialized);
    if (a.hasHeader === hasHeader) return serialized;
    const raw = a.hasHeader ? [a.headers, ...a.rows] : a.rows;
    const columns = Math.max(...raw.map(row => row.length));
    a.headers = hasHeader ? Array.from({ length: columns }, (_, i) => (raw[0] || [])[i] || '') : Array.from({ length: columns }, (_, i) => `Column ${i + 1}`);
    a.rows = hasHeader ? raw.slice(1) : raw;
    a.hasHeader = hasHeader;
    a.imageColumns = parser.buildImageColumnMap(hasHeader ? a.headers : [], hasHeader && parser.detectXlsxFormat(a.headers));
    return bounded(a, a.sheetCount);
  },
  analyzeCSV(text) { return bounded(parser.analyzeCSV(text), 1); },
  analyzeWorkbook(base64) {
    const workbook = global.XLSX.read(base64, { type: 'base64', sheetRows: 10002, cellFormula: false, cellHTML: false, cellStyles: false, bookVBA: false });
    const sheet = workbook.Sheets[workbook.SheetNames[0]];
    if (!sheet || !sheet['!ref']) throw new Error('文件中未找到工作表或题目');
    const range = global.XLSX.utils.decode_range(sheet['!fullref'] || sheet['!ref']);
    if (range.e.r > 10001 || range.e.c > 63) throw new Error('单次最多导入 10000 题、64 列，请将内容移到工作表前部或拆分文件');
    const rows = global.XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', blankrows: true })
      .map(row => row.map(value => parser.stripInlineImageText(String(value == null ? '' : value))));
    const native = parser.detectXlsxFormat(rows[0] || []);
    const analysis = parser.analyzeRows(rows, native);
    if (!analysis) throw new Error('文件中未找到题目');
    analysis.rowOffset = global.XLSX.utils.decode_range(sheet['!ref']).s.r;
    analysis.imageColumns = parser.buildImageColumnMap(analysis.hasHeader ? analysis.headers : [], native);
    return bounded(analysis, workbook.SheetNames.length);
  },
  parse(serialized, mapped, images) {
    const analysis = JSON.parse(serialized), mapping = JSON.parse(mapped);
    analysis.imageColumns = new Map(analysis.imageColumns);
    const stored = new Map();
    for (const image of JSON.parse(images)) {
      if (!stored.has(image.row)) stored.set(image.row, []);
      stored.get(image.row).push({ id: image.id, col: image.col });
    }
    const questions = parser.parseWithMapping(analysis, mapping, 'spreadsheet', stored);
    if (!questions.length) throw new Error('当前列匹配未找到题目，请检查题干列');
    if (questions.some(q => q.options.length > 8)) throw new Error('每道题最多支持 A–H 八个选项');
    return JSON.stringify(questions);
  },
  imageTargets(headers) { return JSON.stringify(headers.map(h => mediaRules.imageTargetForHeader(h))); }
};
