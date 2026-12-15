import Foundation

// MARK: - Subject (科目)

struct Subject: Codable, Identifiable, Equatable, Hashable {
    var id: UUID
    var name: String
    var description: String
    var sets: [QuestionSet]
    var version: Int
    var cloudSource: String?

    init(id: UUID = UUID(), name: String, description: String = "", sets: [QuestionSet] = [], version: Int = 1, cloudSource: String? = nil) {
        self.id = id
        self.name = name
        self.description = description
        self.sets = sets
        self.version = version
        self.cloudSource = cloudSource
    }

    /// Total question count across all sets
    var totalQuestionCount: Int {
        sets.reduce(0) { $0 + $1.count }
    }

    /// Summary string like "75单选 + 45判断 + ..." (compact for watch)
    var questionCountSummary: String {
        sets.map { "\($0.count)\($0.title)" }.joined(separator: " + ")
    }

    // MARK: - Equatable & Hashable (manual since QuestionSet isn't Hashable)

    static func == (lhs: Subject, rhs: Subject) -> Bool {
        lhs.id == rhs.id
    }

    func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
}
