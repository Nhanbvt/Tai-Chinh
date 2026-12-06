# Chi Tiêu – App quản lý tài chính cá nhân

App quản lý thu chi (chú trọng **ăn uống**), chạy offline, dữ liệu lưu ngay trên máy.
Công nghệ: Vite + React + TypeScript, cài được như PWA, đóng gói APK Android bằng Capacitor.

## Tính năng

- **Giao dịch**: chi / thu / chuyển ví; nhập số tiền thông minh (`50k`, `1.5tr`, `3tr5`, `50k+20k*2`); danh mục cha–con; địa điểm/quán; thẻ (tag); ghi chú; nhân đôi; tìm kiếm; lọc theo ví/danh mục/loại; lặp lại ngay khi tạo.
- **Ăn uống**: nhóm danh mục riêng (ăn sáng/trưa/tối, ăn vặt, cà phê, đi chợ, giao đồ ăn...), báo cáo chuyên biệt: tổng chi, TB/ngày, TB/lần, so với kỳ trước, theo loại, theo thứ trong tuần, quán chi nhiều nhất, món hay ăn.
- **Nhiều ví/tài khoản**, nhiều tiền tệ (tỷ giá nhập tay), số dư ban đầu, ẩn/lưu trữ ví.
- **Ngân sách** theo danh mục (tháng/tuần), cảnh báo 80% / vượt, gợi ý chi tối đa mỗi ngày.
- **Mục tiêu tiết kiệm**: nạp/rút, tiến độ, gợi ý số tiền cần để kịp hạn.
- **Định kỳ & hóa đơn**: tự ghi giao dịch hoặc chỉ nhắc rồi bấm "Đã trả"; nhắc sắp đến hạn/quá hạn; thông báo trình duyệt.
- **Nợ**: đi vay / cho vay, ghi nhận trả/thu từng đợt, tùy chọn ghi vào ví.
- **Báo cáo**: tổng quan (biểu đồ tròn theo danh mục), xu hướng (thu vs chi nhiều kỳ, chi theo ngày), khoản chi lớn nhất.
- **Khác**: tiếng Việt/English, sáng/tối, tháng tài chính bắt đầu từ ngày bất kỳ, khóa PIN (tự khóa sau 1 phút), ẩn số dư, sao lưu/khôi phục JSON, xuất CSV, nạp dữ liệu mẫu.

## Chạy thử trên máy

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # kiểm tra kiểu + build ra dist/
```

## Đẩy lên GitHub và build

1. Tạo repo mới trên GitHub, rồi đẩy code (nhánh `main`):

   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/<ten-ban>/<ten-repo>.git
   git push -u origin main
   ```

2. **Web (GitHub Pages)** – workflow `.github/workflows/pages.yml`
   Vào *Settings → Pages → Build and deployment → Source: **GitHub Actions***. Mỗi lần push, app tự deploy tại `https://<ten-ban>.github.io/<ten-repo>/`. Mở link trên điện thoại → "Thêm vào màn hình chính" là dùng như app.

3. **APK Android** – workflow `.github/workflows/android.yml`
   Mỗi lần push (hoặc chạy tay ở tab *Actions → Build Android APK → Run workflow*), tải file **chi-tieu-debug-apk** ở mục *Artifacts* của lần chạy, giải nén lấy `app-debug.apk` rồi cài lên điện thoại (cần cho phép cài từ nguồn không rõ).
   Nếu push tag dạng `v1.0.0`, APK còn được đính kèm vào *Releases*.

4. **iPhone (iOS)** – workflow `.github/workflows/ios.yml` (chạy trên máy macOS của GitHub)
   Mỗi lần push (hoặc chạy tay ở *Actions → Build iOS (unsigned IPA) → Run workflow*), tải **chi-tieu-ios-unsigned-ipa** ở mục Artifacts, giải nén lấy `ChiTieu-unsigned.ipa`.
   File này **chưa ký**, iPhone không cài trực tiếp được. Có 3 cách:
   - **Cách nhanh nhất, miễn phí, không cần IPA:** mở link GitHub Pages bằng **Safari** trên iPhone → nút Chia sẻ → *Thêm vào Màn hình chính*. Chạy như app thật, dùng offline.
   - **Sideload bằng Apple ID miễn phí:** dùng **AltStore** hoặc **Sideloadly** (trên Windows/Mac) để ký và cài `ChiTieu-unsigned.ipa`. Cách này app chỉ chạy 7 ngày rồi phải cài lại, tối đa 3 app.
   - **Cài chính thức / TestFlight / App Store:** cần tài khoản **Apple Developer (99 USD/năm)**. Khi có, thêm chứng chỉ và provisioning profile vào GitHub Secrets rồi sửa bước *Archive* để ký (hỏi mình nếu cần, mình viết giúp).

> APK build ra là bản **debug** (ký bằng khóa debug) – dùng cá nhân thoải mái. Muốn đưa lên Google Play cần thêm bước ký bản release.

## Cấu trúc

```
src/
  lib/        utils (ngày, tiền, parse số tiền), store (dữ liệu + localStorage), calc (tính toán), i18n/dict
  pages/      Home, Transactions, Reports, Plan (ngân sách/mục tiêu/định kỳ/nợ), Settings
  components/ TxForm, TxRow, LockScreen
  charts.tsx  biểu đồ tròn & cột (SVG, không phụ thuộc thư viện)
public/       manifest, service worker, icon
capacitor.config.ts   cấu hình đóng gói Android
```

## Lưu ý

- Dữ liệu nằm trong `localStorage` của thiết bị/trình duyệt. **Hãy sao lưu JSON định kỳ** (Cài đặt → Dữ liệu). Xóa dữ liệu trình duyệt hoặc gỡ app sẽ mất dữ liệu nếu chưa sao lưu.
- Trên bản APK, nút sao lưu dùng hộp thoại chia sẻ của hệ điều hành; nếu máy không hỗ trợ thì lưu bằng cách tải về.
- Thông báo nhắc hóa đơn hoạt động trên trình duyệt/PWA; trong APK, bạn vẫn thấy danh sách "Hóa đơn sắp đến hạn" ngay trang Tổng quan.
