# Bản iPhone/iPad của Nam Linh Educenter

Bản iOS dùng chung giao diện và cầu nối với bản Android (vỏ Capacitor 8, thư mục `mobile/ios`).
Mã gói (Bundle ID): `vn.namlinh.educenter`, giống mã gói Android.

## Khác bản Android ở đâu

- **Bản quyền:** mỗi đơn vẫn là 1 máy tính + 1 điện thoại. iPhone dùng chung chỗ "điện thoại" với Android
  (app gửi `platform: android` lên máy chủ), nên một đơn chỉ dùng được iPhone **hoặc** Android, không cả hai. Máy chủ không phải sửa.
- **Mã máy iPhone:** lấy từ mã thiết bị Apple cấp cho ứng dụng (identifierForVendor). Gỡ app rồi cài lại có thể ra mã mới;
  khi đó phụ huynh nhả máy cũ trong app phụ huynh (1 lần/30 ngày) hoặc Nam Linh cấp lại trên trang quản trị.
- **Không tự cập nhật:** bản iOS không tải apk và không tải gói giao diện (OTA). Bản mới chỉ đến qua App Store.
- **Không có phần mua bằng chuyển khoản:** lớp `app-store` (gắn trong `mobile/bridge/boot.js`) ẩn nút Mua khóa học, giá,
  ưu đãi sau dùng thử, Bán hàng cùng Nam Linh và đường dẫn ra website. Xem mục "Duyệt App Store" bên dưới.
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
6. **Thuế và ngân hàng** (Agreements, Tax, and Banking) nếu bán bằng In-App Purchase của Apple.

## Duyệt App Store: phần mua khóa học

Quy định 3.1.1 của Apple: nội dung số mở khóa trong app (khóa học, bài học) phải bán bằng In-App Purchase (IAP) của Apple.
App không được có nút, QR chuyển khoản hay đường dẫn dẫn ra chỗ mua khác, và không được tự mở khóa bằng mã khóa mua ngoài
trừ khi cùng nội dung đó cũng bán được bằng IAP trong app (quy định 3.1.3(b)). Bản này mới ẩn phần mua; còn phải chọn một hướng:

- **Hướng A, thêm IAP cho iOS:** bán từng lớp/khóa bằng IAP; máy chủ (Worker) kiểm tra giao dịch với Apple rồi cấp khóa như đơn thường.
  Apple thu 15% (chương trình Small Business, doanh thu dưới 1 triệu USD/năm). Giá theo bậc giá của Apple. Khả năng được duyệt cao nhất.
- **Hướng B, không bán trên iOS:** chỉ cho học thử và nhận khóa đã mua ở máy tính/website (mã đơn, mã gia đình). Rủi ro bị từ chối
  theo 3.1.1/3.1.3(b) cao, vì Apple yêu cầu có IAP song song.
- **Hướng C, chỉ phần miễn phí:** app iOS chỉ có bài học thử và nội dung miễn phí, không mở khóa gì. Dễ duyệt nhưng ít giá trị.

## Còn phải rà trước khi gửi duyệt

- Các khóa Kỹ năng (Gia sư AI, AI cho người đi làm, Tư duy, Hệ miễn dịch số...) và mục Ôn tập chương còn nút "Mua lớp..."
  bên trong. Bấm vào chỉ báo "chưa mở", nhưng nên ẩn hẳn hoặc đổi sang IAP theo hướng đã chọn.
- Hộp "Phụ huynh mua cho con?" và "Đã mua ở thiết bị khác?" có chữ "mua": giữ nếu đi hướng A (đúng 3.1.3(b)), xem lại nếu đi hướng B.
- Quy định 5.1.1(v): dùng thử lưu họ tên, số điện thoại phụ huynh trên máy chủ; nên có nút xóa dữ liệu của tôi trong app.
- Không đăng ký mục Kids (Trẻ em) trên App Store: mục này cấm đường dẫn ra ngoài nếu không có bước xác nhận phụ huynh. Chọn mục Giáo dục.
- Thử trên iPhone thật qua TestFlight: màn hình chào 3D, đọc phát âm, thông báo nhắc học, tải gói nội dung, giao diện tai thỏ/Dynamic Island.
