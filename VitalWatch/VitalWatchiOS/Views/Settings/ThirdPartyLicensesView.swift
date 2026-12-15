import SwiftUI

struct ThirdPartyLicensesView: View {
    var body: some View {
        List {
            license("SheetJS 0.20.3", file: "SheetJS-LICENSE")
            license("Exameow 导入模块", file: "Exameow-LICENSE")
            license("来源与修改说明", file: "NOTICE")
        }
        .navigationTitle("第三方许可")
    }

    private func license(_ title: String, file: String) -> some View {
        NavigationLink(title) {
            ScrollView {
                Text(contents(file)).font(.footnote).textSelection(.enabled)
                    .frame(maxWidth: .infinity, alignment: .leading).padding()
            }.navigationTitle(title).navigationBarTitleDisplayMode(.inline)
        }
    }

    private func contents(_ name: String) -> String {
        guard let url = Bundle.main.resourceURL?.appendingPathComponent("SpreadsheetRuntime/\(name).txt"),
              let text = try? String(contentsOf: url, encoding: .utf8) else { return "许可文件读取失败" }
        return text
    }
}
