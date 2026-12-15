import SwiftUI

// MARK: - Subject Edit View (iOS - Add/Edit)

struct SubjectEditView: View {
    @Environment(AppDataStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    var editingSubject: Subject?

    @State private var name: String
    @State private var description: String

    init(editingSubject: Subject? = nil) {
        self.editingSubject = editingSubject
        _name = State(initialValue: editingSubject?.name ?? "")
        _description = State(initialValue: editingSubject?.description ?? "")
    }

    private var isEditing: Bool { editingSubject != nil }

    var body: some View {
        NavigationStack {
            Form {
                Section("科目名称") {
                    TextField("例如: 计算机网络", text: $name)
                }

                Section("描述（可选）") {
                    TextEditor(text: $description)
                        .frame(minHeight: 80)
                }

                if !isEditing {
                    Section {
                        Text("创建后，科目将默认包含五种题型：单选题、判断题、填空题、简答题、计算题。")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .navigationTitle(isEditing ? "编辑科目" : "新建科目")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") {
                        save()
                        dismiss()
                    }
                    .disabled(name.trimmingCharacters(in: .whitespaces).isEmpty)
                }
            }
        }
    }

    private func save() {
        let trimmedName = name.trimmingCharacters(in: .whitespaces)
        guard !trimmedName.isEmpty else { return }

        if let editing = editingSubject {
            var updated = editing
            updated.name = trimmedName
            updated.description = description.trimmingCharacters(in: .whitespaces)
            store.updateSubject(updated)
        } else {
            let defaultSets: [QuestionSet] = [
                QuestionSet(id: "single", title: "单选题", count: 0, questions: []),
                QuestionSet(id: "judge", title: "判断题", count: 0, questions: []),
                QuestionSet(id: "fill", title: "填空题", count: 0, questions: []),
                QuestionSet(id: "short", title: "简答题", count: 0, questions: []),
                QuestionSet(id: "calc", title: "计算题", count: 0, questions: []),
            ]
            let subject = Subject(
                name: trimmedName,
                description: description.trimmingCharacters(in: .whitespaces),
                sets: defaultSets
            )
            store.addSubject(subject)
        }
    }
}
