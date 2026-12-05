# GEMINI.md — `/apps/api` (NestJS Modular Monolith) Rules

1. **Module Isolation:** 8 phân hệ (`auth`, `course`, `video`, `learning`, `exam`, `payment`, `notification`, `admin`) chỉ giao tiếp qua Service được export chính thức hoặc sự kiện nội bộ; không truy cập trực tiếp repository/bảng nội bộ của module khác khi chưa thiết kế trong `design.md`.
2. **RBAC + Anti-IDOR:** Mọi endpoint truy cập dữ liệu người dùng, bài giảng, video, bài thi, đơn hàng BẮT BUỘC có Guard xác thực + kiểm tra quyền sở hữu tài nguyên tại tầng Backend.
3. **Database & Prisma:**
   - Cấm Hard Delete đối với khóa học/bài học đã có học viên (`BR-04` Course Versioning).
   - Mọi migration Production tuân thủ Expand-and-Contract; không tự sinh `DROP TABLE` / `DROP COLUMN`.
4. **Anti-Account Sharing & Payments:**
   - Trạng thái phiên phát video đồng thời lưu trên **Redis** (`BR-01`).
   - Mọi API tạo đơn hàng và xử lý Webhook thanh toán bắt buộc có **Idempotency Key**, xác thực chữ ký và ghi Audit Log bất biến (`BR-03`).
5. **Testing:** Mọi Service nghiệp vụ lõi bắt buộc có Unit Test đi kèm trong cùng Atomic Task.
