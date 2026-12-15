import SwiftUI

// MARK: - Question List View (inline answers, no drill-down)

struct QuestionListView: View {
    let set: QuestionSet

    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 10) {
                ForEach(set.questions) { question in
                    VStack(alignment: .leading, spacing: 4) {
                        // Type badge + Q number
                        HStack(spacing: 4) {
                            Text(QuestionTypeHelpers.shortLabel(for: question.type))
                                .font(.caption2)
                                .foregroundStyle(.white)
                                .padding(.horizontal, 6)
                                .padding(.vertical, 2)
                                .background(QuestionTypeHelpers.colorFor(question.type), in: Capsule())

                            Text("Q\(question.id)")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                            if let difficulty = question.difficultyLabel { Text(difficulty).font(.caption2).foregroundStyle(.secondary) }
                        }

                        // Question text
                        Text(question.title)
                            .font(.callout)
                            .fixedSize(horizontal: false, vertical: true)

                        QuestionImagesView(images: question.images ?? [])

                        // Options (single choice only)
                        if !question.options.isEmpty {
                            VStack(alignment: .leading, spacing: 1) {
                                ForEach(question.options, id: \.self) { option in
                                    Text(option)
                                        .font(.caption)
                                        .foregroundStyle(.secondary)
                                }
                            }
                            .padding(.leading, 4)
                        }

                        // Answer (always visible)
                        if question.type == "short" || question.type == "calc" {
                            MarkdownAnswerView(text: question.displayedAnswer)
                                .padding(6)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(QuestionTypeHelpers.colorFor(question.type).opacity(0.12),
                                            in: RoundedRectangle(cornerRadius: 6))
                        } else {
                            Text(question.displayedAnswer)
                                .font(.caption)
                                .foregroundStyle(.primary)
                                .padding(6)
                                .frame(maxWidth: .infinity, alignment: .leading)
                                .background(QuestionTypeHelpers.colorFor(question.type).opacity(0.12),
                                            in: RoundedRectangle(cornerRadius: 6))
                        }

                        if let analysis = question.analysis, !analysis.isEmpty {
                            Text("解析").font(.caption2).foregroundStyle(.secondary)
                            MarkdownAnswerView(text: analysis)
                        }
                        Divider()
                    }
                }
            }
            .padding(.horizontal, 6)
            .padding(.vertical, 4)
        }
        .navigationTitle(set.title)
        .navigationBarTitleDisplayMode(.inline)
    }
}
