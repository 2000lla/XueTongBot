import SwiftUI

struct ContentView: View {
    @Environment(AppDataStore.self) private var store

    var body: some View {
        TabView {
            NavigationStack {
                SubjectManagementListView()
            }
            .tabItem {
                Label("题库管理", systemImage: "books.vertical.fill")
            }

            NavigationStack {
                SettingsView()
            }
            .tabItem {
                Label("设置", systemImage: "gearshape.fill")
            }
        }
    }
}
