import SwiftUI

@main
struct VitalWatchApp: App {
    @State private var cacheStore: WatchCacheStore
    @State private var onlineCacheStore: OnlineCacheStore
    @State private var connectivityManager: WatchConnectivityManager

    init() {
        let cache = WatchCacheStore()
        _cacheStore = State(initialValue: cache)

        let onlineCache = OnlineCacheStore()
        _onlineCacheStore = State(initialValue: onlineCache)

        let connectivity = WatchConnectivityManager.shared
        connectivity.cacheStore = cache
        _connectivityManager = State(initialValue: connectivity)
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(cacheStore)
                .environment(onlineCacheStore)
                .environment(connectivityManager)
        }
    }
}
