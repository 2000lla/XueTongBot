import Foundation
import CryptoKit
import ImageIO

struct SpreadsheetImage {
    let row: Int
    let col: Int
    let id: String
    let data: Data
}

/// Parses only workbook relationships, drawing anchors and WPS in-cell image references.
enum SpreadsheetImages {
    private final class Node {
        let name: String
        let attributes: [String: String]
        var text = ""
        var children: [Node] = []
        init(_ name: String, _ attributes: [String: String]) { self.name = name; self.attributes = attributes }
        func descendants(_ name: String) -> [Node] {
            children.flatMap { ($0.name == name ? [$0] : []) + $0.descendants(name) }
        }
        func first(_ name: String) -> Node? { descendants(name).first }
        func attribute(_ name: String) -> String? {
            attributes[name] ?? attributes.first { $0.key.components(separatedBy: ":").last == name }?.value
        }
    }

    private final class TreeParser: NSObject, XMLParserDelegate {
        var stack: [Node] = []
        var root: Node?
        var count = 0
        func parser(_ parser: XMLParser, didStartElement elementName: String, namespaceURI: String?, qualifiedName: String?, attributes: [String: String]) {
            count += 1
            guard count <= 20000, stack.count < 40 else { parser.abortParsing(); return }
            let node = Node(elementName.components(separatedBy: ":").last!, attributes)
            if let parent = stack.last { parent.children.append(node) } else { root = node }
            stack.append(node)
        }
        func parser(_ parser: XMLParser, foundCharacters string: String) { stack.last?.text += string }
        func parser(_ parser: XMLParser, foundCDATA data: Data) { stack.last?.text += String(data: data, encoding: .utf8) ?? "" }
        func parser(_ parser: XMLParser, didEndElement elementName: String, namespaceURI: String?, qualifiedName: String?) { _ = stack.popLast() }
    }

    private struct Relation { let type: String; let target: String }
    private struct Anchor { let row: Int; let col: Int; let offset: Int; let embed: String }

    private static func tree(_ data: Data?) throws -> Node? {
        guard let data else { return nil }
        guard data.count <= 4 * 1024 * 1024 else { throw ImportError.invalidFormat("Excel 配图索引过大") }
        let delegate = TreeParser(), parser = XMLParser(data: data)
        parser.shouldResolveExternalEntities = false
        parser.delegate = delegate
        guard parser.parse() else { throw ImportError.xmlParseError("Excel 配图索引损坏") }
        return delegate.root
    }

    private static func relations(_ data: Data?) throws -> [String: Relation] {
        guard let root = try tree(data) else { return [:] }
        var result: [String: Relation] = [:]
        for node in root.descendants("Relationship") where node.attributes["TargetMode"] != "External" {
            if let id = node.attributes["Id"], let target = node.attributes["Target"] {
                result[id] = Relation(type: node.attributes["Type"] ?? "", target: target)
            }
        }
        return result
    }

    private static func resolved(_ base: String, _ target: String) throws -> String {
        guard !target.contains(":"), !target.contains("\\") else { throw ImportError.invalidFormat("Excel 配图引用不正确") }
        var result = target.hasPrefix("/") ? [] : base.split(separator: "/").map(String.init)
        for part in target.split(separator: "/").map(String.init) {
            if part == "." { continue }
            if part == ".." { guard !result.isEmpty else { throw ImportError.invalidFormat("Excel 配图引用越界") }; result.removeLast() }
            else { result.append(part) }
        }
        return result.joined(separator: "/")
    }

    private static func directory(_ path: String) -> String { (path as NSString).deletingLastPathComponent }
    private static func relsPath(_ path: String) -> String { directory(path) + "/_rels/" + (path as NSString).lastPathComponent + ".rels" }

    static func extract(_ files: [String: Data]) throws -> [SpreadsheetImage] {
        var sheet = "xl/worksheets/sheet1.xml"
        if let root = try tree(files["xl/workbook.xml"]), let rid = root.first("sheet")?.attribute("id"),
           let rel = try relations(files["xl/_rels/workbook.xml.rels"])[rid] {
            sheet = try resolved("xl", rel.target)
        }
        var raw: [(Int, Int, Int, String)] = []
        if let drawing = try relations(files[relsPath(sheet)]).values.first(where: { $0.type.hasSuffix("/drawing") }) {
            let path = try resolved(directory(sheet), drawing.target)
            let root = try tree(files[path])
            let rels = try relations(files[relsPath(path)])
            var anchors: [Anchor] = []
            for node in (root?.descendants("oneCellAnchor") ?? []) + (root?.descendants("twoCellAnchor") ?? []) {
                guard let from = node.first("from"), let row = Int(from.first("row")?.text ?? ""),
                      let col = Int(from.first("col")?.text ?? ""), let embed = node.first("blip")?.attribute("embed") else { continue }
                anchors.append(Anchor(row: row, col: col, offset: Int(from.first("rowOff")?.text ?? "") ?? 0, embed: embed))
            }
            let dedicated = anchors.filter { $0.col >= 15 }
            for anchor in dedicated.isEmpty ? anchors.filter({ $0.row > 0 }) : dedicated {
                guard let rel = rels[anchor.embed] else { throw ImportError.invalidFormat("Excel 配图引用缺失") }
                raw.append((anchor.row, anchor.col, anchor.offset, try resolved(directory(path), rel.target)))
            }
        }
        if let cellImages = try tree(files["xl/cellimages.xml"]) {
            let rels = try relations(files["xl/_rels/cellimages.xml.rels"])
            var paths: [String: String] = [:]
            for item in cellImages.descendants("cellImage") {
                let pic = item.first("pic") ?? item
                guard let identifier = pic.first("cNvPr")?.attribute("name") ?? pic.first("cNvPr")?.attribute("descr"),
                      let embed = pic.first("blip")?.attribute("embed"), let rel = rels[embed] else { continue }
                paths[identifier] = try resolved("xl", rel.target)
            }
            if let xml = files[sheet] {
                let cells = CellImageParser(paths: paths), parser = XMLParser(data: xml)
                parser.shouldResolveExternalEntities = false; parser.delegate = cells
                guard parser.parse() else { throw ImportError.xmlParseError("Excel 单元格图片索引损坏") }
                raw.append(contentsOf: cells.images.map { ($0.0, $0.1, 0, $0.2) })
            }
        }
        raw.sort { $0.0 != $1.0 ? $0.0 < $1.0 : ($0.2 != $1.2 ? $0.2 < $1.2 : $0.1 < $1.1) }
        var seen = Set<String>(), bytes = 0, results: [SpreadsheetImage] = []
        var checked = Set<String>()
        var digests: [String: String] = [:]
        for (row, col, _, path) in raw {
            guard seen.insert("\(row):\(col):\(path)").inserted else { continue }
            guard row >= 0, row <= 10001, col >= 0, col < 64, let data = files[path], data.count <= 8 * 1024 * 1024 else {
                throw ImportError.invalidFormat("Excel 配图缺失或超过单图 8 MB 限制")
            }
            if checked.insert(path).inserted {
                bytes += data.count
                guard bytes <= 16 * 1024 * 1024, let source = CGImageSourceCreateWithData(data as CFData, nil),
                      let properties = CGImageSourceCopyPropertiesAtIndex(source, 0, nil) as? [CFString: Any],
                      let width = properties[kCGImagePropertyPixelWidth] as? Int,
                      let height = properties[kCGImagePropertyPixelHeight] as? Int,
                      width > 0, height > 0, width <= 20000000 / height else {
                    throw ImportError.invalidFormat("Excel 配图无法读取、像素过大或总量超过 16 MB")
                }
            }
            let id: String
            if let existing = digests[path] { id = existing }
            else {
                id = SHA256.hash(data: data).map { String(format: "%02x", $0) }.joined()
                digests[path] = id
            }
            results.append(SpreadsheetImage(row: row, col: col, id: id, data: data))
        }
        return results
    }

    private final class CellImageParser: NSObject, XMLParserDelegate {
        let paths: [String: String]
        var images: [(Int, Int, String)] = []
        var reference: String?, capture: String?, value = "", formula = ""
        init(paths: [String: String]) { self.paths = paths }
        func parser(_ parser: XMLParser, didStartElement name: String, namespaceURI: String?, qualifiedName: String?, attributes: [String: String]) {
            let name = name.components(separatedBy: ":").last!
            if name == "c" { reference = attributes["r"]; value = ""; formula = "" }
            if name == "v" || name == "f" { capture = name }
        }
        func parser(_ parser: XMLParser, foundCharacters text: String) {
            if capture == "v" { value += text }
            if capture == "f" { formula += text }
        }
        func parser(_ parser: XMLParser, foundCDATA data: Data) { self.parser(parser, foundCharacters: String(data: data, encoding: .utf8) ?? "") }
        func parser(_ parser: XMLParser, didEndElement name: String, namespaceURI: String?, qualifiedName: String?) {
            let name = name.components(separatedBy: ":").last!
            if name == "v" || name == "f" { capture = nil }
            guard name == "c", let reference else { return }
            let candidate = formula.uppercased().contains("DISPIMG") ? formula : value
            guard let match = candidate.range(of: #"(?i)DISPIMG\s*\(\s*"[^"]+""#, options: .regularExpression) else { return }
            let quoted = candidate[match].split(separator: "\"")
            guard quoted.count >= 2, let path = paths[String(quoted[1])] else { return }
            let letters = reference.prefix { $0.isASCII && $0.isLetter }
            guard !letters.isEmpty, letters.count <= 3, reference.count <= 10,
                  let row = Int(reference.dropFirst(letters.count)) else { return }
            let column = letters.uppercased().utf8.reduce(0) { $0 * 26 + Int($1) - 64 }
            images.append((row - 1, column - 1, path))
        }
    }
}
