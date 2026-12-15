import SwiftUI

@MainActor
struct CloudBankSettingsSection: View {
    @Environment(AppDataStore.self) private var store
    @State private var baseURL = CloudBankService.defaultBaseURL
    @State private var token = ""
    @State private var hasToken = false
    @State private var banks: [CloudBankSummary] = []
    @State private var busy = false
    @State private var downloading: UUID?
    @State private var message: String?
    @State private var errorMessage: String?
    @State private var operation: Task<Void, Never>?
    @State private var initialized = false

    var body: some View {
        Section {
            TextField("题库地址", text: $baseURL)
                .keyboardType(.URL).textContentType(.URL)
                .textInputAutocapitalization(.never).autocorrectionDisabled()
                .accessibilityLabel("云端题库地址").disabled(busy)
                .onChange(of: baseURL) { _, _ in
                    banks = []; message = nil
                    hasToken = !((try? CloudCredentialStore.token(baseURL: baseURL)) ?? "").isEmpty
                }
            SecureField(hasToken ? "接口令牌（留空保留已保存令牌）" : "粘贴接口令牌", text: $token)
                .textInputAutocapitalization(.never).autocorrectionDisabled()
                .accessibilityLabel("云端题库接口令牌").disabled(busy)
            if hasToken {
                Label("接口令牌已安全保存", systemImage: "checkmark.shield")
                    .font(.footnote).foregroundStyle(.secondary)
            }
            Button(action: connect) {
                HStack {
                    if busy && downloading == nil { ProgressView() }
                    Text("连接并保存")
                }.frame(minHeight: 32)
            }.disabled(busy)
            if let message { Text(message).font(.footnote).foregroundStyle(.secondary).accessibilityIdentifier("cloudStatus") }
            if let errorMessage { Text(errorMessage).font(.footnote).foregroundStyle(.red).accessibilityIdentifier("cloudError") }
            if busy {
                Button("取消当前操作") { operation?.cancel() }
            }
            if hasToken && (try? CloudBankService.normalizedBaseURL(baseURL)) == (try? CloudBankService.normalizedBaseURL(store.config.searchBaseURL)) {
                Button("清除本机和手表的已保存令牌", role: .destructive) {
                    do {
                        try CloudCredentialStore.save("", baseURL: baseURL)
                        hasToken = false; token = ""; banks = []
                        message = "已清除本机令牌；清除配置已提交给手表"
                        WatchConnectivityService.shared.updateConfiguration(store.config)
                    } catch { errorMessage = error.localizedDescription }
                }.disabled(busy)
            }
        } header: {
            Text("云端题库")
        } footer: {
            Text("下载后可离线查看，再从下方发送到手表。题库读取使用只读令牌即可。")
        }
        .onAppear {
            guard !initialized else { return }
            initialized = true
            baseURL = store.config.searchBaseURL
            hasToken = !((try? CloudCredentialStore.token(baseURL: baseURL)) ?? "").isEmpty
        }
        if !banks.isEmpty {
            Section("可下载的题库") {
                ForEach(banks) { bank in
                    VStack(alignment: .leading, spacing: 8) {
                        Text(bank.name).font(.headline)
                        Text("\(bank.questionCount) 道题").font(.subheadline).foregroundStyle(.secondary)
                        Button { download(bank) } label: {
                            HStack {
                                if downloading == bank.id { ProgressView() }
                                Label(downloading == bank.id ? "正在下载题目和配图…" : "下载或更新", systemImage: "icloud.and.arrow.down")
                            }.frame(minHeight: 32)
                        }.disabled(busy)
                    }.padding(.vertical, 4)
                }
            }
        }
    }

    private func connect() {
        guard !busy else { return }
        busy = true; errorMessage = nil; message = nil
        operation = Task {
            defer { busy = false }
            do {
                let origin = try CloudBankService.normalizedBaseURL(baseURL)
                let entered = token.trimmingCharacters(in: .whitespacesAndNewlines)
                let credential = try entered.isEmpty ? CloudCredentialStore.token(baseURL: origin) : entered
                let available = try await CloudBankService(baseURL: origin, token: credential).banks()
                try Task.checkCancellation()
                try CloudCredentialStore.save(credential, baseURL: origin)
                store.updateSearchBaseURL(origin)
                baseURL = origin; token = ""; hasToken = true; banks = available
                message = "连接成功，共 \(available.count) 个题库。请选择题库下载。"
                WatchConnectivityService.shared.updateConfiguration(store.config)
            } catch {
                if !Task.isCancelled { errorMessage = error.localizedDescription }
            }
        }
    }

    private func download(_ bank: CloudBankSummary) {
        guard !busy else { return }
        busy = true; downloading = bank.id; errorMessage = nil; message = nil
        operation = Task {
            defer { busy = false; downloading = nil }
            do {
                let origin = try CloudBankService.normalizedBaseURL(store.config.searchBaseURL)
                let credential = try CloudCredentialStore.token(baseURL: origin)
                let subjects = try await CloudBankService(baseURL: origin, token: credential).download(bank)
                try Task.checkCancellation()
                try store.installCloudSubjects(subjects, source: origin + "/" + bank.id.uuidString.lowercased())
                WatchConnectivityService.shared.updateConfiguration(store.config)
                message = "已下载 \(bank.questionCount) 道题，按章节、题型整理；请点击下方「发送到手表」。"
            } catch {
                if !Task.isCancelled { errorMessage = error.localizedDescription }
            }
        }
    }
}
