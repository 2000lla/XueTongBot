import Foundation
import SwiftUI

// MARK: - Memo cache (fetches text from server)

@Observable
final class OnlineCacheStore {
    var text: String = ""
    var isLoading = false
    var lastFetchDate: Date?
    var fetchError: String?
    var baseURL: String = MemoService.defaultBaseURL

    private let cacheURL: URL

    init() {
        let documents = FileManager.default.urls(
            for: .documentDirectory, in: .userDomainMask).first!
        cacheURL = documents.appendingPathComponent("memo_cache.json")

        // Load from disk cache
        if let data = try? Data(contentsOf: cacheURL),
           let memo = try? JSONDecoder().decode(MemoService.Memo.self, from: data) {
            text = memo.text
        }
    }

    func fetchMemo() async {
        isLoading = true
        fetchError = nil
        do {
            let memo = try await MemoService.fetchMemo(baseURL: baseURL)
            text = memo.text
            lastFetchDate = Date()
            // Cache to disk
            let data = try JSONEncoder().encode(memo)
            try data.write(to: cacheURL, options: .atomic)
        } catch {
            fetchError = error.localizedDescription
        }
        isLoading = false
    }
}
