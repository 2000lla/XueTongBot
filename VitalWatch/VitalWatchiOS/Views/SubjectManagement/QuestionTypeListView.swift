import SwiftUI

// MARK: - Question Type List View (iOS - shows types for a subject)

struct QuestionTypeListView: View {
    @Environment(AppDataStore.self) private var store

    let subject: Subject
    @State private var showAddQuestionSheet = false

    private var currentSubject: Subject {
        store.bank.subjects.first(where: { $0.id == subject.id }) ?? subject
    }

    var body: some View {
        List {
            ForEach(currentSubject.sets) { set in
                NavigationLink(destination: QuestionListDetailView(set: set, subjectId: subject.id)) {
                    HStack {
                        Image(systemName: QuestionTypeHelpers.iconFor(set.id))
                            .foregroundStyle(QuestionTypeHelpers.colorFor(set.id))
                        Text(set.title)
                            .font(.body)
                        Spacer()
                        Text("\(set.questions.count) 题")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
            }
        }
        .navigationTitle(subject.name)
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Button {
                    showAddQuestionSheet = true
                } label: {
                    Image(systemName: "plus")
                }
            }
        }
        .sheet(isPresented: $showAddQuestionSheet) {
            QuestionEditView(subject: currentSubject)
        }
    }
}

// MARK: - Question List (read-only preview per type)

private struct QuestionListDetailView: View {
    let set: QuestionSet
    let subjectId: UUID
    @Environment(AppDataStore.self) private var store

    /// Read live data from the store instead of using the stale snapshot.
    /// This ensures newly added questions appear immediately.
    private var currentSet: QuestionSet {
        store.bank.subjects
            .first(where: { $0.id == subjectId })?
            .sets.first(where: { $0.id == setId }) ?? set
    }

    /// Fallback set ID from the original snapshot (used when set is not yet in store).
    private var setId: String { return set.id }

    var body: some View {
        List {
            ForEach(currentSet.questions) { question in
                VStack(alignment: .leading, spacing: 4) {
                    HStack {
                        Text(QuestionTypeHelpers.shortLabel(for: question.type))
                            .font(.caption)
                            .foregroundStyle(.white)
                            .padding(.horizontal, 6)
                            .padding(.vertical, 2)
                            .background(QuestionTypeHelpers.colorFor(question.type), in: Capsule())
                        Spacer()
                    }

                    if let difficulty = question.difficultyLabel { Text(difficulty).font(.caption).foregroundStyle(.secondary) }
                    Text(question.title)
                        .font(.callout)

                    QuestionImagesView(images: question.images ?? [])

                    if !question.options.isEmpty {
                        VStack(alignment: .leading, spacing: 2) {
                            ForEach(question.options, id: \.self) { opt in
                                Text(opt)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                        .padding(.leading, 8)
                    }

                    Text("答案: \(question.displayedAnswer)")
                        .font(.caption)
                        .foregroundStyle(.primary)
                        .padding(8)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(Color.gray.opacity(0.1), in: RoundedRectangle(cornerRadius: 6))
                    if let analysis = question.analysis, !analysis.isEmpty {
                        Text("解析").font(.caption).foregroundStyle(.secondary)
                        Text(analysis).font(.callout)
                    }
                }
                .padding(.vertical, 4)
            }
            .onDelete { offsets in
                store.deleteQuestion(at: offsets, fromSet: currentSet.id, inSubject: subjectId)
            }
        }
        .navigationTitle(currentSet.title)
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                NavigationLink(destination: QuestionEditView(
                    subject: store.bank.subjects.first(where: { $0.id == subjectId }),
                    defaultType: currentSet.id
                )) {
                    Image(systemName: "plus")
                }
            }
        }
    }
}
