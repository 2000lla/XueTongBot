import Foundation
import CryptoKit

enum CloudBankError: LocalizedError {
    case invalidURL, missingToken, unauthorized, forbidden, invalidResponse, invalidImage
    case http(Int)

    var errorDescription: String? {
        switch self {
        case .invalidURL: return "请输入 HTTPS 题库地址，例如 https://bank.example.com"
        case .missingToken: return "请先在手机设置中保存接口令牌，再同步到手表"
        case .unauthorized: return "接口令牌无效或已撤销，请在手机设置中更新"
        case .forbidden: return "接口令牌没有访问权限"
        case .invalidResponse: return "题库数据格式不兼容，请稍后重试"
        case .invalidImage: return "配图校验失败，题库尚未更新"
        case .http(let code): return "题库服务返回错误（\(code)），请稍后重试"
        }
    }
}

struct CloudBankSummary: Codable, Identifiable {
    let id: UUID
    let name: String
    let description: String
    let questionCount: Int
    let updatedAt: String
}

struct CloudQuestion: Codable {
    let id: String
    let type: String
    let stem: String
    let options: [String]
    let answer: String
    let analysis: String
    let chapter: String?
    let category: String?
    let answerStatus: String?
    let media: [CloudMedia]?
    var difficulty: String? = nil

    var localType: String {
        switch type {
        case "single_choice": return "single"
        case "multi_choice": return "multi"
        case "true_false": return "judge"
        case "fill_blank": return "fill"
        default: return "short"
        }
    }

    func localQuestion(number: Int, images: [String: Data]) throws -> Question {
        guard options.count <= 8, ["single_choice", "multi_choice", "true_false", "fill_blank", "short_answer"].contains(type) else {
            throw CloudBankError.invalidResponse
        }
        let attachments = try (media ?? []).map { ref -> QuestionImage in
            guard let data = images[ref.id] else { throw CloudBankError.invalidImage }
            if ref.target == "option" {
                guard let index = ref.optionIndex, options.indices.contains(index) else { throw CloudBankError.invalidImage }
            } else if ref.target != "stem" { throw CloudBankError.invalidImage }
            let caption = ref.target == "option" ? "选项 \(ref.optionIndex.map { String(UnicodeScalar(65 + $0)!) } ?? "")配图" : "题干配图"
            return QuestionImage(id: ref.id, caption: caption, data: data)
        }
        let labeledOptions = options.enumerated().map { index, text in
            "\(String(UnicodeScalar(65 + index)!)). \(text)"
        }
        var title = stem
        if let category, !category.isEmpty { title = "【\(category)】\n" + title }
        // Preserve unpublished answers as blank in the model; the view labels them.
        return Question(id: number, type: localType, title: title, options: labeledOptions,
                        answer: answer, images: attachments.isEmpty ? nil : attachments,
                        analysis: analysis, answerStatus: answerStatus, difficulty: difficulty)
    }
}

struct CloudMedia: Codable {
    let id: String
    let target: String
    let optionIndex: Int?
}

private final class CloudRedirectGuard: NSObject, URLSessionTaskDelegate {
    func urlSession(_ session: URLSession, task: URLSessionTask,
                    willPerformHTTPRedirection response: HTTPURLResponse, newRequest request: URLRequest,
                    completionHandler: @escaping (URLRequest?) -> Void) {
        // Credentials must never follow a redirect to another server.
        completionHandler(nil)
    }
}

struct CloudBankService {
    static let defaultBaseURL = "https://bank.example.com"
    let baseURL: String
    let token: String
    var session: URLSession = Self.session

    private static let session = URLSession(configuration: {
        let config = URLSessionConfiguration.ephemeral
        config.timeoutIntervalForRequest = 30
        config.timeoutIntervalForResource = 120
        config.urlCache = nil
        config.httpCookieStorage = nil
        return config
    }(), delegate: CloudRedirectGuard(), delegateQueue: nil)

    static func normalizedBaseURL(_ text: String) throws -> String {
        guard let url = URLComponents(string: text.trimmingCharacters(in: .whitespacesAndNewlines)),
              url.scheme?.lowercased() == "https", let host = url.host, !host.isEmpty,
              url.user == nil, url.password == nil, url.query == nil, url.fragment == nil,
              ["", "/", "/api/v1", "/api/v1/"].contains(url.path) else { throw CloudBankError.invalidURL }
        var result = url
        result.scheme = "https"
        result.host = host.lowercased()
        if result.port == 443 { result.port = nil }
        result.path = ""
        return result.string!
    }

    private func fetch(_ path: String, query: [URLQueryItem] = [], maxBytes: Int = 32 * 1024 * 1024) async throws -> Data {
        let base = try Self.normalizedBaseURL(baseURL)
        let credential = token.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !credential.isEmpty else { throw CloudBankError.missingToken }
        guard credential.count <= 256, credential.utf8.allSatisfy({ (33...126).contains($0) }) else {
            throw CloudBankError.unauthorized
        }
        var components = URLComponents(string: base + "/api/v1/" + path)!
        components.queryItems = query.isEmpty ? nil : query
        var request = URLRequest(url: components.url!)
        request.setValue("Bearer " + credential, forHTTPHeaderField: "Authorization")
        let (bytes, response) = try await session.bytes(for: request)
        guard let http = response as? HTTPURLResponse else { throw CloudBankError.invalidResponse }
        switch http.statusCode {
        case 200: break
        case 401: throw CloudBankError.unauthorized
        case 403: throw CloudBankError.forbidden
        default: throw CloudBankError.http(http.statusCode)
        }
        guard response.expectedContentLength <= maxBytes else { throw CloudBankError.invalidResponse }
        var data = Data()
        for try await byte in bytes {
            if data.count >= maxBytes { throw CloudBankError.invalidResponse }
            data.append(byte)
        }
        try Task.checkCancellation()
        return data
    }

    func banks() async throws -> [CloudBankSummary] {
        struct Response: Decodable { let banks: [CloudBankSummary] }
        return try JSONDecoder().decode(Response.self, from: await fetch("banks")).banks
    }

    func image(_ digest: String) async throws -> Data {
        guard digest.count == 64, digest.allSatisfy({ $0.isHexDigit && !$0.isUppercase }) else { throw CloudBankError.invalidImage }
        let data = try await fetch("media/" + digest, maxBytes: 10 * 1024 * 1024)
        guard SHA256.hash(data: data).map({ String(format: "%02x", $0) }).joined() == digest else {
            throw CloudBankError.invalidImage
        }
        return data
    }

    func download(_ bank: CloudBankSummary) async throws -> [Subject] {
        struct Export: Decodable { let questions: [CloudQuestion] }
        let data = try await fetch("banks/\(bank.id.uuidString.lowercased())/export", query: [URLQueryItem(name: "format", value: "json")])
        let questions = try JSONDecoder().decode(Export.self, from: data).questions
        guard questions.count <= 10000, questions.count == bank.questionCount,
              Set(questions.map(\.id)).count == questions.count else { throw CloudBankError.invalidResponse }
        var images: [String: Data] = [:]
        var totalBytes = 0
        for digest in Set(questions.flatMap { ($0.media ?? []).map(\.id) }).sorted() {
            let data = try await image(digest)
            totalBytes += data.count
            guard totalBytes <= 64 * 1024 * 1024 else { throw CloudBankError.invalidImage }
            images[digest] = data
        }
        return try Self.subjects(questions: questions, summary: bank, baseURL: baseURL, images: images)
    }

    static func subjects(questions: [CloudQuestion], summary: CloudBankSummary, baseURL: String, images: [String: Data]) throws -> [Subject] {
        let origin = try normalizedBaseURL(baseURL)
        let source = origin + "/" + summary.id.uuidString.lowercased()
        var chapters: [String] = []
        for question in questions {
            let chapter = question.chapter.flatMap { $0.isEmpty ? nil : $0 } ?? summary.name
            if !chapters.contains(chapter) { chapters.append(chapter) }
        }
        chapters.sort { left, right in
            let pattern = "^第\\s*\\d+\\s*章"
            let leftNumbered = left.range(of: pattern, options: .regularExpression) != nil
            let rightNumbered = right.range(of: pattern, options: .regularExpression) != nil
            if leftNumbered != rightNumbered { return leftNumbered }
            return left.compare(right, options: .numeric) == .orderedAscending
        }
        return try chapters.map { chapter in
            let rows = questions.filter { ($0.chapter.flatMap { $0.isEmpty ? nil : $0 } ?? summary.name) == chapter }
            let types = ["single", "multi", "judge", "fill", "short"]
            let titles = ["单选题", "多选题", "判断题", "填空题", "简答题"]
            let sets = try zip(types, titles).compactMap { type, title -> QuestionSet? in
                let selected = rows.filter { $0.localType == type }
                guard !selected.isEmpty else { return nil }
                let converted = try selected.enumerated().map { try $0.element.localQuestion(number: $0.offset + 1, images: images) }
                return QuestionSet(id: type, title: title, count: converted.count, questions: converted)
            }
            let hash = SHA256.hash(data: Data((source + "\n" + chapter).utf8))
            let identifier = hash.prefix(16).map { String(format: "%02x", $0) }.joined()
            let formatted = "\(identifier.prefix(8))-\(identifier.dropFirst(8).prefix(4))-\(identifier.dropFirst(12).prefix(4))-\(identifier.dropFirst(16).prefix(4))-\(identifier.dropFirst(20))"
            return Subject(id: UUID(uuidString: formatted)!, name: chapter + " · 云端", description: summary.name,
                           sets: sets, cloudSource: source)
        }
    }

    func search(query: String, limit: Int = 10) async throws -> [Question] {
        let limit = min(200, max(1, limit))
        struct Page: Decodable { let questions: [CloudQuestion] }
        var found: [Question] = []
        var images: [String: Data] = [:]
        for bank in try await banks() {
            let data = try await fetch("banks/\(bank.id.uuidString.lowercased())/questions", query: [
                URLQueryItem(name: "q", value: query), URLQueryItem(name: "size", value: String(min(200, max(1, limit - found.count))))
            ])
            for row in try JSONDecoder().decode(Page.self, from: data).questions {
                for ref in row.media ?? [] where images[ref.id] == nil { images[ref.id] = try await image(ref.id) }
                found.append(try row.localQuestion(number: found.count + 1, images: images))
                if found.count >= limit { return found }
            }
        }
        return found
    }
}
