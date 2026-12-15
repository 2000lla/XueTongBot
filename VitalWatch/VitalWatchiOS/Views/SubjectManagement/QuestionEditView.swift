import SwiftUI

// MARK: - Question Edit View (iOS - Add/Edit question)

struct QuestionEditView: View {
    @Environment(AppDataStore.self) private var store
    @Environment(\.dismiss) private var dismiss

    let subject: Subject?
    var defaultType: String = "single"

    @State private var selectedType: String
    @State private var title: String = ""
    @State private var optionA: String = ""
    @State private var optionB: String = ""
    @State private var optionC: String = ""
    @State private var optionD: String = ""
    @State private var answer: String = ""
    @State private var isSaving = false

    let typeCodes = ["single", "multi", "judge", "fill", "short", "calc"]

    init(subject: Subject?, defaultType: String = "single") {
        self.subject = subject
        self.defaultType = defaultType
        _selectedType = State(initialValue: defaultType)
    }

    var body: some View {
        NavigationStack {
            Form {
                Section("题型") {
                    Picker("题型", selection: $selectedType) {
                        ForEach(typeCodes, id: \.self) { code in
                            Text(QuestionTypeHelpers.fullLabel(for: code)).tag(code)
                        }
                    }
                    .pickerStyle(.menu)
                }

                Section("题目") {
                    TextEditor(text: $title)
                        .frame(minHeight: 80)
                }

                if selectedType == "single" || selectedType == "multi" {
                    Section("选项") {
                        TextField("A.", text: $optionA)
                        TextField("B.", text: $optionB)
                        TextField("C.", text: $optionC)
                        TextField("D.", text: $optionD)
                    }
                }

                Section("答案") {
                    if selectedType == "single" {
                        Picker("正确答案", selection: $answer) {
                            Text("A").tag("A")
                            Text("B").tag("B")
                            Text("C").tag("C")
                            Text("D").tag("D")
                        }
                    } else if selectedType == "judge" {
                        Picker("判断", selection: $answer) {
                            Text("✓（正确）").tag("✓（正确）")
                            Text("×（错误）").tag("×（错误）")
                        }
                    } else {
                        TextEditor(text: $answer)
                            .frame(minHeight: 60)
                    }
                }

                if subject == nil {
                    Section {
                        Text("请先从科目列表选择一个科目")
                            .foregroundStyle(.red)
                    }
                }
            }
            .navigationTitle("添加题目")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("取消") { dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("保存") {
                        saveQuestion()
                        dismiss()
                    }
                    .disabled(title.trimmingCharacters(in: .whitespaces).isEmpty || subject == nil || isSaving)
                }
            }
        }
    }

    private func saveQuestion() {
        guard !isSaving else { return }
        guard let subject = subject else { return }
        let trimmedTitle = title.trimmingCharacters(in: .whitespaces)
        guard !trimmedTitle.isEmpty else { return }

        isSaving = true

        var options: [String] = []
        if selectedType == "single" || selectedType == "multi" {
            let opts = [
                optionA.trimmingCharacters(in: .whitespaces),
                optionB.trimmingCharacters(in: .whitespaces),
                optionC.trimmingCharacters(in: .whitespaces),
                optionD.trimmingCharacters(in: .whitespaces),
            ]
            options = zip(["A", "B", "C", "D"], opts)
                .filter { !$0.1.isEmpty }
                .map { "\($0.0). \($0.1)" }
        }

        let questionId = (subject.sets.first(where: { $0.id == selectedType })?.questions.count ?? 0) + 1
        let question = Question(
            id: questionId,
            type: selectedType,
            title: trimmedTitle,
            options: options,
            answer: answer.trimmingCharacters(in: .whitespaces)
        )

        store.addQuestion(question, toSet: selectedType, inSubject: subject.id)
    }
}
