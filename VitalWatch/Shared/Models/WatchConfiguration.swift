import Foundation

// MARK: - Watch Configuration (synced via updateApplicationContext)

struct WatchConfiguration: Codable, Equatable {
    var searchBaseURL: String
    var selectedSubjectIDs: [UUID]

    init(searchBaseURL: String = SearchService.defaultBaseURL,
         selectedSubjectIDs: [UUID] = []) {
        self.searchBaseURL = searchBaseURL
        self.selectedSubjectIDs = selectedSubjectIDs
    }

    /// Convert to dictionary for WCSession.updateApplicationContext
    mutating func migrateLegacyServer() {
        if searchBaseURL.isEmpty || searchBaseURL.trimmingCharacters(in: CharacterSet(charactersIn: "/")) == "http://192.0.2.1:3456" {
            searchBaseURL = CloudBankService.defaultBaseURL
        }
    }

    /// Convert to dictionary for WCSession.updateApplicationContext
    func toDictionary() -> [String: Any] {
        [
            "searchBaseURL": searchBaseURL,
            "selectedSubjectIDs": selectedSubjectIDs.map { $0.uuidString }
        ]
    }

    /// Initialize from WCSession applicationContext dictionary
    static func fromDictionary(_ dict: [String: Any]) -> WatchConfiguration? {
        guard let searchBaseURL = dict["searchBaseURL"] as? String else { return nil }
        let idStrings = dict["selectedSubjectIDs"] as? [String] ?? []
        let ids = idStrings.compactMap { UUID(uuidString: $0) }
        return WatchConfiguration(searchBaseURL: searchBaseURL, selectedSubjectIDs: ids)
    }
}
