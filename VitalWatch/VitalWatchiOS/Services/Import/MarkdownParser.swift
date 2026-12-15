import Foundation

// MARK: - Markdown Parser (supports two formats)

struct MarkdownParser: FileImporterProtocol {

    func parse(url: URL) throws -> ImportResult {
        let fileName = url.lastPathComponent

        let content: String
        do {
            content = try String(contentsOf: url, encoding: .utf8)
        } catch {
            // Try GBK/GB2312 for Chinese-encoded files
            let data = try Data(contentsOf: url)
            let encodings: [String.Encoding] = [.utf8, .ascii,
                String.Encoding(rawValue: 0x80000632),  // CFStringEncoding GB_18030_2000
                String.Encoding(rawValue: 0x80000631)]  // CFStringEncoding GBK
            var decoded: String?
            for enc in encodings {
                if let s = String(data: data, encoding: enc) {
                    decoded = s
                    break
                }
            }
            guard let s = decoded else {
                throw ImportError.fileReadError(error)
            }
            content = s
        }

        guard !content.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty else {
            throw ImportError.noContentFound
        }

        // Detect format
        let lines = content.components(separatedBy: .newlines)
        let format = detectFormat(lines: lines)

        // Detect knowledge-point mode (all sections are 简答 type)
        let isKnowledgePointDoc = detectKnowledgePointMode(lines: lines, format: format)

        let subjects: [Subject]
        switch format {
        case .formatA:
            subjects = parseFormatA(lines: lines, fileName: fileName,
                                    isKnowledgePointDoc: isKnowledgePointDoc)
        case .formatB:
            subjects = parseFormatB(lines: lines, fileName: fileName)
        }

        guard !subjects.isEmpty else {
            throw ImportError.noContentFound
        }

        var warnings: [String] = []
        let totalQuestions = subjects.reduce(0) { $0 + $1.totalQuestionCount }
        if totalQuestions == 0 {
            warnings.append("文件中未找到任何题目")
        }

        return ImportResult(
            parsedSubjects: subjects,
            warnings: warnings,
            fileName: fileName
        )
    }

    // MARK: - Format Detection

    private enum MarkdownFormat {
        case formatA  // 学习通格式: # Chapter, ## Type, **N.**, --- separators
        case formatB  // 复习题格式: # Chapter, **QN.**, no type sections
    }

    private func detectFormat(lines: [String]) -> MarkdownFormat {
        // Check first 100 lines for Format A indicator: ## with Chinese type labels
        let sample = lines.prefix(100)
        for line in sample {
            if line.hasPrefix("## ") && containsQuestionTypeLabel(line) {
                return .formatA
            }
        }
        // Default to Format B
        return .formatB
    }

    private func containsQuestionTypeLabel(_ line: String) -> Bool {
        let labels = ["单选题", "多选题", "判断题", "填空题", "简答题", "计算题",
                      "单选", "多选", "判断", "填空", "简答", "计算"]
        return labels.contains { line.contains($0) }
    }

    /// Returns true if every `## ` section maps to "short" (简答) type —
    /// indicating a knowledge-point document where chapters should be
    /// QuestionSets within a single Subject.
    private func detectKnowledgePointMode(lines: [String], format: MarkdownFormat) -> Bool {
        guard format == .formatA else { return false }

        var hasTypeSections = false
        for line in lines {
            guard line.hasPrefix("## ") else { continue }
            hasTypeSections = true
            // If any section has a non-简答 type label, it's NOT a pure knowledge-point doc
            let sectionText = String(line.dropFirst(3))
            if sectionText.contains("单选") || sectionText.contains("多选")
                || sectionText.contains("判断") || sectionText.contains("填空")
                || sectionText.contains("计算") {
                return false
            }
        }
        return hasTypeSections
    }

    // MARK: - Format A Parser (学习通答案格式)

    /// Format A structure:
    /// ```
    /// # Chapter Title
    /// ## 一. 题型（共N题，M分）
    /// **N.** *[type]* Question text
    /// > ✅ **答案：X**
    /// ---
    /// ```

    private func parseFormatA(lines: [String], fileName: String,
                             isKnowledgePointDoc: Bool) -> [Subject] {
        if isKnowledgePointDoc {
            return parseFormatAKnowledgePoint(lines: lines, fileName: fileName)
        } else {
            return parseFormatAStandard(lines: lines, fileName: fileName)
        }
    }

    // MARK: Format A — Knowledge-Point Mode (章节 → QuestionSet, 单 Subject)

    /// In knowledge-point mode, `# Chapter` lines create QuestionSets (not Subjects),
    /// and the entire document becomes a single Subject named after the file.
    private func parseFormatAKnowledgePoint(lines: [String], fileName: String) -> [Subject] {
        let subjectName = (fileName as NSString).deletingPathExtension
        var sets: [QuestionSet] = []
        var currentSetName = ""
        var currentSetType = "short"
        var currentQuestions: [Question] = []
        var questionId = 1
        var currentTitle = ""
        var inQuestion = false
        var setIndex = 0

        func finalizeQuestion() {
            guard inQuestion, !currentTitle.isEmpty else { return }
            let question = Question(
                id: questionId,
                type: currentSetType,
                title: currentTitle.trimmingCharacters(in: .whitespaces),
                options: [],
                answer: ""
            )
            currentQuestions.append(question)
            questionId += 1
            currentTitle = ""
            inQuestion = false
        }

        func finalizeSet() {
            guard !currentQuestions.isEmpty else { return }
            let setId = currentSetType + "_\(setIndex)"
            let set = QuestionSet(
                id: setId,
                title: currentSetName,
                count: currentQuestions.count,
                questions: currentQuestions
            )
            sets.append(set)
            setIndex += 1
            currentQuestions = []
            questionId = 1
        }

        for line in lines {
            // Chapter → new QuestionSet
            if line.hasPrefix("# ") && !line.hasPrefix("## ") {
                finalizeQuestion()
                finalizeSet()
                currentSetName = String(line.dropFirst(2)).trimmingCharacters(in: .whitespaces)
                continue
            }

            // Section header → update type (always "short" in knowledge-point mode)
            if line.hasPrefix("## ") {
                finalizeQuestion()
                // Don't finalize set here — chapters are the set boundaries
                let sectionText = String(line.dropFirst(3))
                if sectionText.contains("简答") { currentSetType = "short" }
                else if sectionText.contains("填空") { currentSetType = "fill" }
                continue
            }

            // Question: **N.** text
            if (try? NSRegularExpression(
                pattern: #"^\*\*(\d+)\.\*\*\s*(.+)"#)
                .firstMatch(in: line, range: NSRange(line.startIndex..., in: line))) != nil
            {
                finalizeQuestion()
                currentTitle = extractQuestionTextFromFormatA(line)
                inQuestion = true
                continue
            }
        }

        // Finalize
        finalizeQuestion()
        finalizeSet()

        guard !sets.isEmpty else { return [] }

        let subject = Subject(
            id: UUID(),
            name: subjectName,
            description: "从 Markdown 文件导入",
            sets: sets,
            version: 1
        )

        return [subject]
    }

    // MARK: Format A — Standard Mode (章节 → Subject, 题型段落 → QuestionSet)

    private func parseFormatAStandard(lines: [String], fileName: String) -> [Subject] {
        var subjects: [Subject] = []
        var currentSubject: (name: String, description: String)?
        var currentSets: [QuestionSet] = []
        var currentSetName = ""
        var currentSetType = "short"
        var currentQuestions: [Question] = []
        var questionId = 1
        var currentTitle = ""
        var currentOptions: [String] = []
        var currentAnswer = ""
        var inQuestion = false

        func finalizeQuestion() {
            guard inQuestion, !currentTitle.isEmpty else { return }
            let question = Question(
                id: questionId,
                type: currentSetType,
                title: currentTitle.trimmingCharacters(in: .whitespaces),
                options: currentOptions,
                answer: currentAnswer.trimmingCharacters(in: .whitespaces)
            )
            currentQuestions.append(question)
            questionId += 1
            currentTitle = ""
            currentOptions = []
            currentAnswer = ""
            inQuestion = false
        }

        func finalizeSet() {
            guard !currentQuestions.isEmpty else { return }
            let set = QuestionSet(
                id: currentSetType,
                title: currentSetName,
                count: currentQuestions.count,
                questions: currentQuestions
            )
            currentSets.append(set)
            currentQuestions = []
            questionId = 1
        }

        func finalizeSubject() {
            guard let subj = currentSubject, !currentSets.isEmpty else {
                currentSets = []
                currentQuestions = []
                return
            }
            let subject = Subject(
                id: UUID(),
                name: subj.name,
                description: subj.description,
                sets: currentSets,
                version: 1
            )
            subjects.append(subject)
            currentSets = []
            currentQuestions = []
        }

        for line in lines {
            // Subject header: # Chapter
            if line.hasPrefix("# ") && !line.hasPrefix("## ") {
                finalizeQuestion()
                finalizeSet()
                finalizeSubject()
                currentSubject = (name: String(line.dropFirst(2)).trimmingCharacters(in: .whitespaces),
                                  description: "从 Markdown 文件导入")
                continue
            }

            // Section header: ## Type
            if line.hasPrefix("## ") {
                finalizeQuestion()
                finalizeSet()
                let sectionText = String(line.dropFirst(3))
                currentSetName = sectionText.trimmingCharacters(in: .whitespaces)

                // Map Chinese type label to type code
                if sectionText.contains("单选") { currentSetType = "single" }
                else if sectionText.contains("多选") { currentSetType = "multi" }
                else if sectionText.contains("判断") { currentSetType = "judge" }
                else if sectionText.contains("填空") { currentSetType = "fill" }
                else if sectionText.contains("简答") { currentSetType = "short" }
                else if sectionText.contains("计算") { currentSetType = "calc" }
                continue
            }

            // Question start: **N.** *[type]* text
            if (try? NSRegularExpression(
                pattern: #"^\*\*(\d+)\.\*\*\s*(.+)"#)
                .firstMatch(in: line, range: NSRange(line.startIndex..., in: line))) != nil
            {
                finalizeQuestion()
                let fullLine = line

                // Extract type from *[type]* if present
                let typeFromBracket = extractTypeFromBracket(fullLine)
                if let t = typeFromBracket {
                    currentSetType = t
                }

                // Extract question text: everything after *[type]* marker
                let titleText = extractQuestionTextFromFormatA(fullLine)
                currentTitle = titleText
                currentOptions = []
                currentAnswer = ""
                inQuestion = true
                continue
            }

            // Answer: > ✅ **答案：X** or > ✅ **答案：** X
            if inQuestion && (line.contains("✅ **答案") || line.contains("✅**答案")) {
                currentAnswer = extractAnswerText(line)
                continue
            }

            // 保留选项字母，确保手表显示的选项能与 A/B/C/D 答案对应。
            if inQuestion, let option = try? NSRegularExpression(
                pattern: #"^\s*([A-Z])[.\s．、]\s*(.+)"#)
                .firstMatch(in: line, range: NSRange(line.startIndex..., in: line))
            {
                let nsLine = line as NSString
                let label = nsLine.substring(with: option.range(at: 1))
                let text = nsLine.substring(with: option.range(at: 2))
                currentOptions.append("\(label). \(text.trimmingCharacters(in: .whitespaces))")
                continue
            }

            // Separator: ---
            if line.trimmingCharacters(in: .whitespaces) == "---" {
                finalizeQuestion()
                continue
            }
        }

        // Finalize remaining
        finalizeQuestion()
        finalizeSet()
        finalizeSubject()

        return subjects
    }

    /// Extract type code from *[单选题]* style markers
    private func extractTypeFromBracket(_ text: String) -> String? {
        let pattern = #"\*\[(.+?)\]\*"#
        guard let match = try? NSRegularExpression(pattern: pattern)
            .firstMatch(in: text, range: NSRange(text.startIndex..., in: text)) else {
            return nil
        }
        let nsText = text as NSString
        let typeLabel = nsText.substring(with: match.range(at: 1))
        return mapChineseTypeToCode(typeLabel)
    }

    /// Extract question text after **N.** *[type]* marker
    private func extractQuestionTextFromFormatA(_ line: String) -> String {
        // Pattern: **N.** *[type]* The actual question text
        let pattern = #"^\*\*\d+\.\*\*\s*(?:\*\[.+?\]\*)?\s*(.*)"#
        guard let match = try? NSRegularExpression(pattern: pattern)
            .firstMatch(in: line, range: NSRange(line.startIndex..., in: line)) else {
            return line
        }
        let nsLine = line as NSString
        return nsLine.substring(with: match.range(at: 1)).trimmingCharacters(in: .whitespaces)
    }

    // MARK: - Format B Parser (复习题格式)

    /// Format B structure:
    /// ```
    /// # Title
    /// **Q1.** Question text
    /// A. Option
    /// B. Option
    /// C. Option
    /// D. Option
    /// > **答案：X** — explanation
    /// ```

    private func parseFormatB(lines: [String], fileName: String) -> [Subject] {
        var subjects: [Subject] = []
        var currentSubjectName = ""
        var currentQuestions: [Question] = []
        var currentTitle = ""
        var currentOptions: [String] = []
        var currentAnswer = ""
        var inQuestion = false
        var inOptions = false
        var questionId = 1

        // Detect question type from file name
        let detectedType = inferTypeFromFileName(fileName)

        func finalizeQuestion() {
            guard inQuestion, !currentTitle.isEmpty else { return }
            let question = Question(
                id: questionId,
                type: detectedType,
                title: currentTitle.trimmingCharacters(in: .whitespaces),
                options: currentOptions,
                answer: currentAnswer.trimmingCharacters(in: .whitespaces)
            )
            currentQuestions.append(question)
            questionId += 1
            currentTitle = ""
            currentOptions = []
            currentAnswer = ""
            inQuestion = false
            inOptions = false
        }

        func finalizeSubject() {
            guard !currentSubjectName.isEmpty, !currentQuestions.isEmpty else {
                currentQuestions = []
                return
            }
            let setName: String
            switch detectedType {
            case "single": setName = "单选题"
            case "multi": setName = "多选题"
            case "judge": setName = "判断题"
            case "fill": setName = "填空题"
            case "calc": setName = "计算题"
            default: setName = "简答题"
            }

            let set = QuestionSet(
                id: detectedType,
                title: setName,
                count: currentQuestions.count,
                questions: currentQuestions
            )
            let subject = Subject(
                id: UUID(),
                name: currentSubjectName,
                description: "从 Markdown 文件导入",
                sets: [set],
                version: 1
            )
            subjects.append(subject)
            currentQuestions = []
            questionId = 1
        }

        for line in lines {
            // Subject header: # Title
            if line.hasPrefix("# ") && !line.hasPrefix("## ") {
                finalizeQuestion()
                finalizeSubject()
                currentSubjectName = String(line.dropFirst(2)).trimmingCharacters(in: .whitespaces)
                continue
            }

            // Skip blockquote markers, empty lines
            let trimmed = line.trimmingCharacters(in: .whitespaces)
            if trimmed.isEmpty || trimmed == ">" { continue }

            // Question start: **QN.** text or **N.** text
            if let match = try? NSRegularExpression(
                pattern: #"^\*\*Q?(\d+)\.\*\*\s*(.+)"#)
                .firstMatch(in: line, range: NSRange(line.startIndex..., in: line))
            {
                finalizeQuestion()
                let nsLine = line as NSString
                currentTitle = nsLine.substring(with: match.range(at: 2))
                    .trimmingCharacters(in: .whitespaces)
                currentOptions = []
                currentAnswer = ""
                inQuestion = true
                inOptions = true
                continue
            }

            // Option: A. text / B. text / etc.
            if inOptions, let option = try? NSRegularExpression(
                pattern: #"^\s*([A-Z])[.\s．、]\s*(.+)"#)
                .firstMatch(in: line, range: NSRange(line.startIndex..., in: line))
            {
                let nsLine = line as NSString
                let label = nsLine.substring(with: option.range(at: 1))
                let text = nsLine.substring(with: option.range(at: 2))
                currentOptions.append("\(label). \(text.trimmingCharacters(in: .whitespaces))")
                continue
            }

            // Answer: > **答案：X** or > **答案：X（正确）** — explanation
            if inQuestion && (line.contains("**答案") || line.contains("**答案：")) {
                currentAnswer = extractAnswerText(line)
                inOptions = false
                continue
            }
        }

        // Finalize remaining
        finalizeQuestion()
        finalizeSubject()

        return subjects
    }

    /// Infer question type from file name or title
    private func inferTypeFromFileName(_ fileName: String) -> String {
        let lower = fileName.lowercased()
        if lower.contains("判断") || lower.contains("judge") { return "judge" }
        if lower.contains("填空") || lower.contains("fill") { return "fill" }
        if lower.contains("计算") || lower.contains("calc") { return "calc" }
        if lower.contains("简答") || lower.contains("short") { return "short" }
        if lower.contains("多选") || lower.contains("multi") { return "multi" }
        // Default to single choice (most common for review questions)
        return "single"
    }

    // MARK: - Shared Helpers

    /// Extract answer text from various answer line formats
    private func extractAnswerText(_ line: String) -> String {
        // Pattern: > ✅ **答案：X** or > **答案：X** or > ✅ **答案：** X
        let patterns = [
            #"答案[：:]\s*\**\s*(.+?)\**\s*$"#,
            #"答案[：:]\**\s*(.+?)\**\s*[—\-]"#,  // Before em-dash explanation
        ]

        for pattern in patterns {
            if let match = try? NSRegularExpression(pattern: pattern)
                .firstMatch(in: line, range: NSRange(line.startIndex..., in: line)) {
                let nsLine = line as NSString
                var answer = nsLine.substring(with: match.range(at: 1))
                    .trimmingCharacters(in: .whitespaces)
                // Remove trailing bold markers
                answer = answer.replacingOccurrences(of: "**", with: "")
                return answer
            }
        }

        return ""
    }

    /// Map Chinese type label to type code
    private func mapChineseTypeToCode(_ label: String) -> String {
        if label.contains("单选") { return "single" }
        if label.contains("多选") { return "multi" }
        if label.contains("判断") { return "judge" }
        if label.contains("填空") { return "fill" }
        if label.contains("简答") { return "short" }
        if label.contains("计算") { return "calc" }
        return "short"
    }
}
