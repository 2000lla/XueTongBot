import SwiftUI

struct SpreadsheetMappingView: View {
    let draft: SpreadsheetImportDraft
    let onParsed: (ImportResult) -> Void
    @Environment(\.dismiss) private var dismiss
    @State private var mapping: SpreadsheetColumnMapping
    @State private var optionColumns: [Int]
    @State private var combined: Bool
    @State private var firstRowHeader: Bool
    @State private var parsing = false
    @State private var errorMessage: String?
    @State private var operation: Task<Void, Never>?

    init(draft: SpreadsheetImportDraft, onParsed: @escaping (ImportResult) -> Void) {
        self.draft = draft
        self.onParsed = onParsed
        _mapping = State(initialValue: draft.analysis.mapping)
        _optionColumns = State(initialValue: Array((draft.analysis.mapping.options + Array(repeating: -1, count: 8)).prefix(8)))
        _combined = State(initialValue: draft.analysis.mapping.combinedOptions != nil)
        _firstRowHeader = State(initialValue: draft.analysis.hasHeader)
    }

    var body: some View {
        NavigationStack {
            Form {
                Section {
                    Text(draft.fileName).font(.headline)
                    Text("已识别 \(previewRows.count) 行数据。请核对列匹配，再预览题目。")
                        .font(.subheadline).foregroundStyle(.secondary)
                    Toggle("第一行为表头", isOn: $firstRowHeader)
                }
                Section("基本字段") {
                    column("题干", selection: binding(\.stem), empty: "请选择题干列")
                    column("题型", selection: binding(\.type), empty: "自动识别")
                    column("答案", selection: binding(\.answer), empty: "无（答案未公布）")
                    column("解析", selection: binding(\.analysis))
                }
                Section("选项") {
                    Toggle("选项合并在同一列", isOn: $combined)
                    if combined {
                        column("选项内容", selection: binding(\.combinedOptions), empty: "请选择选项列")
                        Picker("分隔方式", selection: $mapping.optionsDelimiter) {
                            Text("自动识别").tag("")
                            Text("换行").tag("\\n")
                            Text("A. B. 选项前缀").tag("prefix")
                            ForEach(["；", ";", "|", "、"], id: \.self) { Text($0).tag($0) }
                        }
                    } else {
                        ForEach(0..<8) { index in
                            column("选项 \(String(UnicodeScalar(65 + index)!))", selection: Binding(
                                get: { optionColumns[index] }, set: { optionColumns[index] = $0 }))
                        }
                    }
                }
                Section("分组与难度") {
                    column("学科", selection: binding(\.subject))
                    column("章节", selection: binding(\.chapter))
                    column("难度", selection: binding(\.difficulty))
                }
                Section("前两行数据") {
                    ForEach(Array(previewRows.prefix(2).enumerated()), id: \.offset) { index, row in
                        DisclosureGroup("第 \(index + 1) 行") {
                            ForEach(Array(row.enumerated()), id: \.offset) { column, text in
                                if !text.isEmpty {
                                    LabeledContent(columnName(column)) { Text(text).lineLimit(3) }
                                }
                            }
                        }
                    }
                }
                if let errorMessage {
                    Section("请检查") { Text(errorMessage).foregroundStyle(.red) }
                }
                if parsing { ProgressView("正在整理题目与配图…") }
            }
            .disabled(parsing)
            .navigationTitle("匹配表格列")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") { operation?.cancel(); dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("预览题目", action: preview).disabled(parsing || mapping.stem == nil || (combined && mapping.combinedOptions == nil))
                }
            }
            .onDisappear { operation?.cancel() }
        }
    }

    private func columnName(_ index: Int) -> String {
        let header = columnHeaders.indices.contains(index) ? columnHeaders[index] : ""
        return "\(index + 1). \(header.isEmpty ? "未命名列" : header)"
    }

    private func column(_ title: String, selection: Binding<Int>, empty: String = "不导入") -> some View {
        Picker(title, selection: selection) {
            Text(empty).tag(-1)
            ForEach(columnHeaders.indices, id: \.self) { index in Text(columnName(index)).tag(index) }
        }
    }

    private func binding(_ key: WritableKeyPath<SpreadsheetColumnMapping, Int?>) -> Binding<Int> {
        Binding(get: { mapping[keyPath: key] ?? -1 }, set: { mapping[keyPath: key] = $0 < 0 ? nil : $0 })
    }

    private func preview() {
        guard !parsing else { return }
        var selected = mapping
        // Unmapped middle letters stay empty; assigning H must never turn it into B.
        let lastOption = optionColumns.lastIndex { $0 >= 0 }
        selected.options = combined ? [] : (lastOption.map { Array(optionColumns[...$0]) } ?? [])
        if !combined { selected.combinedOptions = nil }
        parsing = true; errorMessage = nil
        let draft = draft
        let useHeader = firstRowHeader
        let chosen = selected
        operation = Task {
            do {
                let result = try await Task.detached(priority: .userInitiated) {
                    try draft.withHeader(useHeader).importResult(mapping: chosen)
                }.value
                guard !Task.isCancelled else { return }
                onParsed(result)
                dismiss()
            } catch {
                guard !Task.isCancelled else { return }
                errorMessage = error.localizedDescription
            }
            parsing = false
        }
    }

    private var columnHeaders: [String] {
        if firstRowHeader == draft.analysis.hasHeader { return draft.analysis.headers }
        if firstRowHeader { return draft.analysis.rows.first ?? draft.analysis.headers }
        return draft.analysis.headers.indices.map { "Column \($0 + 1)" }
    }

    private var previewRows: [[String]] {
        if firstRowHeader == draft.analysis.hasHeader { return draft.analysis.rows }
        return firstRowHeader ? Array(draft.analysis.rows.dropFirst()) : [draft.analysis.headers] + draft.analysis.rows
    }
}
