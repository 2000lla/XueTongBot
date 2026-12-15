import SwiftUI

// MARK: - Subject List View (new root: 学习助手)

struct SubjectListView: View {
    let bank: QuestionBank
    let searchBaseURL: String
    @Environment(WatchConnectivityManager.self) private var connectivity

    @State private var showSendResult = false
    @State private var sendResultMessage = ""

    var body: some View {
        NavigationStack {
            Group {
                if bank.subjects.isEmpty {
                    VStack(spacing: 8) {
                        Image(systemName: "applewatch.radiowaves.left.and.right")
                            .font(.title)
                            .foregroundStyle(.secondary)
                            .padding(.top, 20)
                        Text("等待数据同步...")
                            .font(.body)
                            .foregroundStyle(.secondary)
                        Text("请在 iPhone 上使用\nVitalWatch 发送题库")
                            .font(.caption)
                            .foregroundStyle(.tertiary)
                            .multilineTextAlignment(.center)

                        if let error = connectivity.syncError {
                            Text(error)
                                .font(.caption2)
                                .foregroundStyle(.red)
                                .padding(.horizontal)
                                .multilineTextAlignment(.center)
                        }
                    }
                    .frame(maxWidth: .infinity)
                } else {
                    List {
                        // Search entry
                        NavigationLink(destination: SearchView(baseURL: searchBaseURL)) {
                            HStack(spacing: 8) {
                                Image(systemName: "magnifyingglass")
                                    .font(.title3)
                                    .foregroundStyle(.blue)
                                    .frame(width: 24)
                                VStack(alignment: .leading, spacing: 2) {
                                    Text("搜题")
                                        .font(.body)
                                    Text("在线搜索题库")
                                        .font(.caption2)
                                        .foregroundStyle(.secondary)
                                }
                            }
                            .padding(.vertical, 2)
                        }

                        // Subjects
                        ForEach(bank.subjects) { subject in
                            NavigationLink(destination: TypeSetListView(subject: subject, searchBaseURL: searchBaseURL)) {
                                HStack(spacing: 8) {
                                    Image(systemName: "book.fill")
                                        .font(.title3)
                                        .foregroundStyle(.blue)
                                        .frame(width: 24)
                                    VStack(alignment: .leading, spacing: 2) {
                                        Text(subject.name)
                                            .font(.body)
                                            .lineLimit(1)
                                        Text(subject.questionCountSummary)
                                            .font(.caption2)
                                            .foregroundStyle(.secondary)
                                    }
                                }
                                .padding(.vertical, 2)
                            }
                        }

                        // Send to phone button
                        Section {
                            Button {
                                sendToPhone()
                            } label: {
                                HStack {
                                    Spacer()
                                    Image(systemName: "iphone.radiowaves.left.and.right")
                                    Text("发送到手机")
                                    Spacer()
                                }
                            }
                            .disabled(!connectivity.isReachable)

                            if !connectivity.isReachable {
                                Text("iPhone 不可达，请打开手机 App")
                                    .font(.caption)
                                    .foregroundStyle(.secondary)
                            }
                        }
                    }
                }
            }
            .navigationTitle("学习助手")
            .navigationBarTitleDisplayMode(.inline)
            .alert("发送结果", isPresented: $showSendResult) {
                Button("确定", role: .cancel) {}
            } message: {
                Text(sendResultMessage)
            }
        }
    }

    private func sendToPhone() {
        connectivity.sendQuestionBankToPhone()
        // Wait briefly for transfer to start, then check result
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.0) {
            if let error = connectivity.lastSendError {
                sendResultMessage = "发送失败：\(error)"
            } else if connectivity.lastSendDate != nil {
                let count = bank.subjects.count
                let total = bank.subjects.reduce(0) { $0 + $1.totalQuestionCount }
                sendResultMessage = "已发送 \(count) 个科目，共 \(total) 道题目"
            } else {
                sendResultMessage = "传输中，请稍候..."
            }
            showSendResult = true
        }
    }
}
