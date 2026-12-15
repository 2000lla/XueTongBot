import SwiftUI

// MARK: - Memo View (displays text from server)

struct OnlineSubjectListView: View {
    @Environment(OnlineCacheStore.self) private var store

    var body: some View {
        NavigationStack {
            VStack(spacing: 0) {
                if store.isLoading {
                    ProgressView()
                        .padding(.top, 20)
                }

                if let error = store.fetchError {
                    Text(error)
                        .font(.caption2)
                        .foregroundStyle(.red)
                        .padding(.horizontal)
                }

                if store.text.isEmpty && !store.isLoading {
                    VStack(spacing: 8) {
                        Image(systemName: "icloud.and.arrow.down")
                            .font(.title)
                            .foregroundStyle(.secondary)
                        Text("等待同步…")
                            .font(.body)
                            .foregroundStyle(.secondary)
                        Text("旧服务已离线；这里保留已缓存的备忘内容")
                            .font(.caption2)
                            .foregroundStyle(.tertiary)
                            .multilineTextAlignment(.center)

                    }
                    .padding(.top, 30)
                } else {
                    ScrollView {
                        Text(store.text)
                            .font(.body)
                            .padding(12)
                            .frame(maxWidth: .infinity, alignment: .leading)
                    }
                }
            }
            .navigationTitle("备忘")
            .navigationBarTitleDisplayMode(.inline)
        }
    }
}
