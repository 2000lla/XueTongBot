import Foundation
import CryptoKit

private enum Failure: Error { case check(String) }
private func check(_ condition: @autoclosure () -> Bool, _ message: String) throws {
    if !condition() { throw Failure.check(message) }
}

@main struct SpreadsheetImportChecks {
    @MainActor static func main() throws {
        let fixtures = URL(fileURLWithPath: CommandLine.arguments[1])
        let resources = URL(fileURLWithPath: CommandLine.arguments[2])
        let parser = SpreadsheetBankParser(resourceDirectory: resources)
        let expected = try JSONSerialization.jsonObject(with: Data(contentsOf: fixtures.appendingPathComponent("expected.json"))) as! [String: [[Any]]]
        for name in expected.keys.sorted() {
            try autoreleasepool {
                let result = try parser.parse(url: fixtures.appendingPathComponent(name))
                var actual: [[Any]] = []
                for subject in result.parsedSubjects {
                    for set in subject.sets {
                        for question in set.questions {
                            actual.append([subject.name, question.type, question.title, question.options, question.answer, question.analysis ?? "", question.difficulty ?? "",
                                           (question.images ?? []).map { [$0.id, $0.caption] }])
                            for image in question.images ?? [] {
                                try check(SHA256.hash(data: image.data).map { String(format: "%02x", $0) }.joined() == image.id, "image bytes corrupted")
                            }
                        }
                    }
                }
                func key(_ row: [Any]) throws -> String {
                    String(data: try JSONSerialization.data(withJSONObject: row, options: .sortedKeys), encoding: .utf8)!
                }
                let left = try actual.map(key).sorted(), right = try expected[name]!.map(key).sorted()
                try check(left == right, "per-question parity failed: \(name)")
                if name.hasPrefix("exameow-436") {
                    try check(result.totalQuestions == 436, "436 questions")
                    try check(actual.filter { ($0[4] as! String).isEmpty }.count == 6, "6 unpublished answers")
                    if name.hasSuffix(".xlsx") {
                        try check(Set(result.parsedSubjects.flatMap(\.sets).flatMap(\.questions).flatMap { ($0.images ?? []).map(\.id) }).count == 7, "7 pictures")
                    }
                }
                let roundtrip = try JSONDecoder().decode(QuestionBank.self, from: JSONEncoder().encode(QuestionBank(subjects: result.parsedSubjects)))
                try check(roundtrip.subjects.reduce(0) { $0 + $1.totalQuestionCount } == result.totalQuestions, "offline Watch JSON roundtrip")
                print("PASS: \(name), \(result.totalQuestions) questions; exact Exameow field and image parity; Watch JSON roundtrip")
            }
        }
        let bad = fixtures.appendingPathComponent("bad-quotes.csv")
        try "题干,答案\n\"未闭合,A".write(to: bad, atomically: true, encoding: .utf8)
        do { _ = try parser.parse(url: bad); throw Failure.check("unclosed CSV quote accepted") }
        catch is ImportError { }
        for name in ["bad-crc.xlsx", "traversal.xlsx", "bomb.xlsx", "encrypted.xlsx", "mismatch.xlsx"] {
            do { _ = try SpreadsheetArchive(data: Data(contentsOf: fixtures.appendingPathComponent(name))); throw Failure.check("invalid archive accepted: \(name)") }
            catch is ImportError { }
        }
        print("PASS: malformed CSV and unsafe archives rejected before import")

        let custom = fixtures.appendingPathComponent("custom.csv")
        try "编号,提示文本,参考内容,讲解\n1,自定义题干,参考答案,完整解析".write(to: custom, atomically: true, encoding: .utf8)
        let draft = try parser.analyze(url: custom).withHeader(true)
        var chosen = draft.analysis.mapping
        chosen.stem = 1; chosen.type = nil; chosen.options = []; chosen.combinedOptions = nil
        chosen.answer = 2; chosen.analysis = 3; chosen.subject = nil; chosen.chapter = nil; chosen.difficulty = nil
        let manuallyMapped = try draft.importResult(mapping: chosen)
        let manualQuestion = manuallyMapped.parsedSubjects[0].sets[0].questions[0]
        try check(manuallyMapped.totalQuestions == 1 && manualQuestion.title == "自定义题干" && manualQuestion.answer == "参考答案" && manualQuestion.analysis == "完整解析", "manual mapping and first-row header override")
        let combined = fixtures.appendingPathComponent("combined.csv")
        try "题干,题型,选项,答案,解析\n合并选项,多选题,A. 甲；B. 乙；C. 丙,AC,解释".write(to: combined, atomically: true, encoding: .utf8)
        let combinedQuestion = try parser.parse(url: combined).parsedSubjects[0].sets[0].questions[0]
        try check(combinedQuestion.options == ["A. 甲", "B. 乙", "C. 丙"] && combinedQuestion.answer == "AC", "combined options retain labels and answer")
        print("PASS: manual column mapping, first-row header override, combined options and null optional columns")
        let sparse = fixtures.appendingPathComponent("manual-sparse.csv")
        try "题干,列甲,列乙,答案\n占位映射,甲,乙,AH".write(to: sparse, atomically: true, encoding: .utf8)
        let sparseDraft = try parser.analyze(url: sparse)
        var sparseMapping = sparseDraft.analysis.mapping
        sparseMapping.stem = 0; sparseMapping.type = nil; sparseMapping.answer = 3; sparseMapping.analysis = nil
        sparseMapping.options = [1, -1, -1, -1, -1, -1, -1, 2]; sparseMapping.combinedOptions = nil
        let sparseQuestion = try sparseDraft.importResult(mapping: sparseMapping).parsedSubjects[0].sets[0].questions[0]
        try check(sparseQuestion.options.count == 8 && sparseQuestion.options[7] == "H. 乙" && sparseQuestion.answer == "AH", "manual option slots preserve H")
        print("PASS: manually selected A/H columns preserve missing middle letter slots")

        let temporary = FileManager.default.temporaryDirectory.appendingPathComponent(UUID().uuidString)
        try FileManager.default.createDirectory(at: temporary, withIntermediateDirectories: true)
        defer { try? FileManager.default.removeItem(at: temporary) }
        let store = AppDataStore(persistence: DataPersistenceService(documentsURL: temporary))
        let imported = try parser.parse(url: fixtures.appendingPathComponent("edge.csv"))
        try store.mergeImportedSubjects(imported.parsedSubjects)
        let original = try Data(contentsOf: temporary.appendingPathComponent("questionbank.json"))
        let count = store.bank.subjects.count
        try FileManager.default.removeItem(at: temporary.appendingPathComponent("questionbank.json"))
        try FileManager.default.createDirectory(at: temporary.appendingPathComponent("questionbank.json"), withIntermediateDirectories: false)
        do { try store.mergeImportedSubjects(imported.parsedSubjects); throw Failure.check("storage failure accepted") }
        catch is Failure { throw Failure.check("storage failure accepted") }
        catch { }
        try check(store.bank.subjects.count == count, "storage failure changed current bank")
        try FileManager.default.removeItem(at: temporary.appendingPathComponent("questionbank.json"))
        try original.write(to: temporary.appendingPathComponent("questionbank.json"))
        try store.mergeImportedSubjects(imported.parsedSubjects)
        try check(store.bank.subjects.count == count * 2, "duplicate name import lost subjects")
        try check(Set(store.bank.subjects.map(\.id)).count == count * 2, "duplicate identifiers")
        print("PASS: checked atomic import, failure preserves current bank, duplicate imports have independent identifiers")
    }
}
