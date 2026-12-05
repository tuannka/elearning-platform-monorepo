# 00-PROJECT-CHARTER: ĐỊNH HƯỚNG KIẾN TRÚC, BẢO MẬT & QUY TRÌNH DỰ ÁN E-LEARNING (WEB + MOBILE)

> **Trạng thái tài liệu:** Pre-Inception / High-Level Alignment (Đã chốt định hướng chiến lược, Tech Stack & Framework SDD)  
> **Phạm vi hiện tại:** Đã thống nhất tư duy, kiến trúc đa nền tảng, chính sách bảo mật, công nghệ, framework Spec-Driven (**OpenSpec**) và quy trình kiểm soát chi phí AI. Khung Monorepo Starter đã được khởi tạo; **CHƯA viết mã nguồn nghiệp vụ**.  
> **Mục đích sử dụng:** Tài liệu ngữ cảnh gốc (Context Handoff) nạp vào ngữ cảnh nền của OpenSpec và các phiên làm việc AI tiếp theo để duy trì sự đồng nhất tuyệt đối xuyên suốt vòng đời sản phẩm.

---

## 1. Bối cảnh & Mục tiêu cốt lõi

- **Loại hình sản phẩm:** Hệ sinh thái học trực tuyến đa nền tảng (**Web, iOS, Android**) xây dựng theo tiêu chuẩn thương mại dài hạn (Production-Grade, chịu tải tốt, bảo vệ chặt bản quyền nội dung, dễ mở rộng nhân sự và tính năng về sau).
- **Phương pháp phát triển:** **Spec-Driven Development (SDD) chuẩn hóa bằng OpenSpec** — Lấy hệ thống đặc tả sống (`openspec/specs/`) làm nguồn chuẩn duy nhất (Single Source of Truth). Mọi thay đổi mã nguồn đều phải đi qua gói thay đổi (`openspec/changes/`) và truy vết ngược được về đặc tả.
- **Mô hình vận hành (Human-in-the-Loop Architect + Atomic AI Execution):**
  - **Chủ dự án:** Đóng vai trò Product Owner, Kiến trúc sư duyệt thiết kế, Người duyệt gói thay đổi/tác vụ và Cổng kiểm soát chất lượng cuối cùng. **Không trực tiếp viết/sửa code hay chỉnh sửa UI thủ công.**
  - **AI (Google Gemini):** Đóng vai trò đội ngũ thực thi chính, vận hành theo bộ lệnh chuẩn của OpenSpec và **kỷ luật đơn vị nhỏ (Atomic Function/Task)** để kiểm soát chất lượng chính xác và tối ưu chi phí Token.

---

## 2. Các quyết định chiến lược ĐÃ CHỐT

### 2.1. Cấu trúc kho lưu trữ & Phân tầng tài liệu (Chuẩn OpenSpec)

- **CHỐT:** Sử dụng **Monorepo duy nhất trên Git** chứa toàn bộ hệ thống: Đặc tả SDD (`/openspec`), Tài liệu quản trị & Hướng dẫn sử dụng (`/docs`), Web (`/apps/web`), Mobile iOS/Android (`/apps/mobile`), Backend (`/apps/api`), Kiểu dữ liệu & Logic dùng chung (`/packages/shared`) và Hạ tầng AWS (`/infra`). **Không tách thành nhiều Git Repo độc lập.**
- **Truy vết đồng nhất (End-to-End Traceability):** `EP-xx` -> `US-xx.yy` -> `TK-xx.yy.zz` -> `AC-xx` -> `TC-xx` -> Nhánh Git & Pull Request.

### 2.2. Hướng tiếp cận Thiết kế & Đồng bộ Giao diện (UI — Web & Mobile)

- **CHỐT:** **Code-First Design System kết hợp Storybook** làm nguồn chuẩn giao diện. Dùng bộ Design Tokens chung trong `/packages/shared` đồng bộ giữa Web (Tailwind + Shadcn/UI) và Mobile (NativeWind).

### 2.3. Ngôn ngữ & Công nghệ cốt lõi (Tech Stack)

- **Spec-Driven Framework:** OpenSpec (`@fission-ai/openspec`)
- **Ngôn ngữ chính:** TypeScript 100% toàn hệ thống
- **Backend:** NestJS (Modular Monolith — 8 module độc lập)
- **Web Frontend:** Next.js (React) + Tailwind CSS + Shadcn/UI (Docker Standalone trên AWS)
- **Mobile App:** React Native (Expo) + TypeScript
- **Database & Queue:** PostgreSQL (AWS RDS) + Prisma ORM + Redis (ElastiCache) + BullMQ
- **Đồng bộ chéo:** Contract-First (`/packages/shared` Zod Schemas + Types)

### 2.4. Hạ tầng AWS, IaC & CI/CD

- **Runtime:** Docker trên **AWS ECS Fargate**
- **IaC:** **AWS CDK (TypeScript)** — Không bấm tay trên AWS Console
- **Môi trường:** `Local` (Docker Compose) -> `Staging` (AWS + TestFlight/Internal Track) -> `Production` (AWS + App Store/Google Play)
- **CI/CD:** GitHub Actions với 5 Quality Gates tự động + **Manual Approval** qua GitHub Environments cho Staging và Production.
- **Giám sát:** Sentry, AWS CloudWatch, AWS Billing Alarm.

---

## 3. Kiến trúc Bảo mật & Đặc thù E-learning

- **Anti-Account Sharing:** Concurrent Session Control trên Redis, Device Binding, Refresh Token Rotation, Anomaly Detection.
- **Anti-Piracy Video:** S3 Private -> AWS Elemental MediaConvert (HLS) -> CloudFront Signed Cookies/URLs, Dynamic Watermarking (Web & Mobile), Android `FLAG_SECURE` / iOS `UIScreen.isCaptured`, sẵn sàng DRM (Widevine/FairPlay).
- **AppSec & Compliance:** RBAC + Anti-IDOR tại Backend, AWS WAF + Rate Limiting, Nghị định 13/2023/NĐ-CP & GDPR, AWS Secrets Manager.
- **E-learning Specifics:** Thanh toán Idempotent + Webhook Signature, Reader App R1 trên Mobile, Heartbeat đồng bộ tiến độ Web-Mobile, Server-side Exam Timer, Course Versioning.

---

## 4. Quy trình vận hành AI 6 bước (OpenSpec + Atomic Unit)

1. Khởi tạo & Duyệt `proposal.md` + `design.md` (`openspec/changes/US-xx.yy-.../`).
2. Bóc tách & Duyệt `tasks.md` (Atomic Tasks `TK-xx.yy.zz`).
3. Thực thi đúng **01 Atomic Task / 01 phiên AI sạch** -> Commit -> Đóng phiên.
4. Duyệt giao diện sớm trên Storybook/Preview với các Task UI.
5. Chạy Local Check (`pnpm check`) -> Mở PR chạy 5 CI Gates trên GitHub Actions.
6. Merge PR -> Chạy `openspec archive` -> Bấm duyệt thủ công Staging -> Production.
