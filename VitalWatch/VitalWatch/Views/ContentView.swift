import SwiftUI

struct ContentView: View {
    @Environment(WatchCacheStore.self) private var cacheStore
    @Environment(OnlineCacheStore.self) private var onlineCacheStore

    var body: some View {
        TabView {
            SubjectListView(
                bank: cacheStore.bank,
                searchBaseURL: cacheStore.searchBaseURL
            )
            .tabItem {
                Label("学习助手", systemImage: "applewatch.radiowaves.left.and.right")
            }

            CloudBankListView()
                .tabItem {
                    Label("云端题库", systemImage: "cloud")
                }
        }
    }
}
