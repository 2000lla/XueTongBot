import Foundation

// MARK: - Import Error Types

enum ImportError: LocalizedError {
    case fileReadError(Error)
    case invalidFormat(String)
    case unsupportedFormat(String)
    case zipReadError(String)
    case xmlParseError(String)
    case noContentFound

    var errorDescription: String? {
        switch self {
        case .fileReadError(let error):
            return "文件读取失败：\(error.localizedDescription)"
        case .invalidFormat(let detail):
            return "文件格式不正确：\(detail)"
        case .unsupportedFormat(let detail):
            return detail
        case .zipReadError(let detail):
            return "文档解析失败：\(detail)"
        case .xmlParseError(let detail):
            return "XML 解析失败：\(detail)"
        case .noContentFound:
            return "文件中未找到任何题目或知识点"
        }
    }
}

// MARK: - Import Result

struct ImportResult {
    let parsedSubjects: [Subject]
    let warnings: [String]
    let fileName: String

    var totalQuestions: Int {
        parsedSubjects.reduce(0) { $0 + $1.totalQuestionCount }
    }
}

// MARK: - Parser Protocol

protocol FileImporterProtocol {
    func parse(url: URL) throws -> ImportResult
}
