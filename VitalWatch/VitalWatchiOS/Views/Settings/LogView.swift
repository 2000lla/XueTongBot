import SwiftUI

// MARK: - Log Viewer (accessible from Settings)

struct LogView: View {
    private let logService = LogService.shared

    @State private var filterLevel: LogEntry.LogLevel? = nil
    @State private var autoScroll = true
    @State private var searchText = ""

    private var filteredEntries: [LogEntry] {
        var logs = logService.filtered(level: filterLevel)
        if !searchText.isEmpty {
            logs = logs.filter { $0.message.localizedCaseInsensitiveContains(searchText) }
        }
        return logs
    }

    var body: some View {
        VStack(spacing: 0) {
            // Filter bar
            filterBar

            if filteredEntries.isEmpty {
                Spacer()
                ContentUnavailableView(
                    "暂无日志",
                    systemImage: "doc.text.magnifyingglass",
                    description: Text(searchText.isEmpty ? "应用运行日志将显示在这里" : "没有匹配的日志")
                )
                Spacer()
            } else {
                logList
            }
        }
        .navigationTitle("运行日志")
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                Menu {
                    Button(role: .destructive) {
                        logService.clear()
                    } label: {
                        Label("清空日志", systemImage: "trash")
                    }
                } label: {
                    Image(systemName: "ellipsis.circle")
                }
            }
        }
    }

    // MARK: - Filter Bar

    private var filterBar: some View {
        VStack(spacing: 8) {
            // Level filter chips
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    FilterChip(
                        label: "全部",
                        color: .primary,
                        isSelected: filterLevel == nil,
                        action: { filterLevel = nil }
                    )
                    ForEach(LogEntry.LogLevel.allCases, id: \.self) { level in
                        FilterChip(
                            label: "\(level.rawValue) \(level.label)",
                            color: chipColor(for: level),
                            isSelected: filterLevel == level,
                            action: {
                                filterLevel = (filterLevel == level) ? nil : level
                            }
                        )
                    }
                }
                .padding(.horizontal)
            }

            // Search field
            HStack {
                Image(systemName: "magnifyingglass")
                    .foregroundStyle(.secondary)
                TextField("搜索日志…", text: $searchText)
                    .textInputAutocapitalization(.never)
                    .disableAutocorrection(true)
                if !searchText.isEmpty {
                    Button {
                        searchText = ""
                    } label: {
                        Image(systemName: "xmark.circle.fill")
                            .foregroundStyle(.secondary)
                    }
                }
            }
            .padding(8)
            .background(Color(.systemGray6))
            .clipShape(RoundedRectangle(cornerRadius: 8))
            .padding(.horizontal)
        }
        .padding(.vertical, 8)
        .background(Color(.systemGroupedBackground))
    }

    // MARK: - Log List

    private var logList: some View {
        ScrollViewReader { proxy in
            List {
                ForEach(Array(filteredEntries.enumerated()), id: \.element.id) { index, entry in
                    LogRow(entry: entry, index: filteredEntries.count - index)
                        .id(entry.id)
                        .listRowSeparator(.visible)
                }
            }
            .listStyle(.plain)
            .onChange(of: logService.entries.count) { _, _ in
                if autoScroll, let last = filteredEntries.last {
                    DispatchQueue.main.async {
                        proxy.scrollTo(last.id, anchor: .bottom)
                    }
                }
            }
        }
    }

    private func chipColor(for level: LogEntry.LogLevel) -> Color {
        switch level {
        case .info: return .blue
        case .warning: return .orange
        case .error: return .red
        case .success: return .green
        }
    }
}

// MARK: - Filter Chip

private struct FilterChip: View {
    let label: String
    let color: Color
    let isSelected: Bool
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            Text(label)
                .font(.caption)
                .fontWeight(isSelected ? .semibold : .regular)
                .padding(.horizontal, 12)
                .padding(.vertical, 6)
                .background(isSelected ? color.opacity(0.15) : Color(.systemGray5))
                .clipShape(Capsule())
                .overlay(
                    Capsule()
                        .strokeBorder(isSelected ? color : .clear, lineWidth: 1)
                )
        }
        .foregroundStyle(isSelected ? color : .secondary)
    }
}

// MARK: - Log Row

private struct LogRow: View {
    let entry: LogEntry
    let index: Int

    private static let timeFormatter: DateFormatter = {
        let f = DateFormatter()
        f.dateFormat = "HH:mm:ss.SSS"
        return f
    }()

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            HStack(spacing: 6) {
                Text("#\(index)")

                    .font(.caption2)
                    .foregroundStyle(.secondary)
                Text(Self.timeFormatter.string(from: entry.timestamp))
                    .font(.caption)
                    .foregroundStyle(.secondary)
                Text(entry.level.rawValue)
                    .font(.caption)
            }
            Text(entry.message)
                .font(.subheadline)
                .textSelection(.enabled)
        }
        .padding(.vertical, 2)
    }
}

// MARK: - Preview

#Preview {
    NavigationStack {
        LogView()
    }
}
