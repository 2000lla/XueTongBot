import Foundation

// MARK: - Memo Service (fetch simple text from server)

enum MemoService {
    static let defaultBaseURL = "http://192.0.2.1:3456"

    struct Memo: Codable {
        var text: String
        var updatedAt: String?
    }

    static func fetchMemo(baseURL: String = defaultBaseURL) async throws -> Memo {
        guard let url = URL(string: "\(baseURL)/api/memo") else {
            throw URLError(.badURL)
        }
        let (data, _) = try await URLSession.shared.data(from: url)
        return try JSONDecoder().decode(Memo.self, from: data)
    }
}
