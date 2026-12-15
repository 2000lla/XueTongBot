import Foundation
import WatchConnectivity

// MARK: - iOS-side WatchConnectivity Service (sends data to watch, receives from watch)

@Observable
final class WatchConnectivityService: NSObject {
    static let shared = WatchConnectivityService()

    private let session: WCSession

    var isSessionActivated = false
    var isPaired = false
    var isWatchAppInstalled = false
    var isReachable = false
    var lastSyncDate: Date?
    var lastSyncError: String?

    private var pendingFileTransfer: WCSessionFileTransfer?
    private var pendingTransferCompletion: ((Bool, String?) -> Void)?
    private var pendingConfiguration: WatchConfiguration?

    /// Callback invoked when watch sends its QuestionBank back to the phone
    var onReceivedBank: ((QuestionBank) -> Void)?

    private override init() {
        guard WCSession.isSupported() else {
            fatalError("WCSession not supported on this device")
        }
        self.session = .default
        super.init()
        session.delegate = self
        session.activate()
        // refreshState() 移至 activationDidCompleteWith，session 激活后才读取状态
    }

    // MARK: - Public API

    func sendQuestionBank(_ bank: QuestionBank, completion: ((Bool, String?) -> Void)? = nil) {
        refreshState(reason: "发送题库前")
        if let issue = backgroundTransferIssue {
            lastSyncError = issue
            LogService.shared.error("发送失败：\(issue)")
            completion?(false, issue)
            return
        }

        // Cancel any pending transfer
        pendingFileTransfer?.cancel()
        pendingTransferCompletion = completion
        lastSyncError = nil

        // Encode to temp file
        let tempDir = FileManager.default.temporaryDirectory
            .appendingPathComponent(UUID().uuidString, isDirectory: true)
        try? FileManager.default.createDirectory(at: tempDir, withIntermediateDirectories: true)
        let fileURL = tempDir.appendingPathComponent("questionbank.json")

        do {
            let data = try JSONEncoder().encode(bank)
            try data.write(to: fileURL, options: .atomic)
            LogService.shared.info("题库数据已编码，大小: \(ByteCountFormatter.string(fromByteCount: Int64(data.count), countStyle: .file))")
        } catch {
            lastSyncError = "JSON 编码失败: \(error.localizedDescription)"
            LogService.shared.error("JSON 编码失败: \(error.localizedDescription)")
            pendingTransferCompletion?(false, lastSyncError)
            pendingTransferCompletion = nil
            return
        }

        pendingFileTransfer = session.transferFile(fileURL, metadata: [
            "type": "questionBank",
            "timestamp": "\(Date().timeIntervalSince1970)"
        ])
        LogService.shared.info("文件传输已发起，等待手表接收…")
    }

    func updateConfiguration(_ config: WatchConfiguration) {
        pendingConfiguration = config
        refreshState(reason: "发送配置前")
        if let issue = backgroundTransferIssue {
            lastSyncError = issue
            LogService.shared.warning("配置尚未发送：\(issue)")
            return
        }
        do {
            var context = config.toDictionary()
            // Credentials travel only through WatchConnectivity, never the JSON configuration or bank file.
            context["cloudToken"] = try CloudCredentialStore.token(baseURL: config.searchBaseURL)
            try session.updateApplicationContext(context)
            LogService.shared.info("配置已提交同步 (selectedSubjectIDs: \(config.selectedSubjectIDs.count))")
        } catch {
            let message = "配置同步失败: \(syncErrorDescription(error))"
            lastSyncError = message
            LogService.shared.error(message)
        }
    }

    func refreshState(reason: String = "检查连接") {
        // 配对、安装和可达属性只在会话激活后有效；切换手表时清除旧状态。
        isSessionActivated = session.activationState == .activated
        isPaired = isSessionActivated && session.isPaired
        isWatchAppInstalled = isSessionActivated && session.isWatchAppInstalled
        isReachable = isSessionActivated && session.isReachable
        LogService.shared.info("WatchConnectivity 状态[\(reason)]：activation=\(session.activationState.rawValue), paired=\(isPaired), installed=\(isWatchAppInstalled), reachable=\(isReachable), iOSBundle=\(Bundle.main.bundleIdentifier ?? "未知")")
    }

    private var backgroundTransferIssue: String? {
        if !isSessionActivated { return "通信会话尚未激活，请稍候重试" }
        if !isPaired { return "当前 iPhone 尚未配对 Apple Watch" }
        if !isWatchAppInstalled {
            return "系统尚未识别当前手表上的 VitalWatch，请在 iPhone「Watch」App 中确认已安装，并打开手表 App 后刷新连接状态"
        }
        // transferFile / updateApplicationContext 支持后台传输，不要求实时可达。
        return nil
    }

    private func syncErrorDescription(_ error: Error) -> String {
        let nsError = error as NSError
        let details = "\(nsError.domain) / \(nsError.code)"
        if nsError.domain == WCErrorDomain,
           nsError.code == WCError.Code.watchAppNotInstalled.rawValue {
            return "系统未识别当前手表上的配套 App，请在 iPhone「Watch」App 中确认 VitalWatch 已安装，并打开手表 App 后重试（\(details)）"
        }
        return "\(error.localizedDescription)（\(details)）"
    }
}

// MARK: - WCSessionDelegate (iOS requires all three)

extension WatchConnectivityService: WCSessionDelegate {
    func session(_ session: WCSession,
                 activationDidCompleteWith activationState: WCSessionActivationState,
                 error: Error?) {
        Task { @MainActor in
            refreshState(reason: "激活完成")
            if let error {
                let message = "激活失败: \(syncErrorDescription(error))"
                lastSyncError = message
                LogService.shared.error(message)
            } else if activationState == .activated {
                LogService.shared.success("WCSession 已激活")
                if let config = pendingConfiguration { updateConfiguration(config) }
            }
        }
    }

    func sessionDidBecomeInactive(_ session: WCSession) {
        Task { @MainActor in refreshState(reason: "会话失活") }
    }

    func sessionDidDeactivate(_ session: WCSession) {
        session.activate()
        Task { @MainActor in refreshState(reason: "重新激活") }
    }

    func sessionWatchStateDidChange(_ session: WCSession) {
        // 安装/卸载配套 App、配对关系变化会走此回调，不一定改变可达状态。
        Task { @MainActor in
            refreshState(reason: "手表安装或配对状态变化")
            if let config = pendingConfiguration { updateConfiguration(config) }
        }
    }

    func sessionReachabilityDidChange(_ session: WCSession) {
        Task { @MainActor in
            refreshState(reason: "实时连接状态变化")
        }
    }

    func session(_ session: WCSession, didFinish fileTransfer: WCSessionFileTransfer, error: Error?) {
        Task { @MainActor in
            // 每次只清理这次传输的文件；取消旧传输的回调不能清除新传输的完成回调。
            defer {
                let parentDir = fileTransfer.file.fileURL.deletingLastPathComponent()
                try? FileManager.default.removeItem(at: parentDir)
            }
            guard pendingFileTransfer === fileTransfer else {
                if let error {
                    LogService.shared.warning("历史文件传输结束：\(syncErrorDescription(error))")
                }
                return
            }
            let completion = pendingTransferCompletion
            pendingFileTransfer = nil
            pendingTransferCompletion = nil

            if let error {
                refreshState(reason: "文件传输失败")
                let message = "传输失败: \(syncErrorDescription(error))"
                lastSyncError = message
                LogService.shared.error(message)
                completion?(false, message)
            } else {
                lastSyncDate = Date()
                lastSyncError = nil
                // 系统回调只确认文件传输完成，不能据此确认手表已解析并保存题库。
                LogService.shared.success("题库文件传输完成，请在手表端确认题库已更新")
                completion?(true, nil)
            }
        }
    }

    // MARK: - Receiving files (watch → phone QuestionBank)

    func session(_ session: WCSession, didReceive file: WCSessionFile) {
        // Only handle incoming watch→phone transfers
        guard let metadata = file.metadata as? [String: String],
              metadata["type"] == "watchQuestionBank" else { return }

        if let receivedBank: QuestionBank = PersistenceHelpers.readJSON(from: file.fileURL) {
            LogService.shared.info("收到手表端题库：\(receivedBank.subjects.count) 个科目")
            Task { @MainActor in
                lastSyncDate = Date()
                lastSyncError = nil
                onReceivedBank?(receivedBank)
            }
        } else {
            LogService.shared.error("解析手表端题库失败")
        }

        // Clean up received file
        let parentDir = file.fileURL.deletingLastPathComponent()
        if parentDir.path.hasPrefix(NSTemporaryDirectory()) {
            try? FileManager.default.removeItem(at: parentDir)
        }
    }

    func session(_ session: WCSession, didReceiveMessage message: [String: Any], replyHandler: @escaping ([String: Any]) -> Void) {
        // Watch may request a refresh or status
        if let action = message["action"] as? String, action == "requestRefresh" {
            replyHandler(["status": "ok", "timestamp": Date().timeIntervalSince1970])
        } else {
            replyHandler(["status": "unknown"])
        }
    }
}
