// Exameow's Apache-2.0 parsing rules are vendored unchanged; only the JSC adapter is added.
const fs = require('node:fs')
const path = require('node:path')
const crypto = require('node:crypto')
const root = path.resolve(__dirname, '..')
const ts = require(process.env.VITAL_TYPESCRIPT_PATH || 'typescript')
const vendor = path.join(root, 'Vendor/ExameowImport')
const resource = path.join(root, 'VitalWatchiOS/Resources/SpreadsheetRuntime')
const sources = ['types', 'templateSchema', 'questionMedia', 'questionLabels', 'importParser']
const manifest = { source: 'https://github.com/heshengtao/exameow', license: 'Apache-2.0', sheetJS: '0.20.3', files: {} }
let output = '// Derived from Exameow (Apache-2.0). Changes: bounded JSC adapter; native image extraction.\n(function(global) {\nconst modules = {}, cache = {};\n'
for (const name of sources) {
  let source = fs.readFileSync(path.join(vendor, name + '.ts'), 'utf8')
  manifest.files[name + '.ts'] = crypto.createHash('sha256').update(source).digest('hex')
  if (name === 'importParser') source += '\nexport { analyzeRows, detectXlsxFormat, buildImageColumnMap, stripInlineImageText };\n'
  const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText
  output += `modules[${JSON.stringify(name)}] = function(exports, require) {\n${compiled}\n};\n`
}
output += fs.readFileSync(path.join(__dirname, 'spreadsheet-adapter.js'), 'utf8')
output += '\n})(this);\n'
fs.writeFileSync(path.join(resource, 'exameow-import.js'), output)
fs.writeFileSync(path.join(resource, 'source-manifest.json'), JSON.stringify(manifest, null, 2) + '\n')
console.log('Built bounded spreadsheet adapter from 5 vendored Exameow source modules.')
