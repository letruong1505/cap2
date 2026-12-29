import UIKit
import Capacitor

// Màn hình chính của app: đăng ký plugin riêng của Nam Linh (mua qua Apple, mã thiết bị) vào cầu nối Capacitor.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(NLStorePlugin())
    }
}
