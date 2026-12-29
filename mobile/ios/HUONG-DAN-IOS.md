# Bản iPhone/iPad của Nam Linh Educenter

Bản iOS dùng chung giao diện và cầu nối với bản Android (vỏ Capacitor 8, thư mục `mobile/ios`).
Mã gói (Bundle ID): `vn.namlinh.educenter`, giống mã gói Android.

## Khác bản Android ở đâu

- **Bản quyền:** mỗi đơn vẫn là 1 máy tính + 1 điện thoại. iPhone dùng chung chỗ "điện thoại" với Android
  (app gửi `platform: android` lên máy chủ), nên một đơn chỉ dùng được iPhone **hoặc** Android, không cả hai. Máy chủ không phải sửa.
- **Mã máy iPhone:** lấy từ mã lưu trong Keychain của iPhone, giữ nguyên khi gỡ app cài lại (chỉ đổi khi khôi phục cài đặt gốc hoặc đổi máy).
- **Không tự cập nhật:** bản iOS không tải apk và không tải gói giao diện (OTA). Bản mới chỉ đến qua App Store.
- **Mua qua Apple, không chuyển khoản:** lớp `app-store` (gắn trong `mobile/bridge/boot.js`) ẩn giá niêm yết, ưu đãi sau dùng thử,
  Bán hàng cùng Nam Linh và đường dẫn ra website; màn hình Mua khóa học dùng In-App Purchase. Xem mục "Bán khóa học qua Apple" bên dưới.
- **Đọc phát âm tiếng Anh:** iPhone vẫn đọc khi gạt công tắc im lặng (category `playback`).

## Build

Workflow `Build iOS (iPhone, iPad)` (`.github/workflows/build-ios.yml`) chạy trên máy Mac của GitHub:

- Đẩy code lên nhánh `ios/**` hoặc `feature/ios-**`, hoặc chạy tay với `upload` tắt: build thử cho Simulator, không ký.
  Bản thử nằm ở mục Artifacts (`nam-linh-educenter-ios-simulator`), chỉ chạy được trong Simulator trên máy Mac.
- Chạy tay với `upload` bật: ký và gửi lên App Store Connect, vào TestFlight để cài thử trên iPhone thật.
  Gửi lên TestFlight chưa phải phát hành; bản chỉ lên App Store khi anh tự bấm gửi duyệt.

## Việc anh tự làm (một lần)

1. **Tài khoản Apple Developer** (99 USD/năm), nên đăng ký dạng tổ chức (Organization) tên công ty.
   Cần mã số D-U-N-S của công ty (miễn phí, xin qua trang của Apple, thường vài ngày đến 2 tuần) và Apple ID có bật xác minh 2 bước.
2. **App Store Connect:** tạo app mới, chọn Bundle ID `vn.namlinh.educenter`, tên hiển thị, ngôn ngữ chính Tiếng Việt.
3. **Khóa API App Store Connect:** Users and Access → Integrations → App Store Connect API → tạo khóa quyền **Admin**
   (cần quyền Admin để Xcode tự tạo chứng chỉ phân phối). Tải tệp `AuthKey_XXXX.p8` (chỉ tải được 1 lần).
4. **GitHub Secrets** của repo cap2:
   - `IOS_TEAM_ID`: mã nhóm 10 ký tự (Membership details trên developer.apple.com)
   - `ASC_KEY_ID`: Key ID của khóa API
   - `ASC_ISSUER_ID`: Issuer ID (trên trang khóa API)
   - `ASC_KEY_P8_BASE64`: nội dung tệp .p8 mã hóa base64 (PowerShell: `[Convert]::ToBase64String([IO.File]::ReadAllBytes("AuthKey_XXXX.p8"))`)
5. **Hồ sơ trên App Store Connect:** chính sách bảo mật (URL trên namlinh.com.vn), mục App Privacy (app thu họ tên,
   số điện thoại phụ huynh khi dùng thử, mã máy, kết quả học), độ tuổi, ảnh chụp màn hình iPhone 6.9" và iPad 13",
   tài khoản/khóa dùng thử cho người duyệt của Apple, Export Compliance (app đã khai không dùng mã hóa ngoài diện miễn trừ).

## Bán khóa học qua Apple (In-App Purchase)

Anh đã chọn (29/12/2026) bán trên iPhone qua Apple. Cách chạy:

1. Màn hình Mua khóa học trên iPhone liệt kê từng khóa với **giá do App Store trả về** (giá niêm yết trên máy tính ẩn đi vì giá Apple có thể khác).
   Phụ huynh bấm Mua, thanh toán bằng Apple ID. Không có QR chuyển khoản, mã đối tác, ưu đãi sau dùng thử hay mục Bán hàng trên iPhone.
2. App gửi mã giao dịch lên máy chủ đơn hàng (`POST /api/appstore/purchase`). Máy chủ hỏi thẳng Apple (App Store Server API), kiểm tra
   đúng app, đúng khóa, chưa hoàn tiền, giao dịch được mua từ chính máy này, rồi tạo **một đơn đã thanh toán cho mỗi khóa** (ghi chú
   `APPSTORE Production|Sandbox <mã giao dịch gốc>`) và cấp khóa NL1 cho chỗ điện thoại của đơn. Sau đó app mới báo Apple hoàn tất giao dịch,
   nên mất mạng giữa chừng thì lần mở app sau tự gửi lại.
3. Phụ huynh có nhập số điện thoại khi mua thì nhận thêm khóa trên 1 máy tính bằng mã đơn + số điện thoại (mục "Đã mua ở thiết bị khác?").
4. Nút **Khôi phục giao dịch đã mua** (Apple bắt buộc): đổi iPhone hoặc cài lại app thì nhận lại khóa. Chuyển sang iPhone khác tối đa
   1 lần mỗi 30 ngày cho mỗi khóa; iPhone cũ bị gỡ khóa ở lần kết nối sau.
5. Apple hoàn tiền thì máy chủ nhận thông báo (`POST /api/appstore/notify`), hỏi lại Apple và thu hồi đơn, kể cả quá 7 ngày.
6. Mã máy iPhone lưu trong Keychain, gỡ app cài lại vẫn giữ nguyên.

### Sản phẩm cần tạo trên App Store Connect

Mỗi dòng là một In-App Purchase loại **Non-Consumable**, đúng mã sản phẩm dưới đây (khóa "Tư duy & lập trình" bản cũ không bán).
Giá Apple chỉ chọn được theo bậc giá có sẵn của Apple; anh chọn bậc gần giá niêm yết nhất (hoặc cao hơn một chút để bù 15% Apple thu).

| Khóa học | Mã sản phẩm (Product ID) | Giá niêm yết |
|---|---|---|
| Gia sư AI | vn.namlinh.educenter.gia_su_ai | 999.000 đ |
| Hệ miễn dịch số | vn.namlinh.educenter.he_mien_dich_so | 990.000 đ |
| Làm chủ thế giới số | vn.namlinh.educenter.lam_chu_the_gioi_so | 1.490.000 đ |
| Công dân số | vn.namlinh.educenter.cong_dan_so | 1.990.000 đ |
| Tư duy & lập trình · Scratch | vn.namlinh.educenter.tu_duy_lap_trinh_scratch | 1.490.000 đ |
| Tư duy & lập trình · Python | vn.namlinh.educenter.tu_duy_lap_trinh_python | 1.490.000 đ |
| Ranh giới số | vn.namlinh.educenter.ranh_gioi_so | 1.490.000 đ |
| Ôn thi THPT | vn.namlinh.educenter.on_thi_thpt | 555.000 đ |
| AI cho người đi làm · ChatGPT | vn.namlinh.educenter.ai_nguoi_di_lam_chatgpt | 1.990.000 đ |
| AI cho người đi làm · Gemini | vn.namlinh.educenter.ai_nguoi_di_lam_gemini | 1.990.000 đ |
| AI cho người đi làm · Claude | vn.namlinh.educenter.ai_nguoi_di_lam_claude | 1.990.000 đ |
| Giáo trình Văn hóa lớp 6 | vn.namlinh.educenter.van_hoa_6 | 399.000 đ |
| Giáo trình Văn hóa lớp 7 | vn.namlinh.educenter.van_hoa_7 | 399.000 đ |
| Giáo trình Văn hóa lớp 8 | vn.namlinh.educenter.van_hoa_8 | 399.000 đ |
| Giáo trình Văn hóa lớp 9 | vn.namlinh.educenter.van_hoa_9 | 399.000 đ |
| Giáo trình Văn hóa lớp 10 | vn.namlinh.educenter.van_hoa_10 | 449.000 đ |
| Giáo trình Văn hóa lớp 11 | vn.namlinh.educenter.van_hoa_11 | 449.000 đ |
| Giáo trình Văn hóa lớp 12 | vn.namlinh.educenter.van_hoa_12 | 499.000 đ |

### Việc anh làm thêm cho phần mua qua Apple

1. **Agreements, Tax, and Banking:** ký Paid Apps Agreement, khai thuế và tài khoản ngân hàng công ty để Apple trả tiền.
2. **App Store Small Business Program:** đăng ký để Apple thu 15% thay vì 30% (doanh thu dưới 1 triệu USD/năm).
3. **Tạo 18 sản phẩm** ở bảng trên (tên, mô tả tiếng Việt, giá, ảnh chụp màn hình cho người duyệt), rồi gắn vào bản gửi duyệt đầu tiên.
4. **Khóa In-App Purchase cho máy chủ:** Users and Access → Integrations → In-App Purchase → tạo khóa, tải tệp .p8. Đặt cho Worker
   nam-linh-orders (chạy trong thư mục `worker` trên máy anh):
   - `npx wrangler secret put ASC_IAP_KEY_ID` (Key ID của khóa In-App Purchase)
   - `npx wrangler secret put ASC_IAP_ISSUER_ID` (Issuer ID, cùng số với khóa API)
   - `npx wrangler secret put ASC_IAP_KEY_P8` (dán toàn bộ nội dung tệp .p8)
   rồi `npx wrangler deploy` (sau khi nhánh này được gộp vào main).
5. **App Store Server Notifications V2:** trong trang app trên App Store Connect, đặt URL cho cả Production và Sandbox:
   `https://nam-linh-orders.namlinh.workers.dev/api/appstore/notify`
6. **Tài khoản Sandbox** (Users and Access → Sandbox) để mua thử trên TestFlight. Giao dịch Sandbox/TestFlight cũng được cấp khóa thật
   (người duyệt của Apple mua bằng Sandbox); sau khi app đã lên App Store, có thể đặt biến `IOS_SANDBOX = "off"` cho Worker để chặn.

## Còn phải rà trước khi gửi duyệt

- Thử trên iPhone thật qua TestFlight: mua, khôi phục, màn hình chào 3D, đọc phát âm, thông báo nhắc học, tải gói nội dung, tai thỏ/Dynamic Island.
- Các khóa Kỹ năng và mục Ôn tập chương có nút "Mua lớp..." riêng: trên iPhone các nút này mở màn hình mua qua Apple ở trên.
- Quy định 5.1.1(v): dùng thử lưu họ tên, số điện thoại phụ huynh trên máy chủ; nên có nút xóa dữ liệu của tôi trong app.
- Không đăng ký mục Kids (Trẻ em) trên App Store: mục này cấm đường dẫn ra ngoài nếu không có bước xác nhận phụ huynh. Chọn mục Giáo dục.
- Trang admin hiện chưa có bộ lọc riêng cho đơn App Store (tìm theo chữ APPSTORE trong ghi chú).
