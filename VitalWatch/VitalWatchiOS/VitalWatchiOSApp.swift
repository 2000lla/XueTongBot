import SwiftUI

@main
struct VitalWatchiOSApp: App {
    @State private var store = AppDataStore()

    init() {
        WatchConnectivityService.shared.onReceivedBank = { [weak store] bank in
            store?.mergeFromWatch(bank)
        }
        WatchConnectivityService.shared.updateConfiguration(store.config)
    }

    var body: some Scene {
        WindowGroup {
            ContentView()
                .environment(store)
        }
    }
}
