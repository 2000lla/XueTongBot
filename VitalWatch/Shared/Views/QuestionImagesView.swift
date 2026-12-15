import SwiftUI
import ImageIO
#if os(watchOS)
import WatchKit
#else
import UIKit
#endif

/// Show the original diagram instead of dropping image-only question data.
struct QuestionImagesView: View {
    let images: [QuestionImage]
    @State private var selectedImage: QuestionImage?

    var body: some View {
        ForEach(Array(images.enumerated()), id: \.offset) { _, attachment in
            if let image = questionImage(data: attachment.data, detail: false) {
                Button {
                    selectedImage = attachment
                } label: {
                    VStack(alignment: .leading, spacing: 4) {
                        Image(uiImage: image)
                            .resizable()
                            .scaledToFit()
                            .background(Color.white)
                            .clipShape(RoundedRectangle(cornerRadius: 6))
                        Label(attachment.caption.isEmpty ? "查看配图" : attachment.caption + " · 查看", systemImage: "arrow.up.left.and.arrow.down.right")
                            .font(.caption)
                    }
                    .frame(maxWidth: .infinity, minHeight: 44)
                    .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityLabel("查看配图：\(attachment.caption)")
                .accessibilityHint("打开后可放大并滚动查看")
            } else {
                Label("配图无法读取", systemImage: "exclamationmark.triangle")
                    .font(.caption)
                    .foregroundStyle(.secondary)
            }
        }
        .sheet(item: $selectedImage) { attachment in
            QuestionImageDetailView(attachment: attachment)
        }
    }
}

private struct QuestionImageDetailView: View {
    let attachment: QuestionImage
    @Environment(\.dismiss) private var dismiss
    @State private var zoom: CGFloat = 1

    var body: some View {
        NavigationStack {
            VStack(spacing: 8) {
                if let image = questionImage(data: attachment.data, detail: true) {
                    // Two-axis scrolling keeps the full diagram reachable at every zoom.
                    GeometryReader { geometry in
                        ScrollView([.horizontal, .vertical]) {
                            Image(uiImage: image)
                                .resizable()
                                .scaledToFit()
                                .frame(width: max(1, geometry.size.width) * zoom)
                                .background(Color.white)
                                .accessibilityLabel(attachment.caption)
                        }
                    }
                    HStack(spacing: 8) {
                        Button {
                            zoom = max(1, zoom - 1)
                        } label: {
                            Image(systemName: "minus.magnifyingglass")
                                .frame(minWidth: 44, minHeight: 44)
                        }
                        .disabled(zoom <= 1)
                        .accessibilityLabel("缩小配图")

                        Text("\(Int(zoom))×")
                            .font(.caption)
                            .monospacedDigit()
                            .accessibilityLabel("放大倍数 \(Int(zoom))")

                        Button {
                            zoom = min(4, zoom + 1)
                        } label: {
                            Image(systemName: "plus.magnifyingglass")
                                .frame(minWidth: 44, minHeight: 44)
                        }
                        .disabled(zoom >= 4)
                        .accessibilityLabel("放大配图")
                    }
                    .buttonStyle(.bordered)
                } else {
                    Text("配图无法读取")
                }
            }
            .padding(8)
            .navigationTitle("题目配图")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("关闭") { dismiss() }
                }
            }
        }
    }
}

/// Keep original bytes in the bank; bound display decoding for Watch memory limits.
private func questionImage(data: Data, detail: Bool) -> UIImage? {
    #if os(watchOS)
    let maximum = detail ? 1600 : 500
    #else
    let maximum = detail ? 4096 : 1600
    #endif
    guard let source = CGImageSourceCreateWithData(data as CFData, [kCGImageSourceShouldCache: false] as CFDictionary),
          let image = CGImageSourceCreateThumbnailAtIndex(source, 0, [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,
            kCGImageSourceThumbnailMaxPixelSize: maximum,
          ] as CFDictionary) else { return nil }
    return UIImage(cgImage: image)
}
