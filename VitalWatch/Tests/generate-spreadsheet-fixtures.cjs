const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const crypto = require('node:crypto')
const vm = require('node:vm')
const exam = process.argv[2]
const output = process.argv[3]
if (!exam || !output) throw new Error('Usage: node generate-spreadsheet-fixtures.cjs EXAMEOW_ROOT OUTPUT')
fs.mkdirSync(output, { recursive: true })
const ts = require(path.join(exam, 'frontend/node_modules/typescript'))
const resolve = Module._resolveFilename
Module._resolveFilename = function(id, parent, ...args) {
  if (id === '@exameow/shared') id = path.join(exam, 'packages/shared/src/index.ts')
  else if (id.startsWith('@/')) id = path.join(exam, 'frontend/src', id.slice(2))
  return resolve.call(this, id, parent, ...args)
}
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename)
const modules = path.join(exam, 'node_modules/.pnpm')
const xmlPackage = fs.readdirSync(modules).find(name => name.startsWith('@xmldom+xmldom@'))
const { DOMParser } = require(path.join(modules, xmlPackage, 'node_modules/@xmldom/xmldom'))
global.DOMParser = DOMParser
const element = new DOMParser().parseFromString('<root/>', 'application/xml').documentElement
// The importer only requests all descendants; xmldom uses the equivalent DOM API.
element.constructor.prototype.querySelectorAll = function(selector) {
  if (selector !== '*') throw new Error('Unexpected selector in fixture harness')
  return Array.from(this.getElementsByTagName('*'))
}
const { buildXlsx } = require(path.join(exam, 'frontend/src/utils/xlsxWriter.ts'))
const { analyzeCSV, analyzeExcel, parseWithMapping } = require(path.join(exam, 'frontend/src/utils/importParser.ts'))
const { exportHeaderRow, exportRow, EXPORT_LABELS } = require(path.join(exam, 'frontend/src/utils/exportLabels.ts'))
const seedRoot = path.resolve(__dirname, '../../cloud-question-bank/.local/seed')
const bank = JSON.parse(fs.readFileSync(path.join(seedRoot, 'bank.json'), 'utf8'))
const questions = bank.questions.map(q => ({ ...q, media: q.images }))
const media = new Map()
for (const question of questions) for (const ref of question.media || []) {
  const bytes = fs.readFileSync(path.join(seedRoot, 'media', ref.id + '.png'))
  media.set(ref.id, { id: ref.id, bytes, mime: 'image/png', width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) })
}
const xlsx = buildXlsx(questions, { media })
if (xlsx.imagesMissing || xlsx.imagesIncluded !== 7) throw new Error('Original media missing from Exameow export')
fs.writeFileSync(path.join(output, 'exameow-436.xlsx'), xlsx.buffer)
function csv(rows) { return '\ufeff' + rows.map(row => row.map(v => '"' + String(v).replace(/"/g, '""') + '"').join(',')).join('\r\n') }
fs.writeFileSync(path.join(output, 'exameow-436.csv'), csv([exportHeaderRow(EXPORT_LABELS.zh), ...questions.map(q => exportRow(q, EXPORT_LABELS.zh))]))
const context = {}
vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../VitalWatchiOS/Resources/SpreadsheetRuntime/xlsx.full.min.js'), 'utf8'), context)
const XLSX = context.XLSX
const workbook = XLSX.read(xlsx.buffer, { type: 'array' })
fs.writeFileSync(path.join(output, 'exameow-436.xls'), XLSX.write(workbook, { type: 'buffer', bookType: 'biff8' }))
const expected = {}
const types = { single_choice: 'single', multi_choice: 'multi', true_false: 'judge', fill_blank: 'fill', short_answer: 'short' }
async function reference(name) {
  const bytes = fs.readFileSync(path.join(output, name))
  const analysis = name.endsWith('.csv') ? analyzeCSV(bytes.toString('utf8')) : analyzeExcel(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength))
  const stored = new Map()
  for (const [row, images] of analysis.imagesByRow || []) {
    stored.set(row, await Promise.all(images.map(async image => ({ col: image.col, id: crypto.createHash('sha256').update(Buffer.from(await image.blob.arrayBuffer())).digest('hex') }))))
  }
  const rows = parseWithMapping(analysis, analysis.mapping, 'spreadsheet', stored)
  return rows.map(q => {
    const group = [q.subject, q.chapter].filter(Boolean).join(' · ') || name.replace(/\.[^.]+$/, '')
    return [group, types[q.type], q.stem, q.options.map((v, i) => String.fromCharCode(65 + i) + '. ' + v), q.answer, q.analysis, q.difficulty || '',
      (q.media || []).map(m => [m.id, m.target === 'option' ? `选项 ${String.fromCharCode(65 + m.optionIndex)}配图` : '题干配图'])]
  })
}
const edgeRows = [exportHeaderRow(EXPORT_LABELS.en),
  ['Quoted, "text"\nSecond line', 'Multi Choice', 'Alpha', 'Beta', '', '', '', '', '', 'Last', 'A,H', 'Analysis\nLine two', 'Computing', 'Chapter 12', 'Hard'],
  ['未公布答案', 'Short Answer', '', '', '', '', '', '', '', '', '', '只保留解析', 'Computing', 'Chapter 2', 'Easy']]
fs.writeFileSync(path.join(output, 'edge.csv'), csv(edgeRows))
const edgeBook = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(edgeBook, XLSX.utils.aoa_to_sheet(edgeRows), 'Questions')
fs.writeFileSync(path.join(output, 'edge.xls'), XLSX.write(edgeBook, { type: 'buffer', bookType: 'biff8' }))
const headerless = XLSX.utils.book_new()
XLSX.utils.book_append_sheet(headerless, XLSX.utils.aoa_to_sheet([
  ['关于题干的判断', '判断题', '', '', '', '', '', '', '', '', '正确', '解析', '学科', '第1章', '简单'],
]), 'Questions')
fs.writeFileSync(path.join(output, 'headerless.xlsx'), XLSX.write(headerless, { type: 'buffer', bookType: 'xlsx' }))
const sharedImage = media.keys().next().value
const repeatedImage = buildXlsx([{ id: 'shared', type: 'multi_choice', stem: '同一图片用于题干和 H 选项',
  options: ['甲', '', '', '', '', '', '', '乙'], answer: 'AH', analysis: '图片位置必须保留',
  media: [{ id: sharedImage, target: 'stem' }, { id: sharedImage, target: 'option', optionIndex: 7 }] }], { media })
fs.writeFileSync(path.join(output, 'repeated-image.xlsx'), repeatedImage.buffer)
async function main() {
  for (const name of ['exameow-436.csv','exameow-436.xlsx','exameow-436.xls','edge.csv','edge.xls','headerless.xlsx','repeated-image.xlsx']) expected[name] = await reference(name)
  fs.writeFileSync(path.join(output, 'expected.json'), JSON.stringify(expected))
  console.log('Generated actual Exameow XLSX/CSV exports, BIFF8 XLS and per-question reference results; 436 questions, 7 images.')
}
main().catch(error => { console.error(error); process.exitCode = 1 })
