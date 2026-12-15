import Foundation
import SwiftUI

// MARK: - Central App State (@Observable)

@Observable
class AppDataStore {
    var bank = QuestionBank(subjects: [])
    var config = WatchConfiguration()

    private let persistence: DataPersistenceService

    init(persistence: DataPersistenceService = .shared) {
        self.persistence = persistence
        load()
    }

    // MARK: - Persistence

    func load() {
        // Load subjects
        if let loaded: QuestionBank = persistence.loadQuestionBank() {
            bank = loaded
        } else {
            // First launch: import legacy Questions.json
            importLegacyIfNeeded()
        }

        // Load config
        if let loadedConfig: WatchConfiguration = persistence.loadConfiguration() {
            config = loadedConfig
        }
        config.migrateLegacyServer()
        persistence.saveConfiguration(config)
    }

    func save() {
        persistence.saveQuestionBank(bank)
        persistence.saveConfiguration(config)
    }

    private func importLegacyIfNeeded() {
        let legacy = QuestionBank.loadLegacy()
        if !legacy.subjects.isEmpty {
            bank = legacy
            save()
        }
    }

    // MARK: - Subject CRUD

    /// Adds a subject only if no subject with the same name already exists.
    /// Returns `true` if the subject was added, `false` if a duplicate name was detected.
    @discardableResult
    func addSubject(_ subject: Subject) -> Bool {
        let trimmedName = subject.name.trimmingCharacters(in: .whitespaces)
        let isDuplicate = bank.subjects.contains {
            $0.name.trimmingCharacters(in: .whitespaces).caseInsensitiveCompare(trimmedName) == .orderedSame
        }
        guard !isDuplicate else {
            LogService.shared.info("科目 \"\(trimmedName)\" 已存在，跳过创建")
            return false
        }
        bank.subjects.append(subject)
        save()
        return true
    }

    func updateSubject(_ subject: Subject) {
        if let index = bank.subjects.firstIndex(where: { $0.id == subject.id }) {
            var updated = subject
            updated.version += 1
            bank.subjects[index] = updated
            save()
        }
    }

    func deleteSubject(at offsets: IndexSet) {
        // Capture IDs BEFORE removal (indices shift after remove)
        let removedIDs = offsets.map { bank.subjects[$0].id }
        bank.subjects.remove(atOffsets: offsets)
        config.selectedSubjectIDs.removeAll { removedIDs.contains($0) }
        save()
    }

    func deleteSubject(id: UUID) {
        bank.subjects.removeAll { $0.id == id }
        config.selectedSubjectIDs.removeAll { $0 == id }
        save()
    }

    // MARK: - Question Management

    func addQuestion(_ question: Question, toSet setId: String, inSubject subjectId: UUID) {
        guard let subjectIndex = bank.subjects.firstIndex(where: { $0.id == subjectId }),
              let setIndex = bank.subjects[subjectIndex].sets.firstIndex(where: { $0.id == setId }) else {
            return
        }
        var subject = bank.subjects[subjectIndex]
        let set = subject.sets[setIndex]
        let newQuestions = set.questions + [question]
        subject.sets[setIndex] = QuestionSet(id: set.id, title: set.title, count: newQuestions.count, questions: newQuestions)
        subject.version += 1
        bank.subjects[subjectIndex] = subject
        save()
    }

    func deleteQuestion(at offsets: IndexSet, fromSet setId: String, inSubject subjectId: UUID) {
        guard let subjectIndex = bank.subjects.firstIndex(where: { $0.id == subjectId }),
              let setIndex = bank.subjects[subjectIndex].sets.firstIndex(where: { $0.id == setId }) else {
            return
        }
        var subject = bank.subjects[subjectIndex]
        let set = subject.sets[setIndex]
        var questions = set.questions
        questions.remove(atOffsets: offsets)
        subject.sets[setIndex] = QuestionSet(id: set.id, title: set.title, count: questions.count, questions: questions)
        subject.version += 1
        bank.subjects[subjectIndex] = subject
        save()
    }

    // MARK: - Selected subjects for watch sync

    func toggleSubjectSelection(_ id: UUID) {
        if let index = config.selectedSubjectIDs.firstIndex(of: id) {
            config.selectedSubjectIDs.remove(at: index)
        } else {
            config.selectedSubjectIDs.append(id)
        }
        save()
    }

    func updateSearchBaseURL(_ url: String) {
        config.searchBaseURL = url
        save()
    }

    /// QuestionBank filtered to only selected subjects (for sending to watch)
    func filteredBank() -> QuestionBank {
        let selected = bank.subjects.filter { config.selectedSubjectIDs.contains($0.id) }
        return QuestionBank(subjects: selected)
    }

    // MARK: - Batch Import

    /// Merge imported subjects into the bank. Auto-handles name conflicts by appending
    /// "(导入N)" suffix. Resets UUIDs and re-numbers question IDs to avoid collisions.
    @discardableResult
    func mergeImportedSubjects(_ subjects: [Subject]) throws -> Int {
        var updatedBank = bank
        var existingNames = Set(bank.subjects.map { $0.name })
        var addedCount = 0

        for var subject in subjects {
            // Handle name conflicts: append suffix
            var suffix = 1
            let originalName = subject.name
            while existingNames.contains(subject.name) {
                subject.name = "\(originalName) (导入\(suffix))"
                suffix += 1
            }

            // Reset identifiers
            subject.id = UUID()
            subject.version = 1
            subject.cloudSource = nil

            // Re-number questions within each set (1-based sequential)
            var newSets: [QuestionSet] = []
            for set in subject.sets {
                let renumbered = set.questions.enumerated().map { (index, q) in
                    Question(
                        id: index + 1,
                        type: q.type,
                        title: q.title,
                        options: q.options,
                        answer: q.answer,
                        images: q.images,
                        analysis: q.analysis,
                        answerStatus: q.answerStatus,
                        difficulty: q.difficulty
                    )
                }
                newSets.append(QuestionSet(
                    id: set.id,
                    title: set.title,
                    count: renumbered.count,
                    questions: renumbered
                ))
            }
            subject.sets = newSets

            updatedBank.subjects.append(subject)
            existingNames.insert(subject.name)
            addedCount += 1
        }

        if addedCount > 0 {
            try persistence.saveQuestionBankChecked(updatedBank)
            bank = updatedBank
            LogService.shared.success("成功导入 \(addedCount) 个科目（共 \(subjects.reduce(0) { $0 + $1.totalQuestionCount }) 题）")
        } else {
            LogService.shared.info("没有可导入的科目")
        }

        return addedCount
    }

    /// Only cloud-managed copies are replaced. Unrelated local imports are retained.
    func installCloudSubjects(_ subjects: [Subject], source: String) throws {
        let oldIDs = Set(bank.subjects.filter { $0.cloudSource == source }.map(\.id))
        var updated = bank
        updated.subjects.removeAll { $0.cloudSource == source }
        updated.subjects.append(contentsOf: subjects)
        let newIDs = Set(subjects.map(\.id))
        var updatedConfig = config
        updatedConfig.selectedSubjectIDs.removeAll { oldIDs.contains($0) && !newIDs.contains($0) }
        for subject in subjects where !updatedConfig.selectedSubjectIDs.contains(subject.id) {
            updatedConfig.selectedSubjectIDs.append(subject.id)
        }
        // Persist the complete bank atomically before exposing the new state to the UI.
        try persistence.saveQuestionBankChecked(updated)
        bank = updated
        config = updatedConfig
        persistence.saveConfiguration(config)
    }

    // MARK: - Reverse sync: merge from watch

    func mergeFromWatch(_ watchBank: QuestionBank) {
        let existingIDs = Set(bank.subjects.map { $0.id })
        var addedCount = 0

        for subject in watchBank.subjects {
            guard !existingIDs.contains(subject.id) else { continue }
            bank.subjects.append(subject)
            config.selectedSubjectIDs.append(subject.id)
            addedCount += 1
        }

        if addedCount > 0 {
            save()
            LogService.shared.success("从手表合并了 \(addedCount) 个新科目")
        } else {
            LogService.shared.info("手表端没有新科目（全部已存在）")
        }
    }
}
