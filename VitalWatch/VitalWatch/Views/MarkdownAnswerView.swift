import SwiftUI

// MARK: - Markdown Answer View (for short/calc answers with **bold**, tables, lists, headings)

struct MarkdownAnswerView: View {
    let text: String

    var body: some View {
        // Convert literal \n escape sequences to actual newlines for multi-line answers
        let processed = text.replacingOccurrences(of: "\\n", with: "\n")
        let blocks = parseBlocks(text: processed)
        VStack(alignment: .leading, spacing: 0) {
            ForEach(Array(blocks.enumerated()), id: \.offset) { idx, block in
                switch block {
                case .heading(let content):
                    MarkdownLineView(text: content)
                        .fontWeight(.bold)
                        .padding(.top, idx > 0 ? 6 : 0)
                        .padding(.bottom, 1)

                case .separator:
                    Divider()
                        .padding(.vertical, 4)

                case .blockquote(let lines):
                    VStack(alignment: .leading, spacing: 1) {
                        ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
                            MarkdownLineView(text: line)
                                .italic()
                        }
                    }
                    .padding(.leading, 6)
                    .overlay(alignment: .leading) {
                        Rectangle()
                            .fill(Color.gray.opacity(0.4))
                            .frame(width: 2)
                            .padding(.vertical, 2)
                    }
                    .padding(.vertical, 2)

                case .paragraph(let lines):
                    VStack(alignment: .leading, spacing: 2) {
                        ForEach(Array(lines.enumerated()), id: \.offset) { _, line in
                            MarkdownLineView(text: line)
                        }
                    }
                    .padding(.vertical, idx > 0 ? 4 : 0)

                case .table(let lines):
                    CompactTableView(lines: lines)
                        .padding(.vertical, 2)
                }
            }
        }
    }
}

// MARK: - Block Types

private enum AnswerBlock {
    case heading(String)       // ### Title
    case separator             // ---
    case blockquote([String])  // > quoted lines
    case paragraph([String])   // regular text lines (grouped by blank-line separation)
    case table([String])       // | table | rows |
}

// MARK: - Block Parser

private func parseBlocks(text: String) -> [AnswerBlock] {
    let rawLines = text.components(separatedBy: "\n")
    var blocks: [AnswerBlock] = []
    var tableCollector: [String] = []
    var paraCollector: [String] = []
    var quoteCollector: [String] = []

    func flushTable() {
        if !tableCollector.isEmpty {
            blocks.append(.table(tableCollector))
            tableCollector = []
        }
    }

    func flushQuote() {
        if !quoteCollector.isEmpty {
            blocks.append(.blockquote(quoteCollector))
            quoteCollector = []
        }
    }

    func flushPara() {
        if !paraCollector.isEmpty {
            blocks.append(.paragraph(paraCollector))
            paraCollector = []
        }
    }

    for line in rawLines {
        let trimmed = line.trimmingCharacters(in: .whitespaces)

        // Empty line → flush current paragraph / quote
        if trimmed.isEmpty {
            flushTable()
            flushQuote()
            flushPara()
            continue
        }

        // Separator: ---
        if trimmed == "---" || trimmed == "***" || trimmed == "___" {
            flushTable()
            flushQuote()
            flushPara()
            blocks.append(.separator)
            continue
        }

        // Heading: ### Title (also ## and # for flexibility)
        if trimmed.hasPrefix("### ") {
            flushTable()
            flushQuote()
            flushPara()
            let content = String(trimmed.dropFirst(4))
            blocks.append(.heading(content))
            continue
        }
        if trimmed.hasPrefix("## ") {
            flushTable()
            flushQuote()
            flushPara()
            let content = String(trimmed.dropFirst(3))
            blocks.append(.heading(content))
            continue
        }

        // Blockquote: > text
        if trimmed.hasPrefix("> ") {
            flushTable()
            flushPara()
            let content = String(trimmed.dropFirst(2))
            quoteCollector.append(content)
            continue
        }

        // Table line: contains |
        if trimmed.contains("|") {
            flushQuote()
            flushPara()
            tableCollector.append(line)
            continue
        }

        // Regular paragraph line
        flushTable()
        flushQuote()
        paraCollector.append(line)
    }

    // Flush any remaining collectors
    flushTable()
    flushQuote()
    flushPara()

    return blocks
}

// MARK: - Single line with **bold** parsing

private struct MarkdownLineView: View {
    let text: String

    var body: some View {
        let segments = parseBold(text: text)
        if segments.count == 1 {
            Text(segments[0].text)
                .font(isListItem(text) ? .caption2 : .caption)
                .fixedSize(horizontal: false, vertical: true)
        } else {
            segments.reduce(Text("")) { acc, seg in
                acc + Text(seg.text)
                    .fontWeight(seg.bold ? .bold : .regular)
                    .font(isListItem(text) ? .caption2 : .caption)
            }
            .fixedSize(horizontal: false, vertical: true)
        }
    }

    private struct Segment {
        let text: String
        let bold: Bool
    }

    private func parseBold(text: String) -> [Segment] {
        var result: [Segment] = []
        let parts = text.components(separatedBy: "**")
        for (i, part) in parts.enumerated() {
            if !part.isEmpty {
                result.append(Segment(text: part, bold: i % 2 == 1))
            }
        }
        return result
    }

    private func isListItem(_ line: String) -> Bool {
        let trimmed = line.trimmingCharacters(in: .whitespaces)
        return trimmed.hasPrefix("- ") || trimmed.hasPrefix("1. ") || trimmed.hasPrefix("2. ") ||
               trimmed.hasPrefix("3. ") || trimmed.hasPrefix("4. ") || trimmed.hasPrefix("5. ")
    }
}

// MARK: - Compact Table (2-4 columns, small watch screen)

private struct CompactTableView: View {
    let lines: [String]

    var body: some View {
        let rows = lines.filter { $0.contains("|") }
        let parsed = rows.map { parseRow($0) }
        let dataRows = parsed.filter { !$0.allSatisfy { $0.trimmingCharacters(in: CharacterSet(charactersIn: "-: ")).isEmpty } }
        let isFirstRowHeader = dataRows.count >= 2

        if dataRows.isEmpty { EmptyView() } else {
            VStack(spacing: 0) {
                ForEach(Array(dataRows.enumerated()), id: \.offset) { idx, cells in
                    HStack(spacing: 2) {
                        ForEach(Array(cells.enumerated()), id: \.offset) { ci, cell in
                            Text(cell.trimmingCharacters(in: .whitespaces))
                                .font(.system(size: 10, weight: (idx == 0 && isFirstRowHeader) ? .bold : .regular))
                                .lineLimit(3)
                                .minimumScaleFactor(0.7)
                                .frame(maxWidth: .infinity, alignment: ci == 0 ? .leading : .center)
                                .padding(.horizontal, 1)
                                .padding(.vertical, 1)
                                .background(
                                    idx == 0 && isFirstRowHeader
                                        ? Color.white.opacity(0.08)
                                        : Color.clear
                                )
                            if ci < cells.count - 1 {
                                Divider().frame(height: 12)
                            }
                        }
                    }
                    if idx < dataRows.count - 1 {
                        Divider()
                    }
                }
            }
            .padding(4)
            .overlay(RoundedRectangle(cornerRadius: 6).stroke(Color.secondary.opacity(0.3)))
        }
    }

    private func parseRow(_ line: String) -> [String] {
        let cells = line.split(separator: "|", omittingEmptySubsequences: false)
            .map { String($0).trimmingCharacters(in: .whitespaces) }
        var result = cells
        if result.first?.isEmpty ?? false { result.removeFirst() }
        if result.last?.isEmpty ?? false { result.removeLast() }
        return result
    }
}
