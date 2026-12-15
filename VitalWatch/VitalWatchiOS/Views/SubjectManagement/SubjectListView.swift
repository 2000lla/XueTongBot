import SwiftUI
import UniformTypeIdentifiers

// MARK: - Subject Management List View (iOS)

struct SubjectManagementListView: View {
    @Environment(AppDataStore.self) private var store
    @State private var showAddSheet = false
    @State private var editingSubject: Subject?
    @State private var showFileImporter = false
    @State private var importResult: ImportResult?
    @State private var importError: String?
    @State private var isImporting = false
    @State private var spreadsheetDraft: SpreadsheetImportDraft?
    @State private var pendingSpreadsheetResult: ImportResult?

    private var listContent: some View {
        List {
            if store.bank.subjects.isEmpty {
                VStack(spacing: 12) {
                    Image(systemName: "tray")
                        .font(.largeTitle)
                        .foregroundStyle(.secondary)
                    Text("暂无题库")
                        .font(.headline)
                    Text("点击右上角 + 添加科目\n或使用导入按钮从文件导入")
                        .font(.caption)
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.center)
                }
                .frame(maxWidth: .infinity)
                .padding(.vertical, 40)
            }

            ForEach(store.bank.subjects) { subject in
                NavigationLink(destination: QuestionTypeListView(subject: subject)) {
                    HStack {
                        Image(systemName: "book.fill")
                            .foregroundStyle(.blue)
                        VStack(alignment: .leading, spacing: 2) {
                            Text(subject.name)
                                .font(.body)
                            Text(subject.questionCountSummary)
                                .font(.caption)
                                .foregroundStyle(.secondary)
                        }
                        Spacer()
                        Text("v\(subject.version)")
                            .font(.caption2)
                            .foregroundStyle(.tertiary)
                    }
                    .padding(.vertical, 2)
                }
                .swipeActions(edge: .trailing) {
                    Button(role: .destructive) {
                        store.deleteSubject(id: subject.id)
                    } label: {
                        Label("删除", systemImage: "trash")
                    }
                }
                .swipeActions(edge: .leading) {
                    Button {
                        editingSubject = subject
                    } label: {
                        Label("编辑", systemImage: "pencil")
                    }
                    .tint(.orange)
                }
            }
            .onDelete(perform: store.deleteSubject)
        }
        .navigationTitle("题库管理")
        .overlay {
            if isImporting {
                ProgressView("正在读取题库…")
                    .padding().background(.regularMaterial, in: RoundedRectangle(cornerRadius: 12))
            }
        }
        .toolbar {
            ToolbarItem(placement: .primaryAction) {
                HStack(spacing: 16) {
                    Button {
                        showFileImporter = true
                    } label: {
                        Image(systemName: "square.and.arrow.down")
                    }
                    .accessibilityLabel("从文件导入题库，支持 Exameow CSV 和 Excel")
                    .disabled(isImporting)

                    Button {
                        showAddSheet = true
                    } label: {
                        Image(systemName: "plus")
                    }
                }
            }
        }
    }

    private var sheetContent: some View {
        listContent.sheet(isPresented: $showAddSheet) {
            SubjectEditView()
        }
        .sheet(item: $editingSubject) { subject in
            SubjectEditView(editingSubject: subject)
        }
        .sheet(isPresented: Binding(
            get: { importResult != nil },
            set: { if !$0 { importResult = nil } }
        )) {
            if let result = importResult {
                ImportPreviewView(result: result)
            }
        }
        .sheet(item: $spreadsheetDraft, onDismiss: {
            if let result = pendingSpreadsheetResult {
                pendingSpreadsheetResult = nil
                importResult = result
            }
        }) { draft in
            SpreadsheetMappingView(draft: draft) { result in pendingSpreadsheetResult = result }
        }
    }

    var body: some View {
        sheetContent.fileImporter(
            isPresented: $showFileImporter,
            allowedContentTypes: [
                .json,
                .commaSeparatedText,
                UTType(filenameExtension: "xlsx") ?? .data,
                UTType(filenameExtension: "xls") ?? .data,
                UTType(filenameExtension: "md") ?? .plainText,
                UTType(filenameExtension: "markdown") ?? .plainText,
                UTType(filenameExtension: "docx") ?? .data,
                UTType(filenameExtension: "doc") ?? .data
            ],
            allowsMultipleSelection: false
        ) { result in
            handleFileImport(result)
        }
        .alert("导入失败", isPresented: Binding(
            get: { importError != nil },
            set: { if !$0 { importError = nil } }
        )) {
            Button("确定") { importError = nil }
        } message: {
            Text(importError ?? "")
        }
    }

    // MARK: - File Import Handling

    private func handleFileImport(_ result: Result<[URL], Error>) {
        switch result {
        case .success(let urls):
            guard let url = urls.first else { return }
            isImporting = true

            // Perform parsing on a background task
            Task {
                do {
                    let prepared = try await Task.detached(priority: .userInitiated) {
                        try FileImportService.prepare(url: url)
                    }.value
                    await MainActor.run {
                        isImporting = false
                        switch prepared {
                        case .preview(let result):
                            self.importResult = result
                            LogService.shared.success("解析完成：\(result.totalQuestions) 道题目")
                        case .spreadsheet(let draft):
                            spreadsheetDraft = draft
                        }
                    }
                } catch {
                    await MainActor.run {
                        isImporting = false
                        self.importError = error.localizedDescription
                        LogService.shared.error("导入失败：\(error.localizedDescription)")
                    }
                }
            }

        case .failure(let error):
            importError = error.localizedDescription
            LogService.shared.error("文件选择失败：\(error.localizedDescription)")
        }
    }

}
