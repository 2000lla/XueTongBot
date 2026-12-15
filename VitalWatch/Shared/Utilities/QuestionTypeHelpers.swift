import SwiftUI

// MARK: - Question Type Helpers (centralized icon/color/label mapping)

enum QuestionTypeHelpers {

    // MARK: - Public API

    /// SF Symbol name for a question type code
    static func iconFor(_ typeCode: String) -> String {
        switch extractBaseType(typeCode) {
        case "single", "multi": "doc.text.fill"
        case "judge":  "checkmark.circle.fill"
        case "calc":   "function"
        case "short":  "text.bubble.fill"
        case "fill":   "pencil.circle.fill"
        default: "questionmark.circle"
        }
    }

    /// Accent color for a question type code
    static func colorFor(_ typeCode: String) -> Color {
        switch extractBaseType(typeCode) {
        case "single", "multi": .blue
        case "judge":  .green
        case "calc":   .orange
        case "short":  .purple
        case "fill":   .teal
        default: .gray
        }
    }

    /// Short Chinese label for a question type code
    static func shortLabel(for typeCode: String) -> String {
        switch extractBaseType(typeCode) {
        case "single": "单选"
        case "judge":  "判断"
        case "calc":   "计算"
        case "short":  "简答"
        case "fill":   "填空"
        case "multi":  "多选"
        default:       typeCode
        }
    }

    /// Full Chinese label for a question type code
    static func fullLabel(for typeCode: String) -> String {
        switch extractBaseType(typeCode) {
        case "single": "单选题"
        case "judge":  "判断题"
        case "calc":   "计算题"
        case "short":  "简答题"
        case "fill":   "填空题"
        case "multi":  "多选题"
        default:       typeCode
        }
    }

    // MARK: - Helpers

    /// Extract the base type code from a compound ID (e.g. "short_1" → "short").
    /// Handles suffixes like `_N` and `§chapterName` added by parsers for uniqueness.
    private static func extractBaseType(_ id: String) -> String {
        let knownCodes = ["single", "multi", "judge", "calc", "short", "fill"]
        for code in knownCodes {
            if id == code { return code }
            if id.hasPrefix(code + "_") { return code }
            if id.hasPrefix(code + "§") { return code }
        }
        return id
    }
}
