import Foundation
import Observation

// MARK: - App-side Logger (collects logs for display in Settings)

typealias LogLevel = LogEntry.LogLevel

struct LogEntry: Identifiable, Codable {
    let id: UUID
    let timestamp: Date
    let level: LogLevel
    let message: String

    enum LogLevel: String, Codable, CaseIterable {
        case info = "📘"
        case warning = "⚠️"
        case error = "❌"
        case success = "✅"

        var label: String {
            switch self {
            case .info: return "信息"
            case .warning: return "警告"
            case .error: return "错误"
            case .success: return "成功"
            }
        }
    }
}

@Observable
final class LogService {
    static let shared = LogService()

    private(set) var entries: [LogEntry] = []
    private let maxEntries = 500

    private init() {}

    // MARK: - Logging

    func log(_ message: String, level: LogLevel = .info) {
        let entry = LogEntry(
            id: UUID(),
            timestamp: Date(),
            level: level,
            message: message
        )
        entries.append(entry)
        if entries.count > maxEntries {
            entries.removeFirst(entries.count - maxEntries)
        }
        // Also print to console
        print("[\(level.rawValue) \(level.label)] \(message)")
    }

    func info(_ message: String)    { log(message, level: .info) }
    func warning(_ message: String) { log(message, level: .warning) }
    func error(_ message: String)   { log(message, level: .error) }
    func success(_ message: String) { log(message, level: .success) }

    // MARK: - Management

    func clear() {
        entries.removeAll()
    }

    func filtered(level: LogLevel?) -> [LogEntry] {
        guard let level else { return entries }
        return entries.filter { $0.level == level }
    }
}
