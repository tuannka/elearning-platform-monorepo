# GEMINI.md — ROOT AI CONSTITUTION (GLOBAL RULES)

> Tệp luật gốc siêu gọn áp dụng cho toàn bộ Monorepo. Khi thao tác trong một phân hệ cụ thể (`/apps/api`, `/apps/web`, `/apps/mobile`, `/packages/shared`, `/infra`), BẮT BUỘC đọc thêm tệp `GEMINI.md` nội bộ của thư mục đó.

## 1. Kỷ luật Spec-Driven & Atomic Execution

- **Single Source of Truth:** Chỉ code dựa trên đặc tả đã được Chủ dự án duyệt trong `openspec/changes/<US-xx.yy-...>/`. Không tự ý thêm tính năng ngoài `proposal.md` / `design.md`.
- **Atomic Task Only:** Mỗi phiên chỉ thực hiện **đúng 01 mã `TK-xx.yy.zz`** trong `tasks.md`. Xong 1 Task -> chạy kiểm định Local -> tick `[x]` trong `tasks.md` -> dừng chờ lệnh.
- **Explicit Context Pinning:** Không quét toàn bộ Monorepo. Chỉ đọc thư mục Change hiện hành, đặc tả module liên quan trong `openspec/specs/` và các file được liệt kê trong Task.
- **End-to-End Traceability:** Mọi commit/PR/Test phải gắn mã `EP-xx`, `US-xx.yy`, `TK-xx.yy.zz`, `AC-xx`.

## 2. An toàn Dữ liệu & Bảo mật (Tuyệt đối không vi phạm)

- **Database Safety:** Cấm tuyệt đối lệnh xóa bảng, xóa cột hoặc đổi kiểu gây mất dữ liệu Production. Mọi thay đổi DB bắt buộc theo mẫu **Expand-and-Contract** và cần Chủ dự án duyệt riêng file Migration.
- **Zero Secrets in Code:** Cấm tuyệt đối hardcode API Key, mật khẩu, JWT secret, AWS credentials vào mã nguồn, file test hoặc khung chat. Sử dụng biến môi trường (`.env` ở Local, **AWS Secrets Manager** ở Staging/Production).
- **Contract-First:** Mọi thay đổi kiểu dữ liệu API/DTO bắt buộc cập nhật trong `/packages/shared` trước để trình biên dịch TypeScript kiểm tra chéo toàn Monorepo.

## 3. Tiêu chuẩn Mã nguồn Chung

- 100% **TypeScript Strict Mode** (`any` bị cấm trừ khi có giải thích kỹ thuật rõ ràng).
- Code gọn, rõ ràng, dễ bảo trì; mọi hàm nghiệp vụ lõi đều phải có Unit Test đi kèm.
- Không sửa tay vượt ranh giới giữa các module độc lập (không import trực tiếp file nội bộ của module khác).
