import Foundation
import zlib

// MARK: - .docx Parser (knowledge point documents)

struct DocxParser: FileImporterProtocol {

    func parse(url: URL) throws -> ImportResult {
        let fileName = url.lastPathComponent

        // Reject legacy .doc format
        let ext = url.pathExtension.lowercased()
        if ext == "doc" {
            throw ImportError.unsupportedFormat(
                "暂不支持旧版 .doc 格式。请用 Word 将文件另存为 .docx 格式后重试。"
            )
        }

        // Read file data
        let data: Data
        do {
            data = try Data(contentsOf: url)
        } catch {
            throw ImportError.fileReadError(error)
        }

        guard !data.isEmpty else {
            throw ImportError.noContentFound
        }

        // Extract word/document.xml from .docx (ZIP) using minimal ZIP reader
        guard let xmlData = ZipReader.extractFile(named: "word/document.xml", from: data) else {
            throw ImportError.zipReadError("未找到 word/document.xml 或解压失败")
        }

        // Parse XML
        let parser = DocxXMLParser()
        parser.parse(data: xmlData)

        let paragraphs = parser.paragraphs
        guard !paragraphs.isEmpty else {
            throw ImportError.noContentFound
        }

        // Build subjects from classified paragraphs
        let subjects = buildSubjects(from: paragraphs, fileName: fileName)
        guard !subjects.isEmpty else {
            throw ImportError.noContentFound
        }

        let warnings: [String] = subjects.isEmpty
            ? ["文件中未找到任何章节或知识点"]
            : []

        return ImportResult(
            parsedSubjects: subjects,
            warnings: warnings,
            fileName: fileName
        )
    }

    // MARK: - Subject Building

    /// Builds ONE Subject from the document. The first bold paragraph becomes the
    /// Subject name; subsequent bold paragraphs become chapter QuestionSets.
    /// All knowledge points are type "short" with empty answers.
    private func buildSubjects(from paragraphs: [DocxParagraph], fileName: String) -> [Subject] {
        var documentTitle: String?
        var chapterSets: [QuestionSet] = []
        var currentChapterName: String?
        var currentQuestions: [Question] = []
        var questionId = 1
        var isFirstParagraph = true

        for para in paragraphs {
            let text = para.text

            // Capture document title (first bold paragraph)
            if isFirstParagraph && para.isBold {
                documentTitle = cleanChapterName(text)
                isFirstParagraph = false
                continue
            }
            isFirstParagraph = false

            // Chapter header: bold + text doesn't start with digit+punctuation
            if para.isBold && !startsWithNumber(text) {
                // Finalize previous chapter as a QuestionSet
                finalizeChapter(&chapterSets, name: currentChapterName,
                                questions: &currentQuestions, &questionId)

                // Start new chapter
                currentChapterName = cleanChapterName(text)
                continue
            }

            // Classify content paragraphs
            if startsWithNumber(text) {
                // Numbered knowledge point (e.g., "1.xxx", "10.xxx")
                let title = cleanKnowledgePoint(text)
                guard !title.isEmpty else { continue }
                let question = Question(
                    id: questionId,
                    type: "short",
                    title: title,
                    options: [],
                    answer: ""
                )
                currentQuestions.append(question)
                questionId += 1
            } else if startsWithParenthesizedNumber(text) {
                // Sub-item like （1）xxx — append to previous question
                if let lastIdx = currentQuestions.indices.last {
                    let prev = currentQuestions[lastIdx]
                    let appended = Question(
                        id: prev.id,
                        type: prev.type,
                        title: prev.title + "\n" + text,
                        options: prev.options,
                        answer: prev.answer
                    )
                    currentQuestions[lastIdx] = appended
                }
            } else if !text.isEmpty && currentChapterName != nil {
                // Continuation paragraph (e.g., multi-paragraph knowledge point)
                if let lastIdx = currentQuestions.indices.last {
                    let prev = currentQuestions[lastIdx]
                    let appended = Question(
                        id: prev.id,
                        type: prev.type,
                        title: prev.title + "\n" + text,
                        options: prev.options,
                        answer: prev.answer
                    )
                    currentQuestions[lastIdx] = appended
                }
            }
        }

        // Finalize last chapter
        finalizeChapter(&chapterSets, name: currentChapterName,
                        questions: &currentQuestions, &questionId)

        // Build single Subject
        guard !chapterSets.isEmpty else { return [] }

        let subjectName = documentTitle
            ?? (fileName as NSString).deletingPathExtension

        let subject = Subject(
            id: UUID(),
            name: subjectName,
            description: "从 .docx 文件导入",
            sets: chapterSets,
            version: 1
        )

        return [subject]
    }

    /// Finalize the current chapter's questions into a QuestionSet.
    private func finalizeChapter(_ sets: inout [QuestionSet], name: String?,
                                  questions: inout [Question], _ questionId: inout Int) {
        guard let chapterName = name, !questions.isEmpty else {
            questions = []
            questionId = 1
            return
        }
        let setId = "short_\(sets.count)"
        sets.append(QuestionSet(
            id: setId,
            title: chapterName,
            count: questions.count,
            questions: questions
        ))
        questions = []
        questionId = 1
    }

    // MARK: - Text Classification Helpers

    private func startsWithNumber(_ text: String) -> Bool {
        let pattern = #"^\d+[\.\s、．]\s"#
        return text.range(of: pattern, options: .regularExpression) != nil
    }

    private func startsWithParenthesizedNumber(_ text: String) -> Bool {
        let pattern = #"^[（(]\d+[）)]"#
        return text.range(of: pattern, options: .regularExpression) != nil
    }

    private func cleanChapterName(_ text: String) -> String {
        var cleaned = text
        if let regex = try? NSRegularExpression(pattern: #"([\p{Han}])\s+([\p{Han}])"#) {
            cleaned = regex.stringByReplacingMatches(
                in: cleaned,
                range: NSRange(cleaned.startIndex..., in: cleaned),
                withTemplate: "$1$2"
            )
        }
        return cleaned.trimmingCharacters(in: .whitespaces)
    }

    private func cleanKnowledgePoint(_ text: String) -> String {
        return text.trimmingCharacters(in: .whitespaces)
    }
}

// MARK: - Docx XML Paragraph Representation

struct DocxParagraph {
    let text: String
    let isBold: Bool
}

// MARK: - Minimal ZIP Reader (zero external dependencies)

private enum ZipReader {

    /// Extracts a single file from a ZIP archive data (supports stored and deflate methods).
    /// Returns the uncompressed file data, or nil if not found / unsupported.
    static func extractFile(named targetName: String, from data: Data) -> Data? {
        // 1. Find End of Central Directory Record (EOCD) signature 0x06054b50
        guard let eocdOffset = findSignature([0x50, 0x4b, 0x05, 0x06], in: data) else {
            return nil
        }

        let eocd = data[eocdOffset...]
        guard eocd.count >= 22 else { return nil }

        let centralDirOffset = eocd.readUInt32LE(at: 16)
        let _              = eocd.readUInt16LE(at: 10)  // entry count
        let centralDirSize   = eocd.readUInt32LE(at: 12)

        // 2. Search central directory for the target file
        var offset = Int(centralDirOffset)
        let centralDirEnd = offset + Int(centralDirSize)

        while offset + 46 <= centralDirEnd && offset + 46 <= data.count {
            let signature = data.readUInt32LE(at: offset)
            if signature != 0x02014b50 { break }

            let nameLength = data.readUInt16LE(at: offset + 28)
            let _          = data.readUInt16LE(at: offset + 30)  // extra field length
            let _          = data.readUInt16LE(at: offset + 32)  // comment length
            let localHeaderOffset = data.readUInt32LE(at: offset + 42)

            let nameStart = offset + 46
            guard nameStart + Int(nameLength) <= data.count else { break }

            let fileName = String(data: data.subdata(in: nameStart..<nameStart + Int(nameLength)),
                                  encoding: .utf8) ?? ""

            if fileName == targetName {
                // Found it! Extract from local file header
                return extractLocalFile(at: Int(localHeaderOffset), from: data)
            }

            // Move to next central directory entry
            offset = nameStart + Int(nameLength)
            let extraLen = data.readUInt16LE(at: offset + 30 - Int(nameLength) - 16)
            let commentLen = data.readUInt16LE(at: offset + 32 - Int(nameLength) - 16)
            offset += Int(extraLen) + Int(commentLen)
        }

        return nil
    }

    private static func extractLocalFile(at offset: Int, from data: Data) -> Data? {
        guard offset + 30 <= data.count else { return nil }

        let signature = data.readUInt32LE(at: offset)
        guard signature == 0x04034b50 else { return nil }

        let nameLength = data.readUInt16LE(at: offset + 26)
        let extraLength = data.readUInt16LE(at: offset + 28)

        let headerSize = 30 + Int(nameLength) + Int(extraLength)
        guard offset + headerSize <= data.count else { return nil }

        // Check if we can get size info from a data descriptor (bit 3)
        let flags = data.readUInt16LE(at: offset + 6)
        let compressionMethod = data.readUInt16LE(at: offset + 8)

        var compressedSize: Int
        var uncompressedSize: Int

        if flags & 0x08 != 0 {
            // Data descriptor after compressed data — scan for signature
            let dataStart = offset + headerSize
            let dataEnd = findSignature([0x50, 0x4b, 0x07, 0x08], in: data, from: dataStart)
                ?? findSignature([0x50, 0x4b, 0x01, 0x02], in: data, from: dataStart)
                ?? (dataStart + data[dataStart...].prefix(4096).count)

            compressedSize = dataEnd - dataStart
            uncompressedSize = 0  // unknown, will try to estimate
        } else {
            compressedSize = Int(data.readUInt32LE(at: offset + 18))
            uncompressedSize = Int(data.readUInt32LE(at: offset + 22))
        }

        let dataStart = offset + headerSize
        guard dataStart + compressedSize <= data.count else { return nil }
        let compressedData = data.subdata(in: dataStart..<dataStart + compressedSize)

        // Decompress if needed
        switch compressionMethod {
        case 0:
            // Stored (uncompressed)
            return compressedData
        case 8:
            // Deflated
            return inflate(data: compressedData, expectedSize: uncompressedSize)
        default:
            return nil
        }
    }

    // MARK: - Deflate Decompression (using zlib with raw deflate mode)

    private static func inflate(data: Data, expectedSize: Int) -> Data? {
        let bufferSize = max(expectedSize, data.count * 4, 65_536)
        var result = Data()
        var strm = z_stream()

        // Use raw deflate (windowBits = -MAX_WBITS)
        let initResult = zlib.inflateInit2_(&strm, -MAX_WBITS, ZLIB_VERSION, Int32(MemoryLayout<z_stream>.size))
        guard initResult == Z_OK else { return nil }
        defer { zlib.inflateEnd(&strm) }

        var resultIsValid = false

        data.withUnsafeBytes { (raw: UnsafeRawBufferPointer) in
            guard let inPtr = raw.bindMemory(to: Bytef.self).baseAddress else { return }
            strm.next_in = UnsafeMutablePointer(mutating: inPtr)
            strm.avail_in = uInt(data.count)

            var outBuffer = [UInt8](repeating: 0, count: bufferSize)
            var status: Int32 = 0

            outBuffer.withUnsafeMutableBufferPointer { buf in
                repeat {
                    strm.next_out = buf.baseAddress
                    strm.avail_out = uInt(bufferSize)

                    status = zlib.inflate(&strm, Z_FINISH)
                    let have = bufferSize - Int(strm.avail_out)
                    if have > 0 {
                        result.append(contentsOf: buf.prefix(have))
                    }
                } while status == Z_OK
            }

            resultIsValid = (status == Z_STREAM_END)
        }

        return resultIsValid && !result.isEmpty ? result : nil
    }

    private static func inflateZlib(data: Data) -> Data? {
        // Skip 2-byte zlib header if present
        let rawData = data.count > 2 ? data.subdata(in: 2..<data.count) : data
        return inflate(data: rawData, expectedSize: data.count * 4)
    }

    // MARK: - Helpers

    private static func findSignature(_ signature: [UInt8], in data: Data,
                                       from startOffset: Int = 0) -> Int? {
        guard signature.count == 4, startOffset + 4 <= data.count else { return nil }

        // Search backwards from the end for EOCD (for central directory search)
        let searchRange: Range<Int>
        if startOffset == 0 {
            // Search from end for EOCD
            let searchStart = max(0, data.count - 65557)  // max comment size + EOCD
            searchRange = searchStart..<data.count
        } else {
            searchRange = startOffset..<min(startOffset + 4096, data.count)
        }

        for i in searchRange where i + 4 <= data.count {
            if data[i] == signature[0],
               data[i + 1] == signature[1],
               data[i + 2] == signature[2],
               data[i + 3] == signature[3] {
                return i
            }
        }
        return nil
    }
}

// MARK: - Data Extensions for Binary Reading

private extension Data {
    func readUInt16LE(at offset: Int) -> UInt16 {
        guard offset + 2 <= count else { return 0 }
        return self[offset..<offset+2].withUnsafeBytes { $0.load(as: UInt16.self).littleEndian }
    }

    func readUInt32LE(at offset: Int) -> UInt32 {
        guard offset + 4 <= count else { return 0 }
        return self[offset..<offset+4].withUnsafeBytes { $0.load(as: UInt32.self).littleEndian }
    }
}

// MARK: - Streaming XML Parser for .docx

private class DocxXMLParser: NSObject, XMLParserDelegate {

    private(set) var paragraphs: [DocxParagraph] = []

    private var currentParagraphTexts: [String] = []
    private var currentParagraphIsBold = false
    private var isInParagraph = false
    private var isInRun = false
    private var isInRunProperties = false
    private var elementPath: [String] = []

    func parse(data: Data) {
        let parser = XMLParser(data: data)
        parser.delegate = self
        parser.parse()
    }

    // MARK: - XMLParserDelegate

    func parser(_ parser: XMLParser, didStartElement elementName: String,
                namespaceURI: String?, qualifiedName: String?,
                attributes: [String: String] = [:]) {

        elementPath.append(elementName)

        if elementName == "p" {
            isInParagraph = true
            currentParagraphTexts = []
            currentParagraphIsBold = false
        } else if elementName == "r" && isInParagraph {
            isInRun = true
        } else if elementName == "rPr" && isInRun {
            isInRunProperties = true
        } else if elementName == "b" && isInRunProperties {
            currentParagraphIsBold = true
        }
    }

    func parser(_ parser: XMLParser, didEndElement elementName: String,
                namespaceURI: String?, qualifiedName: String?) {

        if elementName == "p" {
            let text = currentParagraphTexts.joined().trimmingCharacters(in: .whitespaces)
            if !text.isEmpty {
                paragraphs.append(DocxParagraph(
                    text: text,
                    isBold: currentParagraphIsBold
                ))
            }
            isInParagraph = false
            currentParagraphTexts = []
        } else if elementName == "r" {
            isInRun = false
        } else if elementName == "rPr" {
            isInRunProperties = false
        }

        elementPath.removeLast()
    }

    func parser(_ parser: XMLParser, foundCharacters string: String) {
        guard isInParagraph && isInRun else { return }
        if elementPath.last == "t" {
            currentParagraphTexts.append(string)
        }
    }

    func parser(_ parser: XMLParser, parseErrorOccurred parseError: Error) {
        // Best-effort: silently continue on XML parse errors
    }
}
