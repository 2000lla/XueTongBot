import Foundation
import zlib

/// A bounded, in-memory ZIP reader. No archive path is ever written to disk.
struct SpreadsheetArchive {
    private(set) var files: [String: Data] = [:]
    static let maximumExpandedBytes = 64 * 1024 * 1024

    init(data: Data) throws {
        guard data.count >= 22 else { throw Self.invalid() }
        let start = max(0, data.count - 65557)
        guard let end = stride(from: data.count - 22, through: start, by: -1).first(where: {
            data.u32($0) == 0x06054b50 && $0 + 22 + data.u16($0 + 20) == data.count
        }) else { throw Self.invalid() }
        guard data.u16(end + 4) == 0, data.u16(end + 6) == 0,
              data.u16(end + 8) == data.u16(end + 10) else { throw Self.invalid() }
        let count = data.u16(end + 10), directorySize = data.u32(end + 12), directory = data.u32(end + 16)
        guard count <= 4096, directory + directorySize <= end else { throw Self.invalid() }
        var position = directory, expanded = 0
        for _ in 0..<count {
            guard position + 46 <= end, data.u32(position) == 0x02014b50 else { throw Self.invalid() }
            let flags = data.u16(position + 8), method = data.u16(position + 10)
            let crc = data.u32(position + 16), compressed = data.u32(position + 20), size = data.u32(position + 24)
            let nameSize = data.u16(position + 28), extraSize = data.u16(position + 30), commentSize = data.u16(position + 32)
            let local = data.u32(position + 42), next = position + 46 + nameSize + extraSize + commentSize
            guard flags & 1 == 0, [0, 8].contains(method), size <= 16 * 1024 * 1024,
                  next <= directory + directorySize, local + 30 <= directory,
                  data.u32(local) == 0x04034b50 else { throw Self.invalid() }
            let nameData = data.subdata(in: position + 46..<position + 46 + nameSize)
            guard data.u16(local + 6) & 1 == 0, data.u16(local + 8) == method,
                  [0, compressed].contains(data.u32(local + 18)), [0, size].contains(data.u32(local + 22)),
                  data.u16(local + 26) == nameSize, local + 30 + nameSize <= directory,
                  data.subdata(in: local + 30..<local + 30 + nameSize) == nameData else { throw Self.invalid() }
            guard let name = String(data: nameData, encoding: .utf8), !name.isEmpty,
                  !name.hasPrefix("/"), !name.contains("\\"), !name.contains("\0"),
                  !name.split(separator: "/").contains(".."), files[name] == nil else { throw Self.invalid() }
            expanded += size
            guard expanded <= Self.maximumExpandedBytes else { throw ImportError.invalidFormat("解压后的表格超过 64 MB，请拆分文件") }
            let body = local + 30 + data.u16(local + 26) + data.u16(local + 28)
            guard body <= directory, compressed <= directory - body else { throw Self.invalid() }
            let packed = data.subdata(in: body..<body + compressed)
            let content = method == 0 ? packed : try Self.inflate(packed, expected: size)
            guard content.count == size else { throw Self.invalid() }
            let actualCRC = content.withUnsafeBytes { bytes in
                zlib.crc32(0, bytes.bindMemory(to: Bytef.self).baseAddress, uInt(content.count))
            }
            guard actualCRC == uLong(crc) else { throw Self.invalid() }
            files[name] = content
            position = next
        }
        guard position == directory + directorySize else { throw Self.invalid() }
    }

    private static func inflate(_ data: Data, expected: Int) throws -> Data {
        var stream = z_stream()
        guard zlib.inflateInit2_(&stream, -MAX_WBITS, ZLIB_VERSION, Int32(MemoryLayout<z_stream>.size)) == Z_OK else { throw invalid() }
        defer { zlib.inflateEnd(&stream) }
        return try data.withUnsafeBytes { bytes in
            stream.next_in = UnsafeMutablePointer(mutating: bytes.bindMemory(to: Bytef.self).baseAddress)
            stream.avail_in = uInt(data.count)
            var result = Data(), buffer = [UInt8](repeating: 0, count: 65536)
            var status = Z_OK
            repeat {
                let produced = buffer.withUnsafeMutableBufferPointer { target -> Int in
                    stream.next_out = target.baseAddress
                    stream.avail_out = uInt(target.count)
                    status = zlib.inflate(&stream, Z_NO_FLUSH)
                    return target.count - Int(stream.avail_out)
                }
                guard result.count + produced <= expected else { throw invalid() }
                result.append(contentsOf: buffer.prefix(produced))
                if status != Z_OK && status != Z_STREAM_END { throw invalid() }
                if produced == 0 && status != Z_STREAM_END { throw invalid() }
            } while status != Z_STREAM_END
            guard stream.avail_in == 0 else { throw invalid() }
            return result
        }
    }

    private static func invalid() -> ImportError { .invalidFormat("Excel 文件损坏、加密或超过安全限制，请另存为普通 XLSX 后重试") }
}

private extension Data {
    func u16(_ at: Int) -> Int {
        guard at >= 0, at + 2 <= count else { return -1 }
        return Int(self[at]) | Int(self[at + 1]) << 8
    }
    func u32(_ at: Int) -> Int {
        guard at >= 0, at + 4 <= count else { return -1 }
        return Int(self[at]) | Int(self[at + 1]) << 8 | Int(self[at + 2]) << 16 | Int(self[at + 3]) << 24
    }
}
