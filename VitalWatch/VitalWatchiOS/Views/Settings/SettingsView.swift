import SwiftUI
import WatchConnectivity

// MARK: - Settings View (iOS - API URL, subject selection, send to watch)

struct SettingsView: View {
    @Environment(AppDataStore.self) private var store
    @Environment(\.scenePhase) private var scenePhase
    private let connectivity = WatchConnectivityService.shared

    @State private var syncMessage: String?
    @State private var showSyncAlert = false

    var body: some View {
        @Bindable var store = store

        Form {
            CloudBankSettingsSection()

            // MARK: Watch Status
            Section("手表连接状态") {
                HStack {
                    Text("通信会话已激活")
                    Spacer()
                    Image(systemName: connectivity.isSessionActivated ? "checkmark.circle.fill" : "xmark.circle")
                        .foregroundStyle(connectivity.isSessionActivated ? .green : .red)
                }
                HStack {
                    Text("已配对")
                    Spacer()
                    Image(systemName: connectivity.isPaired ? "checkmark.circle.fill" : "xmark.circle")
                        .foregroundStyle(connectivity.isPaired ? .green : .red)
                }
                HStack {
                    Text("系统已识别手表 App")
                    Spacer()
                    Image(systemName: connectivity.isWatchAppInstalled ? "checkmark.circle.fill" : "xmark.circle")
                        .foregroundStyle(connectivity.isWatchAppInstalled ? .green : .red)
                }
                HStack {
                    Text("实时可达")
                    Spacer()
                    Image(systemName: connectivity.isReachable ? "checkmark.circle.fill" : "xmark.circle")
                        .foregroundStyle(connectivity.isReachable ? .green : .red)
                }
                if let lastSync = connectivity.lastSyncDate {
                    HStack {
                        Text("上次同步")
                        Spacer()
                        Text(lastSync, style: .relative)
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
                if let error = connectivity.lastSyncError {
                    Text(error)
                        .font(.caption)
                        .foregroundStyle(.red)
                }
                Button("刷新连接状态") {
                    connectivity.refreshState()
                }
                if connectivity.isSessionActivated && connectivity.isPaired && !connectivity.isWatchAppInstalled {
                    Text("系统尚未识别当前手表上的 VitalWatch。请在 iPhone「Watch」App 中确认已安装，打开手表 App 后刷新连接状态。")
                        .font(.caption)
                        .foregroundStyle(.orange)
                }
                Text("实时不可达时，题库仍可通过后台传输发送。")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }

            // MARK: Subject Selection
            Section("发送到手表的科目") {
                if store.bank.subjects.isEmpty {
                    Text("暂无科目，请先在「题库管理」中添加")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                } else {
                    ForEach(store.bank.subjects) { subject in
                        HStack {
                            VStack(alignment: .leading, spacing: 2) {
                                Text(subject.name)
                                    .font(.body)
                                Text(subject.questionCountSummary)
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                            Spacer()
                            let isSelected = store.config.selectedSubjectIDs.contains(subject.id)
                            Image(systemName: isSelected ? "checkmark.circle.fill" : "circle")
                                .foregroundStyle(isSelected ? .blue : .gray)
                        }
                        .contentShape(Rectangle())
                        .onTapGesture {
                            store.toggleSubjectSelection(subject.id)
                            connectivity.updateConfiguration(store.config)
                        }
                    }
                }
            }

            // MARK: Log Viewer
            Section {
                NavigationLink("第三方许可") { ThirdPartyLicensesView() }
            }
            Section {
                NavigationLink {
                    LogView()
                } label: {
                    HStack {
                        Image(systemName: "doc.text.magnifyingglass")
                            .foregroundStyle(.blue)
                        Text("运行日志")
                        Spacer()
                        Text("\(LogService.shared.entries.count) 条")
                            .font(.caption)
                            .foregroundStyle(.secondary)
                    }
                }
            }

            // MARK: Sync Action
            Section {
                Button {
                    sendToWatch()
                } label: {
                    HStack {
                        Spacer()
                        Image(systemName: "applewatch.radiowaves.left.and.right")
                        Text("发送到手表")
                        Spacer()
                    }
                }
                .disabled(store.config.selectedSubjectIDs.isEmpty || !connectivity.isSessionActivated || !connectivity.isPaired || !connectivity.isWatchAppInstalled)

                if store.config.selectedSubjectIDs.isEmpty {
                    Text("请至少选择一个科目再发送")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                if !connectivity.isPaired {
                    Text("请先在 iPhone 的 Watch App 中配对手表")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
            }
        }
        .navigationTitle("设置")
        .onAppear {
            connectivity.refreshState()
        }
        .onChange(of: scenePhase) { _, phase in
            if phase == .active {
                connectivity.refreshState(reason: "返回前台")
            }
        }
        .alert("同步结果", isPresented: $showSyncAlert) {
            Button("确定", role: .cancel) {}
        } message: {
            Text(syncMessage ?? "")
        }
    }

    private func sendToWatch() {
        let filtered = store.filteredBank()
        guard !filtered.subjects.isEmpty else {
            LogService.shared.warning("发送失败：没有选中的科目")
            syncMessage = "没有选中的科目"
            showSyncAlert = true
            return
        }

        let count = filtered.subjects.count
        let total = filtered.subjects.reduce(0) { $0 + $1.totalQuestionCount }
        LogService.shared.info("开始发送题库到手表：\(count) 个科目，共 \(total) 道题目")

        connectivity.updateConfiguration(store.config)
        connectivity.sendQuestionBank(filtered) { success, error in
            if success {
                let msg = "题库已发送！共 \(count) 个科目，\(total) 道题目。"
                LogService.shared.success(msg)
                syncMessage = msg + "\n请在手表端确认题库已更新。"
            } else {
                let errMsg = "发送失败：\(error ?? "未知错误")"
                LogService.shared.error(errMsg)
                syncMessage = errMsg
            }
            showSyncAlert = true
        }
    }
}
