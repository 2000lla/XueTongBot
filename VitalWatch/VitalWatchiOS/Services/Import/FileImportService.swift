import Foundation

enum PreparedFileImport {
    case preview(ImportResult)
    case spreadsheet(SpreadsheetImportDraft)
}

enum FileImportService {
    static func prepare(url: URL) throws -> PreparedFileImport {
        let access = url.startAccessingSecurityScopedResource()
        defer { if access { url.stopAccessingSecurityScopedResource() } }
        let parser: any FileImporterProtocol
        switch url.pathExtension.lowercased() {
        case "csv", "xlsx", "xls": return .spreadsheet(try SpreadsheetBankParser().analyze(url: url))
        case "json": parser = JSONBankParser()
        case "md", "markdown", "txt": parser = MarkdownParser()
        case "docx": parser = DocxParser()
        case "doc": throw ImportError.unsupportedFormat("请先将旧版 DOC 文件另存为 DOCX 后重试")
        default: throw ImportError.unsupportedFormat("不支持的文件格式，请选择 CSV、XLSX、XLS、JSON、Markdown 或 DOCX")
        }
        return .preview(try parser.parse(url: url))
    }
}
