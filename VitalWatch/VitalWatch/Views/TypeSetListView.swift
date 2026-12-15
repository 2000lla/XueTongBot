import SwiftUI

// MARK: - Type Set List View (题型列表 for a subject)

struct TypeSetListView: View {
    let subject: Subject
    let searchBaseURL: String

    var body: some View {
        List {
            // Search entry
            NavigationLink(destination: SearchView(baseURL: searchBaseURL)) {
                HStack(spacing: 8) {
                    Image(systemName: "magnifyingglass")
                        .font(.title3)
                        .foregroundStyle(.blue)
                        .frame(width: 24)
                    VStack(alignment: .leading, spacing: 2) {
                        Text("搜题")
                            .font(.body)
                        Text("在线搜索题库")
                            .font(.caption2)
                            .foregroundStyle(.secondary)
                    }
                }
                .padding(.vertical, 2)
            }

            // Type groups
            ForEach(subject.sets) { set in
                NavigationLink(destination: QuestionListView(set: set)) {
                    HStack(spacing: 8) {
                        Image(systemName: QuestionTypeHelpers.iconFor(set.id))
                            .font(.title3)
                            .foregroundStyle(QuestionTypeHelpers.colorFor(set.id))
                            .frame(width: 24)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(set.title)
                                .font(.body)
                                .lineLimit(1)
                            Text("\(set.count) 题")
                                .font(.caption2)
                                .foregroundStyle(.secondary)
                        }
                    }
                    .padding(.vertical, 2)
                }
            }
        }
        .navigationTitle(subject.name)
        .navigationBarTitleDisplayMode(.inline)
    }
}
