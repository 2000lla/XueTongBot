import Foundation
import WatchConnectivity

// MARK: - Watch-side WatchConnectivity Manager (receives data from iOS)

@Observable
final class WatchConnectivityManager: NSObject {
    static let shared = WatchConnectivityManager()

    private let session: WCSession
    var cacheStore: WatchCacheStore?

    var isReachable = false
    var lastSyncDate: Date?
    var syncError: String?

    var lastSendDate: Date?
    var lastSendError: String?

    private var pendingFileTransfer: WCSessionFileTransfer?

    private override init() {
        guard WCSession.isSupported() else {
            // Should never happen on watchOS, but guard anyway
            fatalError("WCSession not supported")
        }
        self.session = .default
        super.init()
        session.delegate = self
        session.activate()
    }

    func requestRefresh() {
        guard session.activationState == .activated, session.isReachable else { return }
        session.sendMessage(["action": "requestRefresh"], replyHandler: { _ in
            // iOS acknowledged
        }, errorHandler: { error in
            Task { @MainActor in
                self.syncError = error.localizedDescription
            }
        })
    }

    // MARK: - Reverse sync: send watch bank → phone

    func sendQuestionBankToPhone() {
        guard session.activationState == .activated else {
            lastSendError = "WCSession 未激活"
            return
        }
        guard let bank = cacheStore?.bank, !bank.subjects.isEmpty else {
            lastSendError = "没有可发送的科目"
            return
        }

        pendingFileTransfer?.cancel()

        let tempDir = FileManager.default.temporaryDirectory
            .appendingPathComponent(UUID().uuidString, isDirectory: true)
        try? FileManager.default.createDirectory(at: tempDir, withIntermediateDirectories: true)
        let fileURL = tempDir.appendingPathComponent("watch_questionbank.json")

        do {
            let data = try JSONEncoder().encode(bank)
            try data.write(to: fileURL, options: .atomic)
        } catch {
            lastSendError = "编码失败: \(error.localizedDescription)"
            return
        }

        pendingFileTransfer = session.transferFile(fileURL, metadata: ["type": "watchQuestionBank"])
    }
}

// MARK: - WCSessionDelegate (watchOS: only one required method)

extension WatchConnectivityManager: WCSessionDelegate {
    func session(_ session: WCSession,
                 activationDidCompleteWith activationState: WCSessionActivationState,
                 error: Error?) {
        Task { @MainActor in
            isReachable = session.isReachable
            if let error {
                syncError = error.localizedDescription
            } else if !session.receivedApplicationContext.isEmpty {
                applyCloudConfiguration(session.receivedApplicationContext)
            }
        }
    }

    func sessionReachabilityDidChange(_ session: WCSession) {
        Task { @MainActor in
            isReachable = session.isReachable
        }
    }

    // MARK: - Receiving files (QuestionBank JSON)

    func session(_ session: WCSession, didReceive file: WCSessionFile) {
        // Only handle QuestionBank transfers from iOS
        if let metadata = file.metadata as? [String: String],
           metadata["type"] != "questionBank" {
            return
        }

        // Move temp file to permanent location
        let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first!
        let permanentURL = documents.appendingPathComponent("received_questionbank.json")

        do {
            if FileManager.default.fileExists(atPath: permanentURL.path) {
                try FileManager.default.removeItem(at: permanentURL)
            }
            try FileManager.default.moveItem(at: file.fileURL, to: permanentURL)

            // Decode and update cache
            if let newBank: QuestionBank = PersistenceHelpers.readJSON(from: permanentURL) {
                Task { @MainActor in
                    cacheStore?.updateBank(newBank)
                    lastSyncDate = Date()
                    syncError = nil
                }
            } else {
                Task { @MainActor in
                    syncError = "题库数据解析失败：文件格式不兼容"
                }
            }
        } catch {
            Task { @MainActor in
                syncError = "文件接收失败: \(error.localizedDescription)"
            }
        }
    }

    // MARK: - File transfer completion (outgoing: watch → phone)

    func session(_ session: WCSession, didFinish fileTransfer: WCSessionFileTransfer, error: Error?) {
        Task { @MainActor in
            if let error {
                lastSendError = "发送失败: \(error.localizedDescription)"
            } else {
                lastSendDate = Date()
                lastSendError = nil
            }

            let parentDir = fileTransfer.file.fileURL.deletingLastPathComponent()
            try? FileManager.default.removeItem(at: parentDir)

            pendingFileTransfer = nil
        }
    }

    // MARK: - Receiving application context (WatchConfiguration)

    func session(_ session: WCSession, didReceiveApplicationContext applicationContext: [String: Any]) {
        Task { @MainActor in applyCloudConfiguration(applicationContext) }
    }

    private func applyCloudConfiguration(_ context: [String: Any]) {
        guard var config = WatchConfiguration.fromDictionary(context) else { return }
        config.migrateLegacyServer()
        do {
            if let token = context["cloudToken"] as? String {
                try CloudCredentialStore.save(token, baseURL: config.searchBaseURL)
            }
            cacheStore?.updateConfig(config)
            syncError = nil
        } catch {
            syncError = "云端题库配置保存失败，请从手机重新同步"
        }
    }
}
