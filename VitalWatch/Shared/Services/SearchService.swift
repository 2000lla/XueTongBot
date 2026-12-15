import Foundation

// MARK: - Search Service

enum SearchService {
    static let defaultBaseURL = CloudBankService.defaultBaseURL

    static func search(query: String, topK: Int = 5, baseURL: String = defaultBaseURL) async throws -> [Question] {
        let token = try CloudCredentialStore.token(baseURL: baseURL)
        return try await CloudBankService(baseURL: baseURL, token: token).search(query: query, limit: topK)
    }
}
