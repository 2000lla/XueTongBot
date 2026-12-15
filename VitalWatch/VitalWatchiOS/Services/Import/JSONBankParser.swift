import Foundation

/// Imports the native format so diagrams and all chapter/type groups survive.
struct JSONBankParser: FileImporterProtocol {
    func parse(url: URL) throws -> ImportResult {
        if let size = try? url.resourceValues(forKeys: [.fileSizeKey]).fileSize,
           size > 50 * 1024 * 1024 {
            throw ImportError.invalidFormat("JSON 题库不能超过 50 MB")
        }
        let data: Data
        do {
            data = try Data(contentsOf: url)
        } catch {
            throw ImportError.fileReadError(error)
        }
        guard data.count <= 50 * 1024 * 1024 else {
            throw ImportError.invalidFormat("JSON 题库不能超过 50 MB")
        }
        let bank: QuestionBank
        do {
            bank = try JSONDecoder().decode(QuestionBank.self, from: data)
        } catch {
            throw ImportError.invalidFormat("不是有效的 VitalWatch JSON 题库：\(error.localizedDescription)")
        }
        guard bank.schemaVersion <= 2 else {
            throw ImportError.invalidFormat("题库版本过新，请先更新 VitalWatch")
        }
        guard !bank.subjects.isEmpty,
              bank.subjects.contains(where: { $0.totalQuestionCount > 0 }) else {
            throw ImportError.noContentFound
        }
        guard Set(bank.subjects.map(\.id)).count == bank.subjects.count else {
            throw ImportError.invalidFormat("科目标识重复")
        }
        for subject in bank.subjects {
            guard Set(subject.sets.map(\.id)).count == subject.sets.count else {
                throw ImportError.invalidFormat("\(subject.name) 的题型分组标识重复")
            }
            for set in subject.sets {
                guard set.count == set.questions.count,
                      Set(set.questions.map(\.id)).count == set.questions.count else {
                    throw ImportError.invalidFormat("\(subject.name) / \(set.title) 的题目数量或编号不一致")
                }
            }
        }
        return ImportResult(parsedSubjects: bank.subjects, warnings: [], fileName: url.lastPathComponent)
    }
}
