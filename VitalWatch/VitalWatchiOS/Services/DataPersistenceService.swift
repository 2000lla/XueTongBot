import Foundation

// MARK: - Data Persistence Service (FileManager-based JSON I/O)

final class DataPersistenceService {
    static let shared = DataPersistenceService()

    private let documentsURL: URL

    private var questionBankURL: URL {
        documentsURL.appendingPathComponent("questionbank.json")
    }

    private var configURL: URL {
        documentsURL.appendingPathComponent("config.json")
    }

    init(documentsURL: URL? = nil) {
        self.documentsURL = documentsURL ?? FileManager.default.urls(for: .documentDirectory, in: .userDomainMask).first!
    }

    // MARK: - Question Bank

    func loadQuestionBank() -> QuestionBank? {
        PersistenceHelpers.readJSON(from: questionBankURL)
    }

    func saveQuestionBank(_ bank: QuestionBank) {
        try? PersistenceHelpers.writeJSON(bank, to: questionBankURL)
    }

    func saveQuestionBankChecked(_ bank: QuestionBank) throws {
        try PersistenceHelpers.writeJSON(bank, to: questionBankURL)
    }

    // MARK: - Configuration

    func loadConfiguration() -> WatchConfiguration? {
        PersistenceHelpers.readJSON(from: configURL)
    }

    func saveConfiguration(_ config: WatchConfiguration) {
        try? PersistenceHelpers.writeJSON(config, to: configURL)
    }
}
