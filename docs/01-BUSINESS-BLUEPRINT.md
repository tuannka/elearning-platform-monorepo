# 01-BUSINESS-BLUEPRINT: HOẠCH ĐỊNH NGHIỆP VỤ CẤP CAO HỆ SINH THÁI E-LEARNING

> **Trạng thái tài liệu:** Phase 1 — Business Alignment (Chờ Chủ dự án xác nhận 6 điểm chốt tại Mục 7 trước khi sang Giai đoạn 3)  
> **Tài liệu gốc kế thừa:** `docs/00-PROJECT-CHARTER.md`

---

## 1. Mô hình Kinh doanh & Chính sách Đa nền tảng

- **Vận hành:** Release 1 theo mô hình **Curated Academy** (Admin kiểm duyệt khóa học trước khi xuất bản); kiến trúc sẵn sàng mở rộng **Marketplace** ở Release 2 và **B2B Enterprise** ở Release 3.
- **Thương mại hóa:** Release 1 tập trung Bán lẻ khóa học (Trọn đời / Có thời hạn), Combo và Voucher; Release 2 bổ sung Subscription & Affiliate; Release 3 bổ sung B2B Seats.
- **Mobile Policy (R1 — Đề xuất chốt):** **Reader App** (mua trên Web qua VietQR/VNPay/MoMo, học trên iOS/Android; tuyệt đối không hiển thị giá, nút mua hay link ra trang thanh toán trong Mobile App).

## 2. Vai trò RBAC

`GUEST` | `LEARNER` | `TEACHING_ASSISTANT` | `INSTRUCTOR` | `SUPER_ADMIN` | `B2B_ADMIN` (R3)

## 3. Ánh xạ 8 Phân hệ OpenSpec (`openspec/specs/` <-> `apps/api/src/modules/`)

1. `auth` — Xác thực, OAuth, OTP, RBAC, Device Binding, Redis Session Control
2. `course` — Danh mục, SEO, Giáo trình, Versioning, Duyệt xuất bản, Q&A, Review
3. `video` — S3 Multipart Upload, AWS MediaConvert HLS, CloudFront Signed Cookies, Dynamic Watermark
4. `learning` — Enrollment, Tiến độ, Heartbeat Web-Mobile, Notes, Bookmark, Chứng chỉ & Xác thực công khai
5. `exam` — Ngân hàng câu hỏi, Quiz/Thi Server-side Timer, Bài tập tự luận & Chấm điểm
6. `payment` — Giỏ hàng, Combo, Voucher, VietQR/VNPay/MoMo Idempotency & Webhook, Hoàn tiền, Audit Log
7. `notification` — Email, Mobile Push (FCM/APNs), In-app Notification Center, Nhắc học
8. `admin` — Backoffice kiểm duyệt, CSKH cấp/thu hồi quyền học thủ công, Dashboard doanh thu, Giám sát gian lận

## 4. Bộ Quy tắc Nghiệp vụ Lõi (`BR-01` -> `BR-07`)

- `BR-01`: Tối đa 03 thiết bị tin cậy / 01 luồng xem video đồng thời; phát hiện bất thường IP/vùng địa lý.
- `BR-02`: Tuân thủ tuyệt đối chuẩn Reader App trên iOS & Android ở R1.
- `BR-03`: Enrollment chỉ kích hoạt qua Webhook đã xác thực chữ ký hoặc thao tác Admin có Audit Log; hoàn tiền tự động thu hồi quyền và chứng chỉ.
- `BR-04`: Course Versioning — không Hard Delete bài học đã có học viên; lưu snapshot bảo toàn tiến độ & chứng chỉ cũ.
- `BR-05`: Server-side Exam Timer; không trả đáp án về Client khi đang thi; cấp chứng chỉ khi đạt tiến độ >= 90% và đạt bài thi chuẩn.
- `BR-06`: Học Offline mã hóa trên Mobile (R2 — `EP-11`) với giấy phép gia hạn định kỳ 14 ngày.
- `BR-07`: Tuân thủ Nghị định 13/2023/NĐ-CP (Explicit Consent) và tính năng yêu cầu xóa/ẩn danh tài khoản trên cả Web & Mobile.

## 5. Lộ trình Epics

- **Release 1 (Commercial MVP):** `EP-01` đến `EP-10` (Auth/Anti-Share, Instructor CMS, Secure Video, Web Catalog/SEO, Payment/Checkout, Learning Experience, Exam/Certificate, Q&A/Review, Notifications, Admin Backoffice).
- **Release 2 (Growth):** `EP-11` (Mobile Offline), `EP-12` (Subscription & Learning Paths), `EP-13` (Gamification & Affiliate), `EP-14` (Marketplace Payout & Optional Mobile IAP).
- **Release 3 (Enterprise & Scale):** `EP-15` (B2B Portal & SSO), `EP-16` (Widevine/FairPlay DRM), `EP-17` (Contextual AI Tutor), `EP-18` (Live Class/Webinar).

## 7. 6 Điểm Chốt Cần Xác Nhận (Mặc định Đề Xuất)

1. Mô hình R1: **Curated Academy**
2. Thanh toán Mobile R1: **Reader App**
3. Cổng thanh toán R1: **VietQR tự động + VNPay/MoMo** (có bổ sung Stripe không?)
4. Giới hạn Anti-Share: **03 thiết bị tin cậy / 01 luồng xem đồng thời**
5. Học Offline Mobile: **Release 2 (`EP-11`)** (chuẩn bị kiến trúc từ Giai đoạn 3)
6. Phân hệ OpenSpec: **8 Module** (`auth`, `course`, `video`, `learning`, `exam`, `payment`, `notification`, `admin`)
