import Foundation
import CoreFoundation
import JavaScriptCore

struct SpreadsheetColumnMapping: Codable {
    var stem: Int?
    var type: Int?
    var options: [Int]
    var combinedOptions: Int?
    var optionsDelimiter: String
    var answer: Int?
    var analysis: Int?
    var subject: Int?
    var chapter: Int?
    var difficulty: Int?

    enum CodingKeys: String, CodingKey { case stem, type, options, combinedOptions, optionsDelimiter, answer, analysis, subject, chapter, difficulty }
    func encode(to encoder: Encoder) throws {
        var c = encoder.container(keyedBy: CodingKeys.self)
        // Exameow distinguishes null from an absent property, so all column roles are emitted.
        try c.encode(stem, forKey: .stem); try c.encode(type, forKey: .type)
        try c.encode(options, forKey: .options); try c.encode(combinedOptions, forKey: .combinedOptions)
        try c.encode(optionsDelimiter, forKey: .optionsDelimiter); try c.encode(answer, forKey: .answer)
        try c.encode(analysis, forKey: .analysis); try c.encode(subject, forKey: .subject)
        try c.encode(chapter, forKey: .chapter); try c.encode(difficulty, forKey: .difficulty)
    }
}

struct SpreadsheetAnalysis: Decodable {
    let headers: [String]
    let rows: [[String]]
    let hasHeader: Bool
    let mapping: SpreadsheetColumnMapping
    let missing: [String]
    let sheetCount: Int
}

struct SpreadsheetImportDraft: Identifiable {
    let id = UUID()
    let fileName: String
    let serialized: String
    let analysis: SpreadsheetAnalysis
    let images: [SpreadsheetImage]
    let warnings: [String]
    let resourceDirectory: URL?

    func withHeader(_ flag: Bool) throws -> SpreadsheetImportDraft {
        guard flag != analysis.hasHeader else { return self }
        let value = try SpreadsheetRuntime.call("header", arguments: [serialized, flag], resources: resourceDirectory)
        let adjusted = try JSONDecoder().decode(SpreadsheetAnalysis.self, from: Data(value.utf8))
        return SpreadsheetImportDraft(fileName: fileName, serialized: value, analysis: adjusted,
                                      images: images, warnings: warnings, resourceDirectory: resourceDirectory)
    }

    func importResult(mapping: SpreadsheetColumnMapping) throws -> ImportResult {
        let indices = [mapping.stem, mapping.type, mapping.answer, mapping.analysis, mapping.subject, mapping.chapter, mapping.difficulty, mapping.combinedOptions].compactMap { $0 } + mapping.options.filter { $0 >= 0 }
        guard mapping.stem != nil, indices.allSatisfy({ analysis.headers.indices.contains($0) }),
              mapping.options.count <= 8, mapping.options.allSatisfy({ $0 >= -1 }),
              Set(mapping.options.filter { $0 >= 0 }).count == mapping.options.filter({ $0 >= 0 }).count else {
            throw ImportError.invalidFormat("请选择题干列，并检查各字段的列匹配是否正确")
        }
        let encodedMap = String(data: try JSONEncoder().encode(mapping), encoding: .utf8)!
        let refs: [[String: Any]] = images.map { ["id": $0.id, "row": $0.row, "col": $0.col] }
        let encodedRefs = String(data: try JSONSerialization.data(withJSONObject: refs), encoding: .utf8)!
        let data = try SpreadsheetRuntime.call("parse", arguments: [serialized, encodedMap, encodedRefs], resources: resourceDirectory)
        let rows = try JSONDecoder().decode([SpreadsheetQuestion].self, from: Data(data.utf8))
        guard !rows.isEmpty, rows.count <= 10000 else { throw ImportError.noContentFound }
        let assets = Dictionary(images.map { ($0.id, $0.data) }, uniquingKeysWith: { first, _ in first })
        var embeddedBytes = 0
        for row in rows {
            for ref in row.media ?? [] {
                guard let image = assets[ref.id] else { throw ImportError.invalidFormat("表格配图引用缺失") }
                embeddedBytes += image.count
                guard embeddedBytes <= 24 * 1024 * 1024 else {
                    throw ImportError.invalidFormat("配图重复引用后的离线数据超过 24 MB，请拆分题库")
                }
            }
        }
        var keys: [String] = []
        var grouped: [String: [SpreadsheetQuestion]] = [:]
        var names: [String: String] = [:]
        let fallback = (fileName as NSString).deletingPathExtension
        for row in rows {
            let subject = row.subject?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            let chapter = row.chapter?.trimmingCharacters(in: .whitespacesAndNewlines) ?? ""
            let key = subject + "\0" + chapter
            if grouped[key] == nil {
                keys.append(key)
                names[key] = [subject, chapter].filter { !$0.isEmpty }.joined(separator: " · ")
                if names[key] == "" { names[key] = fallback }
            }
            grouped[key, default: []].append(row)
        }
        keys.sort { (names[$0] ?? "").compare(names[$1] ?? "", options: .numeric) == .orderedAscending }
        var subjects: [Subject] = []
        for key in keys {
            var sets: [QuestionSet] = []
            for (type, title) in [("single", "单选题"), ("multi", "多选题"), ("judge", "判断题"), ("fill", "填空题"), ("short", "简答题")] {
                let selected = (grouped[key] ?? []).filter { $0.cloud.localType == type }
                guard !selected.isEmpty else { continue }
                let questions = try selected.enumerated().map { try $0.element.cloud.localQuestion(number: $0.offset + 1, images: assets) }
                sets.append(QuestionSet(id: type, title: title, count: questions.count, questions: questions))
            }
            subjects.append(Subject(name: names[key]!, description: "从 \(fileName) 导入（Exameow 格式）", sets: sets))
        }
        var notices = warnings
        let referenced = Set(rows.flatMap { ($0.media ?? []).map(\.id) })
        let unassigned = Set(images.map(\.id)).subtracting(referenced).count
        if unassigned > 0 { notices.append("\(unassigned) 张图片未能关联到题目，请检查图片所在列及行位置") }
        if rows.contains(where: { $0.answer.isEmpty }) { notices.append("空白答案按「答案未公布」保留，不补填或猜测答案") }
        return ImportResult(parsedSubjects: subjects, warnings: notices, fileName: fileName)
    }
}

private struct SpreadsheetQuestion: Decodable {
    let id: String
    let type: String
    let stem: String
    let options: [String]
    let answer: String
    let analysis: String
    let subject: String?
    let chapter: String?
    let media: [CloudMedia]?
    let difficulty: String?

    var cloud: CloudQuestion {
        CloudQuestion(id: id, type: type, stem: stem, options: options, answer: answer, analysis: analysis,
                      chapter: chapter, category: nil, answerStatus: answer.isEmpty ? "unpublished" : nil, media: media, difficulty: difficulty)
    }
}

enum SpreadsheetRuntime {
    static func call(_ method: String, arguments: [Any], resources: URL? = nil) throws -> String {
        let directory = resources ?? Bundle.main.resourceURL?.appendingPathComponent("SpreadsheetRuntime", isDirectory: true)
        guard let directory, let context = JSContext() else { throw ImportError.invalidFormat("Excel 解析组件未正确打包，请重新构建 App") }
        var exception: String?
        context.exceptionHandler = { _, value in exception = value?.toString() }
        for name in ["xlsx.full.min.js", "exameow-import.js"] {
            let source = try String(contentsOf: directory.appendingPathComponent(name), encoding: .utf8)
            context.evaluateScript(source, withSourceURL: URL(string: "vitalwatch:///" + name))
            if exception != nil { throw ImportError.invalidFormat("Excel 解析组件加载失败") }
        }
        guard let adapter = context.objectForKeyedSubscript("VitalSpreadsheet"),
              let function = adapter.objectForKeyedSubscript(method), !function.isUndefined else {
            throw ImportError.invalidFormat("Excel 解析组件不完整")
        }
        let result = function.call(withArguments: arguments)
        if let exception { throw ImportError.invalidFormat(String(exception.prefix(400))) }
        guard let value = result?.toString(), value.utf8.count <= 32 * 1024 * 1024 else {
            throw ImportError.invalidFormat("表格解析结果过大，请拆分后导入")
        }
        return value
    }
}

struct SpreadsheetBankParser: FileImporterProtocol {
    var resourceDirectory: URL?

    func parse(url: URL) throws -> ImportResult {
        let draft = try analyze(url: url)
        return try draft.importResult(mapping: draft.analysis.mapping)
    }

    func analyze(url: URL) throws -> SpreadsheetImportDraft {
        let size = try url.resourceValues(forKeys: [.fileSizeKey]).fileSize ?? 0
        guard size <= 20 * 1024 * 1024 else {
            throw ImportError.invalidFormat("表格文件不能超过 20 MB，请拆分后导入")
        }
        let handle = try FileHandle(forReadingFrom: url)
        defer { try? handle.close() }
        let data = try handle.read(upToCount: 20 * 1024 * 1024 + 1) ?? Data()
        guard !data.isEmpty, data.count <= 20 * 1024 * 1024 else { throw ImportError.noContentFound }
        let ext = url.pathExtension.lowercased()
        var notices: [String] = [], images: [SpreadsheetImage] = []
        let serialized: String
        if ext == "csv" {
            let text = try Self.csvText(data, notices: &notices)
            try Self.validateCSV(text)
            serialized = try SpreadsheetRuntime.call("analyzeCSV", arguments: [text], resources: resourceDirectory)
        } else {
            guard ext == "xlsx" || ext == "xls" else { throw ImportError.unsupportedFormat("不支持的表格格式") }
            if ext == "xlsx" {
                let archive = try SpreadsheetArchive(data: data)
                images = try SpreadsheetImages.extract(archive.files)
                if images.isEmpty && archive.files.keys.contains(where: { $0.hasPrefix("xl/media/") }) {
                    notices.append("检测到图片资源，但没有识别到题目配图关联，请检查导入预览")
                }
            } else {
                notices.append("旧版 XLS 的内嵌图片不导入；如有配图，请在 Excel 中另存为 XLSX 后导入")
            }
            serialized = try SpreadsheetRuntime.call("analyzeWorkbook", arguments: [data.base64EncodedString()], resources: resourceDirectory)
        }
        let analysis = try JSONDecoder().decode(SpreadsheetAnalysis.self, from: Data(serialized.utf8))
        if analysis.sheetCount > 1 { notices.append("与 Exameow 一致，仅导入第一张工作表；其余工作表请分别保存后导入") }
        return SpreadsheetImportDraft(fileName: url.lastPathComponent, serialized: serialized, analysis: analysis,
                                      images: images, warnings: notices, resourceDirectory: resourceDirectory)
    }

    private static func csvText(_ data: Data, notices: inout [String]) throws -> String {
        if data.starts(with: [0xff, 0xfe]) || data.starts(with: [0xfe, 0xff]), let value = String(data: data, encoding: .utf16) { return value }
        if let value = String(data: data, encoding: .utf8) { return value }
        let encoding = String.Encoding(rawValue: CFStringConvertEncodingToNSStringEncoding(CFStringEncoding(CFStringEncodings.GB_18030_2000.rawValue)))
        if let value = String(data: data, encoding: encoding) {
            notices.append("CSV 按 GB18030 编码读取")
            return value
        }
        throw ImportError.invalidFormat("无法识别 CSV 编码，请另存为 UTF-8 CSV")
    }

    private static func validateCSV(_ text: String) throws {
        guard text.utf8.count <= 8 * 1024 * 1024 else { throw ImportError.invalidFormat("CSV 文本超过 8 MB，请拆分后导入") }
        var quoted = false, rows = 0, columns = 1
        for character in text {
            if character == "\"" { quoted.toggle() }
            if !quoted {
                if character == "," { columns += 1 }
                if character.isNewline { rows += 1; columns = 1 }
                if rows > 20002 || columns > 64 { throw ImportError.invalidFormat("CSV 行数或列数过多，请拆分文件") }
            }
        }
        guard !quoted else { throw ImportError.invalidFormat("CSV 引号未闭合，请检查文件或从 Excel 重新导出") }
    }
}
