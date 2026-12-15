import Foundation
import CryptoKit

private enum CheckError: Error { case failed(String) }
private func check(_ value: @autoclosure () -> Bool, _ message: String) throws {
    if !value() { throw CheckError.failed(message) }
}

private final class MockProtocol: URLProtocol {
    static var handle: ((URLRequest) throws -> (Int, Data))!
    override class func canInit(with request: URLRequest) -> Bool { true }
    override class func canonicalRequest(for request: URLRequest) -> URLRequest { request }
    override func startLoading() {
        do {
            let (status, data) = try Self.handle(request)
            client?.urlProtocol(self, didReceive: HTTPURLResponse(url: request.url!, statusCode: status, httpVersion: nil, headerFields: ["Content-Type": "application/json"])!, cacheStoragePolicy: .notAllowed)
            client?.urlProtocol(self, didLoad: data)
            client?.urlProtocolDidFinishLoading(self)
        } catch { client?.urlProtocol(self, didFailWithError: error) }
    }
    override func stopLoading() {}
}

@main struct CloudBankChecks {
    static func main() async throws {
        let origin = try CloudBankService.normalizedBaseURL(" HTTPS://BANK.EXAMPLE.COM:443/api/v1/ ")
        try check(origin == CloudBankService.defaultBaseURL, "URL normalization")
        for input in ["http://bank.example.com", "https://user:pass@bank.example.com", "https://bank.example.com/admin/", "https://bank.example.com?token=x"] {
            do { _ = try CloudBankService.normalizedBaseURL(input); throw CheckError.failed("unsafe URL accepted") }
            catch is CloudBankError { }
        }
        let old = Data(#"{"sets":[{"id":"single","title":"单选题","count":1,"questions":[{"id":1,"type":"single","title":"旧题","options":[],"answer":"A"}]}]}"#.utf8)
        let migrated = try JSONDecoder().decode(QuestionBank.self, from: old)
        try check(migrated.subjects.count == 1 && migrated.subjects[0].sets[0].questions[0].images == nil, "legacy bank decoding")
        var configuration = WatchConfiguration(searchBaseURL: "http://192.0.2.1:3456")
        configuration.migrateLegacyServer()
        let configText = String(data: try JSONEncoder().encode(configuration), encoding: .utf8)!
        try check(configuration.searchBaseURL == origin && !configText.contains("cloudToken"), "configuration migration excludes credential")

        let summary = CloudBankSummary(id: UUID(uuidString: "11111111-2222-4333-8444-555555555555")!, name: "测试题库", description: "", questionCount: 1, updatedAt: "v1")
        let row = CloudQuestion(id: "q1", type: "multi_choice", stem: "案例 A&B + # 中文", options: ["甲", "乙"], answer: "", analysis: "解析内容", chapter: "第1章", category: "案例分析", answerStatus: "unpublished", media: nil)
        let subjects = try CloudBankService.subjects(questions: [row], summary: summary, baseURL: origin, images: [:])
        let repeated = try CloudBankService.subjects(questions: [row], summary: summary, baseURL: origin + "/api/v1/", images: [:])
        let question = subjects[0].sets[0].questions[0]
        try check(subjects[0].id == repeated[0].id && question.type == "multi", "stable cloud identity and type mapping")
        try check(question.answer.isEmpty && question.displayedAnswer == "答案未公布" && question.analysis == "解析内容", "unpublished answer and analysis")
        let roundtrip = try JSONDecoder().decode(QuestionBank.self, from: JSONEncoder().encode(QuestionBank(subjects: subjects)))
        try check(roundtrip.subjects[0].cloudSource == subjects[0].cloudSource, "cloud provenance survives offline transfer")
        let badMedia = CloudQuestion(id: "q1", type: "single_choice", stem: "x", options: ["a"], answer: "A", analysis: "", chapter: nil, category: nil, answerStatus: nil,
            media: [CloudMedia(id: String(repeating: "a", count: 64), target: "option", optionIndex: -100)])
        do { _ = try badMedia.localQuestion(number: 1, images: [String(repeating: "a", count: 64): Data([1])]); throw CheckError.failed("invalid media accepted") }
        catch is CloudBankError { }

        let sessionConfig = URLSessionConfiguration.ephemeral
        sessionConfig.protocolClasses = [MockProtocol.self]
        let session = URLSession(configuration: sessionConfig)
        defer { session.invalidateAndCancel() }
        var service = CloudBankService(baseURL: origin, token: "qb_test_only")
        service.session = session
        var invalidCredentialService = CloudBankService(baseURL: origin, token: "qb_test\u{0000}")
        invalidCredentialService.session = session
        do { _ = try await invalidCredentialService.banks(); throw CheckError.failed("control character credential accepted") }
        catch CloudBankError.unauthorized { }
        let query = "案例 A&B + # 中文"
        MockProtocol.handle = { request in
            try check(request.value(forHTTPHeaderField: "Authorization") == "Bearer qb_test_only", "Bearer authentication")
            if request.url!.path.hasSuffix("/banks") {
                return (200, try JSONEncoder().encode(["banks": [summary]]))
            }
            let actual = URLComponents(url: request.url!, resolvingAgainstBaseURL: false)!.queryItems!.first { $0.name == "q" }!.value
            try check(actual == query, "search query safely encoded")
            return (200, try JSONEncoder().encode(["questions": [row]]))
        }
        let found = try await service.search(query: query)
        try check(found.count == 1 && found[0].answer.isEmpty, "authenticated search result mapping")
        MockProtocol.handle = { _ in (401, Data()) }
        do { _ = try await service.banks(); throw CheckError.failed("401 accepted") }
        catch CloudBankError.unauthorized { }
        MockProtocol.handle = { _ in (500, Data()) }
        do { _ = try await service.banks(); throw CheckError.failed("500 accepted") }
        catch CloudBankError.http(500) { }
        print("PASS: URL safety, legacy migration, stable identity, answer/analysis, media bounds, credential-free JSON, authenticated search, query encoding, 401/500 errors")

        if let path = ProcessInfo.processInfo.environment["VITAL_CLOUD_TEST_TOKEN_FILE"] {
            let token = try String(contentsOfFile: path, encoding: .utf8).trimmingCharacters(in: .whitespacesAndNewlines)
            let live = CloudBankService(baseURL: CloudBankService.defaultBaseURL, token: token)
            guard let rawID = ProcessInfo.processInfo.environment["VITAL_CLOUD_TEST_BANK_ID"],
                  let testID = UUID(uuidString: rawID),
                  let bank = try await live.banks().first(where: { $0.id == testID }) else {
                throw CheckError.failed("Provide VITAL_CLOUD_TEST_BANK_ID for an accessible test bank")
            }
            let subjects = try await live.download(bank)
            let rows = subjects.flatMap(\.sets).flatMap(\.questions)
            let images = rows.flatMap { $0.images ?? [] }
            try check(rows.count == 436, "live 436 questions")
            try check(Set(images.map(\.id)).count == 7, "live 7 original images")
            try check(rows.filter { $0.answer.isEmpty }.count == 6, "live 6 unpublished answers")
            try check(subjects.count == 14, "12 chapters plus cases and exercises")
            try check(subjects.prefix(12).enumerated().allSatisfy { $0.element.name.hasPrefix("第\($0.offset + 1)章") }, "chapters 1 through 12 sort numerically")
            let found = try await live.search(query: "项目", limit: 5)
            try check(!found.isEmpty, "live search")
            for image in images {
                try check(SHA256.hash(data: image.data).map { String(format: "%02x", $0) }.joined() == image.id, "live image byte hash")
            }
            print("PASS: real HTTPS, 436 questions, 14 groups, 7 verified images, 6 unpublished answers, online search")
        }
    }
}
