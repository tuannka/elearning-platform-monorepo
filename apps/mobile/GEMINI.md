# GEMINI.md — `/apps/mobile` (React Native Expo — iOS & Android) Rules

1. **CRITICAL — `BR-02` Reader App Compliance (Release 1):**
   - Tuyệt đối KHÔNG hiển thị giá bán khóa học, mã giảm giá, giỏ hàng, nút "Mua ngay" hoặc bất kỳ liên kết nào dẫn ra trình duyệt Web để thanh toán bên trong App (tránh bị Apple App Store / Google Play từ chối duyệt).
   - Màn hình thư viện trống chỉ hiển thị thông điệp trung tính.
2. **Anti-Piracy & Screen Capture Protection:**
   - Kích hoạt bảo vệ chống quay/chụp màn hình trên mọi màn hình phát bài giảng (`FLAG_SECURE` trên Android, lắng nghe `UIScreen.isCaptured` ẩn nội dung trên iOS) và hiển thị Dynamic Watermark.
3. **Account Deletion Policy (`BR-07`):**
   - Bắt buộc có luồng yêu cầu xóa/ẩn danh tài khoản ngay trong màn hình Cài đặt tài khoản.
4. **Shared Contracts & Design Tokens:** Tái sử dụng 100% types/schemas và Design Tokens từ `@elearning/shared`.
