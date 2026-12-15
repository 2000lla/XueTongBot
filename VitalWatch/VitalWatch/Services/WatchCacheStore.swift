import Foundation
import SwiftUI

// MARK: - Watch-side data cache (persisted to disk, loaded from iOS transfers)

@Observable
final class WatchCacheStore {
    var bank: QuestionBank
    var config: WatchConfiguration

    private let cacheURL: URL
    private let configURL: URL

    init() {
        let documents = FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first!
        cacheURL = documents.appendingPathComponent("cached_questionbank.json")
        configURL = documents.appendingPathComponent("cached_config.json")

        // Load from cache or fall back to legacy
        if let cached: QuestionBank = PersistenceHelpers.readJSON(from: cacheURL), !cached.subjects.isEmpty {
            bank = cached
        } else {
            bank = QuestionBank.loadLegacy()
        }

        if let cachedConfig: WatchConfiguration = PersistenceHelpers.readJSON(from: configURL) {
            config = cachedConfig
        } else {
            config = WatchConfiguration()
        }
        config.migrateLegacyServer()
    }

    /// Called when a new QuestionBank file is received from iOS
    func updateBank(_ newBank: QuestionBank) {
        bank = newBank
        try? PersistenceHelpers.writeJSON(newBank, to: cacheURL)
    }

    /// Called when a new WatchConfiguration is received from iOS
    func updateConfig(_ newConfig: WatchConfiguration) {
        config = newConfig
        try? PersistenceHelpers.writeJSON(newConfig, to: configURL)
    }

    /// Current search base URL (from config or default)
    var searchBaseURL: String {
        config.searchBaseURL.isEmpty ? SearchService.defaultBaseURL : config.searchBaseURL
    }
}
