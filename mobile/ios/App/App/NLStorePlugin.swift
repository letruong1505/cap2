import Foundation
import Security
import Capacitor
import StoreKit

// Mua khóa học qua Apple (In-App Purchase, StoreKit 2) cho bản iPhone/iPad của Nam Linh Educenter.
// Mỗi khóa học là một sản phẩm "Non-Consumable" trên App Store Connect, mã vn.namlinh.educenter.<mã khóa, gạch ngang đổi thành gạch dưới>.
// App không tự mở khóa từ giao dịch: gửi mã giao dịch lên máy chủ đơn hàng, máy chủ hỏi Apple rồi cấp khóa NL1 như đơn thường.
// Giao dịch chỉ được "finish" sau khi máy chủ đã cấp khóa, để mất mạng giữa chừng thì lần mở sau vẫn gửi lại được.
// Thêm: mã thiết bị lưu trong Keychain (giữ nguyên khi gỡ app rồi cài lại), dùng làm mã máy của iPhone.
@objc(NLStorePlugin)
public class NLStorePlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NLStorePlugin"
    public let jsName = "NLStore"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "deviceId", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "products", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "purchase", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "owned", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "unfinished", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "sync", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "finish", returnType: CAPPluginReturnPromise),
    ]

    private var updatesTask: Task<Void, Never>?

    override public func load() {
        // Giao dịch đến ngoài luồng mua (mua bị hoãn chờ phụ huynh duyệt, mua trên thiết bị khác cùng Apple ID...).
        updatesTask = Task.detached { [weak self] in
            for await result in Transaction.updates {
                guard case .verified(let t) = result else { continue }
                self?.notifyListeners("transaction", data: NLStorePlugin.info(t))
            }
        }
    }

    deinit { updatesTask?.cancel() }

    static func info(_ t: Transaction) -> [String: Any] {
        return [
            "transactionId": String(t.id),
            "originalTransactionId": String(t.originalID),
            "productId": t.productID,
            "revoked": t.revocationDate != nil,
        ]
    }

    // Mã thiết bị trong Keychain: tạo một lần, giữ khi cài lại app (chỉ mất khi khôi phục cài đặt gốc hoặc đổi máy).
    @objc func deviceId(_ call: CAPPluginCall) {
        let service = "vn.namlinh.educenter.device"
        let account = "device-id"
        let query: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service,
                                    kSecAttrAccount as String: account, kSecReturnData as String: true, kSecMatchLimit as String: kSecMatchLimitOne]
        var item: CFTypeRef?
        if SecItemCopyMatching(query as CFDictionary, &item) == errSecSuccess, let data = item as? Data, let id = String(data: data, encoding: .utf8), !id.isEmpty {
            call.resolve(["identifier": id])
            return
        }
        let id = UUID().uuidString
        let add: [String: Any] = [kSecClass as String: kSecClassGenericPassword, kSecAttrService as String: service, kSecAttrAccount as String: account,
                                  kSecValueData as String: Data(id.utf8), kSecAttrAccessible as String: kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly]
        let status = SecItemAdd(add as CFDictionary, nil)
        if status == errSecSuccess || status == errSecDuplicateItem {
            call.resolve(["identifier": id])
        } else {
            call.reject("Không lưu được mã thiết bị (\(status))")
        }
    }

    @objc func products(_ call: CAPPluginCall) {
        let ids = call.getArray("ids", String.self) ?? []
        Task {
            do {
                let list = try await Product.products(for: ids)
                call.resolve(["products": list.map { p in
                    ["id": p.id, "title": p.displayName, "description": p.description, "price": p.displayPrice]
                }])
            } catch {
                call.reject("Không đọc được danh sách khóa học từ App Store: \(error.localizedDescription)")
            }
        }
    }

    @objc func purchase(_ call: CAPPluginCall) {
        guard let productId = call.getString("productId"), !productId.isEmpty else { call.reject("Thiếu mã sản phẩm"); return }
        let token = call.getString("token").flatMap { UUID(uuidString: $0) }
        Task {
            do {
                guard let product = try await Product.products(for: [productId]).first else { call.reject("Khóa học chưa có trên App Store"); return }
                var options: Set<Product.PurchaseOption> = []
                if let token = token { options.insert(.appAccountToken(token)) }
                let result = try await product.purchase(options: options)
                switch result {
                case .success(let verification):
                    switch verification {
                    case .verified(let t):
                        var data = NLStorePlugin.info(t)
                        data["status"] = "purchased"
                        call.resolve(data)
                    case .unverified(_, let err):
                        call.reject("Apple không xác nhận được giao dịch: \(err.localizedDescription)")
                    }
                case .pending:
                    call.resolve(["status": "pending"])
                case .userCancelled:
                    call.resolve(["status": "cancelled"])
                @unknown default:
                    call.resolve(["status": "unknown"])
                }
            } catch {
                call.reject("Không mua được: \(error.localizedDescription)")
            }
        }
    }

    // Các khóa đang sở hữu theo Apple ID (dùng cho "Khôi phục giao dịch").
    @objc func owned(_ call: CAPPluginCall) {
        Task {
            var out: [[String: Any]] = []
            for await r in Transaction.currentEntitlements {
                if case .verified(let t) = r, t.productType == .nonConsumable { out.append(NLStorePlugin.info(t)) }
            }
            call.resolve(["transactions": out])
        }
    }

    // Giao dịch đã trả tiền nhưng chưa nhận được khóa từ máy chủ (chưa finish).
    @objc func unfinished(_ call: CAPPluginCall) {
        Task {
            var out: [[String: Any]] = []
            for await r in Transaction.unfinished {
                if case .verified(let t) = r { out.append(NLStorePlugin.info(t)) }
            }
            call.resolve(["transactions": out])
        }
    }

    // Đồng bộ lại với App Store (có thể hỏi đăng nhập Apple ID). Chỉ gọi khi người dùng bấm "Khôi phục giao dịch".
    @objc func sync(_ call: CAPPluginCall) {
        Task {
            do {
                try await AppStore.sync()
                call.resolve()
            } catch {
                call.reject("Không đồng bộ được với App Store: \(error.localizedDescription)")
            }
        }
    }

    @objc func finish(_ call: CAPPluginCall) {
        guard let id = call.getString("transactionId"), let tid = UInt64(id) else { call.reject("Thiếu mã giao dịch"); return }
        Task {
            for await r in Transaction.unfinished {
                if case .verified(let t) = r, t.id == tid {
                    await t.finish()
                    call.resolve(["finished": true])
                    return
                }
            }
            call.resolve(["finished": false])
        }
    }
}
