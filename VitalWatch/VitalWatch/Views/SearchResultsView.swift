import SwiftUI

struct SearchView: View {
    let baseURL: String
    @State private var query = ""
    @State private var results: [Question] = []
    @State private var searchTask: Task<Void, Never>?
    @State private var isSearching = false
    @State private var errorMessage: String?
    @State private var hasSearched = false

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 6) {
                TextField("输入关键词", text: $query)
                    .textInputAutocapitalization(.never)
                    .autocorrectionDisabled()
                    .submitLabel(.search)
                    .onSubmit { performSearch() }
                Button(action: performSearch) {
                    Image(systemName: "magnifyingglass").frame(minWidth: 44, minHeight: 44)
                }
                .accessibilityLabel("搜索云端题库")
                .disabled(query.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isSearching)
            }.padding(.horizontal, 8)
            Divider()
            if isSearching {
                ProgressView("正在搜题…").padding(.top, 24)
                Spacer()
            } else if let errorMessage {
                ScrollView { Text(errorMessage).font(.footnote).padding() }
                Button("重试", action: performSearch)
            } else if results.isEmpty {
                Text(hasSearched ? "未找到相关题目" : "输入关键词搜索云端题库")
                    .font(.footnote).foregroundStyle(.secondary).padding(.top, 24)
                Spacer()
            } else {
                QuestionListView(set: QuestionSet(id: "search", title: "搜索结果", count: results.count, questions: results))
            }
        }
        .navigationTitle("搜题")
        .navigationBarTitleDisplayMode(.inline)
        .onDisappear { searchTask?.cancel(); isSearching = false }
    }

    private func performSearch() {
        let text = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !text.isEmpty, !isSearching else { return }
        guard text.unicodeScalars.count <= 200 else { errorMessage = "搜索词最多 200 字符"; return }
        searchTask?.cancel()
        isSearching = true
        errorMessage = nil
        results = []
        searchTask = Task {
            do {
                let found = try await SearchService.search(query: text, topK: 10, baseURL: baseURL)
                guard !Task.isCancelled else { return }
                results = found
                hasSearched = true
            } catch {
                guard !Task.isCancelled else { return }
                errorMessage = error.localizedDescription
            }
            isSearching = false
        }
    }
}
