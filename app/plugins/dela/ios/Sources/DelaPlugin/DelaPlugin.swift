import Foundation
import UIKit
import Capacitor

// Rollbrook s3: delar en fil (reprisens GIF) med text och länk i Apples delningsruta (js/repris.js).
//   fil({ data, namn, text?, url? }) → { delad }   data = filen i base64; namn = filnamnet (t.ex. rollbrook-replay.gif)
// Filen läggs i appens tillfälliga mapp och skrivs över nästa gång.
@objc(DelaPlugin)
public class DelaPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "DelaPlugin"
    public let jsName = "Dela"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "fil", returnType: CAPPluginReturnPromise)
    ]

    @objc func fil(_ call: CAPPluginCall) {
        guard let b64 = call.getString("data"), let data = Data(base64Encoded: b64) else { call.reject("data saknas"); return }
        let namn = (call.getString("namn") ?? "rollbrook.gif").replacingOccurrences(of: "/", with: "_")
        let url = URL(fileURLWithPath: NSTemporaryDirectory()).appendingPathComponent(namn)
        do { try data.write(to: url, options: .atomic) } catch { call.reject("kunde inte spara filen"); return }
        var saker: [Any] = [url]
        if let text = call.getString("text"), !text.isEmpty { saker.insert(text, at: 0) }
        if let lank = call.getString("url"), let u = URL(string: lank) { saker.append(u) }
        DispatchQueue.main.async {
            guard let vc = self.bridge?.viewController else { call.reject("ingen vy"); return }
            let ruta = UIActivityViewController(activityItems: saker, applicationActivities: nil)
            // iPad: rutan måste ha en ankarpunkt
            if let pop = ruta.popoverPresentationController {
                pop.sourceView = vc.view
                pop.sourceRect = CGRect(x: vc.view.bounds.midX, y: vc.view.bounds.midY, width: 1, height: 1)
                pop.permittedArrowDirections = []
            }
            ruta.completionWithItemsHandler = { _, klar, _, fel in
                if let fel = fel { call.reject(fel.localizedDescription) } else { call.resolve(["delad": klar]) }
            }
            vc.present(ruta, animated: true)
        }
    }
}
