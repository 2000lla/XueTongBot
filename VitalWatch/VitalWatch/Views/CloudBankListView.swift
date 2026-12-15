import SwiftUI

struct CloudBankListView: View {
    @Environment(WatchCacheStore.self) private var cache
    @State private var banks: [CloudBankSummary] = []
    @State private var errorMessage: String?
    @State private var loading = false

    var body: some View {
        NavigationStack {
            List {
                NavigationLink("搜索云端题库") { SearchView(baseURL: cache.searchBaseURL) }
                if loading { ProgressView("正在连接…") }
                if let errorMessage { Text(errorMessage).font(.footnote).foregroundStyle(.secondary) }
                ForEach(banks) { bank in
                    VStack(alignment: .leading, spacing: 4) {
                        Text(bank.name)
                        Text("\(bank.questionCount) 道题").font(.caption).foregroundStyle(.secondary)
                    }
                }
                Text("在手机设置中下载题库并发送到手表，即可离线查看。")
                    .font(.footnote).foregroundStyle(.secondary)
                Button("刷新题库列表") { Task { await load() } }.disabled(loading)
                NavigationLink("本地备忘") { OnlineSubjectListView() }
            }
            .navigationTitle("云端题库")
            .task(id: cache.searchBaseURL) { await load() }
        }
    }

    @MainActor private func load() async {
        guard !loading else { return }
        loading = true
        defer { loading = false }
        errorMessage = nil
        do {
            let token = try CloudCredentialStore.token(baseURL: cache.searchBaseURL)
            let result = try await CloudBankService(baseURL: cache.searchBaseURL, token: token).banks()
            try Task.checkCancellation()
            banks = result
        } catch {
            if !Task.isCancelled { errorMessage = error.localizedDescription }
        }
    }
}
