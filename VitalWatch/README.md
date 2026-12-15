# VitalWatch — 学习助手 (Study Assistant)

iOS + watchOS 题库学习助手，支持通过 iPhone 管理多科目题库并同步到手錶。

## Requirements

- **Xcode 15.0+**
- **iOS 17.0+ / watchOS 10.0+**
- **Swift 5.9+**
- [XcodeGen](https://github.com/yonaskolb/XcodeGen) (for project generation)
- Apple Watch Series 6+ (or watchOS 10 simulator)

## Architecture

```
Shared/                     ← 两个 target 共享的源码（直接编译）
├── Models/                     QuestionBank, Subject, Question, WatchConfiguration
├── Services/                   可配置 URL 的 SearchService
└── Utilities/                  QuestionTypeHelpers, PersistenceHelpers

VitalWatch/                  ← watchOS App
├── Views/
│   ├── SubjectListView.swift   科目列表（学习助手首页）
│   ├── TypeSetListView.swift   某科下题型列表
│   ├── QuestionListView.swift  题目详情（内联答案）
│   ├── SearchResultsView.swift 在线搜索
│   └── MarkdownAnswerView.swift Markdown 答案渲染
├── Services/
│   ├── WatchConnectivityManager  接收 iOS 同步数据
│   └── WatchCacheStore           本地缓存 + 离线可用
└── Resources/                   资源目录，题库由用户自行导入

VitalWatchiOS/               ← iOS Companion App (NEW)
├── Views/
│   ├── ContentView.swift        TabView: 题库管理 + 设置
│   ├── SubjectManagement/       科目 CRUD、题目管理
│   └── Settings/                搜索 API URL、科目选择、同步
└── Services/
    ├── DataPersistenceService    JSON 文件持久化
    └── WatchConnectivityService  发送数据到手錶
```

## Data Flow

```
iPhone App ←→ FileManager (Documents/)
    │
    ├── [WatchConnectivity: transferFile] → QuestionBank.json → Watch 缓存
    └── [WatchConnectivity: updateApplicationContext] → Settings → Watch 配置
```

## Getting Started

### 1. Generate the Xcode project

```bash
cd VitalWatch
xcodegen generate
```

### 2. Open in Xcode

```bash
open VitalWatch.xcodeproj
```

### 3. Build & Run

- **iPhone**: Select the `VitalWatchiOS` scheme, choose an iOS simulator or device
- **Watch**: Select the `VitalWatch` scheme, choose a watchOS simulator paired with iPhone

## Features

- **多科目管理** — iOS 端创建多个科目（计算机网络、操作系统等），每科包含单选题/判断题/填空题/简答题/计算题
- **题目 CRUD** — iPhone 上添加、编辑、删除题目
- **手錶同步** — 通过 WatchConnectivity 将选中的科目发送到手錶
- **离线可用** — 手錶端本地缓存，无 iPhone 也能看题
- **在线搜索** — 通过私有云端题库按题干、解析关键词搜索，支持接口令牌鉴权
- **Markdown 渲染** — 答案支持表格、粗体、列表

## Exameow 文件格式兼容（VitalWatch 1.1.0）

- 支持直接导入 Exameow 导出的 **CSV、XLSX**，也支持 **XLS（BIFF8）** 表格。复用 Exameow 的多语言表头识别、A–H 选项、题型及合并选项解析规则。
- 标准列：`题干 | 题型 | 选项A … 选项H | 正确答案 | 解析 | 学科 | 章节 | 难度`。XLSX 的题干图、选项图以及 WPS `DISPIMG` 单元格图片会一并保存。
- 操作：题库管理右上角「导入」→ 选择文件 → 核对列匹配与「第一行为表头」→ 预览题目 → 确认导入，再到设置选择科目发送到手表。
- 按学科和章节分组、按题型分类；原始答案和解析保留，空白答案显示「答案未公布」。保存成功后才更新当前题库；名称冲突会创建独立副本。
- 与 Exameow 一致，仅处理第一张工作表。CSV 没有内嵌图片，旧 XLS 的图片不导入；需要配图时使用 XLSX。导入预览会显示相关提醒。
- 单文件不超过 20 MB、10000 题、64 列；限制解压体积、单元格长度、图片尺寸和重复引用后的离线数据体积。拒绝损坏 CRC、加密 ZIP 和越界引用。

Excel 使用本地打包的 SheetJS 0.20.3，通过 [官方 Swift / JavaScriptCore 方案](https://docs.sheetjs.com/docs/demos/engines/jsc/) 运行。只执行随 App 打包的脚本，表格内容及公式不执行；导入不依赖服务器。第三方许可在「设置 → 第三方许可」可查。

开发验证：

```sh
node Scripts/build-spreadsheet-runtime.cjs
node Tests/generate-spreadsheet-fixtures.cjs /path/to/Exameow /tmp/vital-fixtures
python3 Tests/add-spreadsheet-edge-fixtures.py /tmp/vital-fixtures
bash Tests/run-spreadsheet-checks.sh /tmp/vital-fixtures
```

测试使用 Exameow 的真实 XLSX 导出器和解析器生成基准，逐题核对 436 题、7 张原始图片，覆盖 XLS、UTF-8/GB18030/UTF-16 CSV、压缩 XLSX、WPS 图片、无表头、选项空隙、重复图片、手动列匹配、损坏文件和保存失败。生成的脚本及其源文件快照保存在 `Scripts`、`Vendor/ExameowImport` 和 `VitalWatchiOS/Resources/SpreadsheetRuntime`，重建脚本时可通过 `VITAL_TYPESCRIPT_PATH` 指定 TypeScript 安装路径。

## 云端题库

1. iPhone「设置 → 云端题库」填写 `https://bank.example.com`，粘贴接口令牌，点击「连接并保存」。只读令牌即可完成所有下载与搜索。
2. 选择题库「下载或更新」。题目按章节、题型整理，答案、解析及原始配图一起下载；未公布的答案显示「答案未公布」。
3. 在设置下方选择科目并点击「发送到手表」。手表「云端题库」支持在线搜索，「学习助手」使用已同步的离线题库。

令牌保存在手机与手表各自的 Keychain，通过 WatchConnectivity 同步，不写入题库 JSON 或配置 JSON。重复下载只更新带有同一云端来源标识的副本，本地导入的科目保留。下载和配图 SHA256 校验全部成功后才替换离线副本。

旧默认服务器地址会迁移至新地址，但需要在手机保存令牌后重新同步；旧备忘页保留本地缓存，不再自动请求已离线的服务器。其他自定义地址不自动改写。

### 验证

```sh
bash Tests/run-cloud-checks.sh
# 可选真实 HTTPS 验证：令牌仅从指定的私有文件读取，不写入源码或日志。
VITAL_CLOUD_TEST_TOKEN_FILE=/path/to/token VITAL_CLOUD_TEST_BANK_ID="<bank-uuid>" bash Tests/run-cloud-checks.sh
xcodegen generate
xcodebuild -project VitalWatch.xcodeproj -scheme VitalWatchiOS -destination 'generic/platform=iOS' CODE_SIGNING_ALLOWED=NO build
```

## License

MIT
