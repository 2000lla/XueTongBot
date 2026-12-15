import SwiftUI

// MARK: - Import Preview Sheet

struct ImportPreviewView: View {
    @Environment(AppDataStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    let result: ImportResult
    @State private var commitError: String?

    private var duplicateNames: [String] {
        let existingNames = Set(store.bank.subjects.map { $0.name })
        var dupes: [String] = []
        var seen = Set<String>()
        for subject in result.parsedSubjects {
            if existingNames.contains(subject.name), !seen.contains(subject.name) {
                dupes.append(subject.name)
                seen.insert(subject.name)
            }
        }
        return dupes
    }

    var body: some View {
        NavigationStack {
            List {
                // File summary
                Section {
                    HStack {
                        Image(systemName: "doc.fill")
                            .foregroundStyle(.blue)
                            .font(.title2)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(result.fileName)
                                .font(.body)
                                .lineLimit(2)
                            Text("\(result.parsedSubjects.count) 个科目，\(result.totalQuestions) 道题目")
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                    }
                }

                // Per-subject breakdown
                ForEach(result.parsedSubjects) { subject in
                    Section(subject.name) {
                        if !subject.description.isEmpty {
                            Text(subject.description)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        ForEach(subject.sets) { set in
                            HStack {
                                Image(systemName: QuestionTypeHelpers.iconFor(set.id))
                                    .foregroundStyle(QuestionTypeHelpers.colorFor(set.id))
                                Text(set.title)
                                Spacer()
                                Text("\(set.questions.count) 题")
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                }

                // Warnings
                if !result.warnings.isEmpty {
                    Section("导入提醒") {
                        ForEach(result.warnings, id: \.self) { warning in
                            Text(warning)
                                .font(.caption)
                                .foregroundStyle(.orange)
                        }
                    }
                }

                // Duplicate name warning
                if !duplicateNames.isEmpty {
                    Section("名称冲突") {
                        Text("以下科目名称与已有科目重复，导入后将自动添加后缀：")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                        ForEach(duplicateNames, id: \.self) { name in
                            Text("  \"\(name)\" → \"\(name) (导入)\"")
                                .font(.caption)
                                .foregroundStyle(.orange)
                        }
                    }
                }
                Section("题目预览") {
                    ForEach(Array(result.parsedSubjects.flatMap(\.sets).flatMap(\.questions).prefix(3).enumerated()), id: \.offset) { _, question in
                        VStack(alignment: .leading, spacing: 8) {
                            Text(QuestionTypeHelpers.fullLabel(for: question.type)).font(.caption).foregroundStyle(.secondary)
                            Text(question.title).lineLimit(6)
                            ForEach(Array(question.options.enumerated()), id: \.offset) { _, text in Text(text).font(.caption) }
                            QuestionImagesView(images: question.images ?? [])
                            Text("答案：\(question.displayedAnswer)")
                            if let analysis = question.analysis, !analysis.isEmpty { Text("解析：\(analysis)").font(.caption).lineLimit(5) }
                        }.padding(.vertical, 4)
                    }
                }
                if let commitError { Section("保存失败") { Text(commitError).foregroundStyle(.red) } }
            }
            .navigationTitle("导入预览")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") {
                        dismiss()
                    }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("确认导入 (\(result.parsedSubjects.count))") {
                        do {
                            try store.mergeImportedSubjects(result.parsedSubjects)
                            dismiss()
                        } catch {
                            commitError = "题库未保存，请检查可用空间后重试。\(error.localizedDescription)"
                        }
                    }
                }
            }
        }
    }
}
