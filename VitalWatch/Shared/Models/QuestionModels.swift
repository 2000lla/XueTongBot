import Foundation

// MARK: - Top-level container

struct QuestionBank: Codable {
    var schemaVersion: Int = 2
    var subjects: [Subject]

    // Legacy field for backward compatibility with old format
    private var sets: [QuestionSet]? = nil

    init(subjects: [Subject]) {
        self.subjects = subjects
        self.sets = nil
    }

    // MARK: Codable — handle both v1 (sets-only) and v2 (subjects) formats

    enum CodingKeys: String, CodingKey {
        case schemaVersion, subjects, sets
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        schemaVersion = try container.decodeIfPresent(Int.self, forKey: .schemaVersion) ?? 1
        subjects = try container.decodeIfPresent([Subject].self, forKey: .subjects) ?? []
        sets = try container.decodeIfPresent([QuestionSet].self, forKey: .sets)

        // Migrate legacy format: wrap old sets into a "计算机网络" Subject
        if subjects.isEmpty, let legacySets = sets, !legacySets.isEmpty {
            subjects = [
                Subject(
                    id: UUID(),
                    name: "计算机网络",
                    description: "计算机网络题库（旧版导入）",
                    sets: legacySets,
                    version: 1
                )
            ]
            schemaVersion = 2
            sets = nil
        }
    }

    func encode(to encoder: Encoder) throws {
        var container = encoder.container(keyedBy: CodingKeys.self)
        try container.encode(2, forKey: .schemaVersion)
        try container.encode(subjects, forKey: .subjects)
    }
}

// MARK: - Question Set

struct QuestionSet: Codable, Identifiable {
    let id: String
    let title: String
    let count: Int
    let questions: [Question]
}

// MARK: - Question

struct Question: Codable, Identifiable {
    let id: Int
    let type: String       // "single" | "judge" | "calc" | "short" | "fill"
    let title: String
    let options: [String]  // ["A. ...", "B. ...", ...], empty for non-single
    let answer: String     // answer text (all types)
    // Optional so existing text-only banks still decode without migration.
    let images: [QuestionImage]?
    let analysis: String?
    let answerStatus: String?
    let difficulty: String?
    var difficultyLabel: String? {
        guard let difficulty, !difficulty.isEmpty else { return nil }
        return ["easy": "简单", "medium": "中等", "hard": "困难"][difficulty] ?? difficulty
    }

    var displayedAnswer: String { answer.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty ? "答案未公布" : answer }

    init(id: Int, type: String, title: String, options: [String], answer: String, images: [QuestionImage]? = nil, analysis: String? = nil, answerStatus: String? = nil, difficulty: String? = nil) {
        self.id = id
        self.type = type
        self.title = title
        self.options = options
        self.answer = answer
        self.images = images
        self.analysis = analysis
        self.answerStatus = answerStatus
        self.difficulty = difficulty
    }
}

/// Original image bytes travel with the bank, including offline Watch transfers.
struct QuestionImage: Codable, Identifiable {
    let id: String
    let caption: String
    let data: Data
}

// MARK: - Bundle loading

extension QuestionBank {

    /// Load from a specific file URL
    static func load(from url: URL) -> QuestionBank {
        guard let data = try? Data(contentsOf: url),
              let bank = try? JSONDecoder().decode(QuestionBank.self, from: data) else {
            return QuestionBank(subjects: [])
        }
        return bank
    }

    /// Load legacy Questions.json from bundle (backward compatible)
    static func loadLegacy() -> QuestionBank {
        guard let url = Bundle.main.url(forResource: "Questions", withExtension: "json"),
              let data = try? Data(contentsOf: url) else {
            return QuestionBank(subjects: [])
        }
        // Try new format first, fall back to legacy
        if let bank = try? JSONDecoder().decode(QuestionBank.self, from: data) {
            return bank
        }
        return QuestionBank(subjects: [])
    }

    /// Save to file URL
    func save(to url: URL) throws {
        let encoder = JSONEncoder()
        encoder.outputFormatting = [.prettyPrinted, .sortedKeys]
        let data = try encoder.encode(self)
        try data.write(to: url, options: .atomic)
    }
}
