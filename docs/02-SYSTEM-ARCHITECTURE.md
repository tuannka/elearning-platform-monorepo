# 02-SYSTEM-ARCHITECTURE: KIẾN TRÚC HỆ THỐNG, DỮ LIỆU LÕI (ERD) & DỰ TOÁN AWS

> **Trạng thái tài liệu:** Phase 3 — Architecture & Data Design (Đã bám sát 6 quyết định chốt tại `docs/01-BUSINESS-BLUEPRINT.md`)  
> **Tài liệu gốc kế thừa:** `docs/00-PROJECT-CHARTER.md`, `docs/01-BUSINESS-BLUEPRINT.md`  
> **Mục đích sử dụng:** Bản thiết kế kỹ thuật chuẩn để khởi tạo từng gói thay đổi OpenSpec (`openspec/changes/US-xx.yy-.../`) và viết Prisma Migration theo từng Atomic Task (`TK`).

---

## 1. Kiến trúc Tổng thể (High-Level System Architecture)

```text
                       [ Web (Next.js) ]      [ Mobile iOS/Android (Expo Reader App) ]
                               │                                 │
                               └──────────────┬──────────────────┘
                                              ▼
                       ┌──────────────────────────────────────────┐
                       │   AWS WAF + Amazon CloudFront (CDN)      │
                       │  • Static/Web Assets                     │
                       │  • Video HLS (Signed Cookies / URLs)     │
                       └──────────────────────┬───────────────────┘
                                              ▼
                       ┌──────────────────────────────────────────┐
                       │    Application Load Balancer (Public)    │
                       └───────────┬──────────────────┬───────────┘
                                   ▼                  ▼
           ┌─────────────────────────────────┐  ┌─────────────────────────────────┐
           │ ECS Fargate: Web (Next.js SSR)  │  │ ECS Fargate: API (NestJS 8 Mod) │
           │       (Private App Subnet)      │  │ + BullMQ Worker (Private App)   │
           └─────────────────────────────────┘  └──────┬──────────┬──────────┬────┘
                                                       │          │          │
                      ┌────────────────────────────────┘          │          └──────────────────┐
                      ▼                                           ▼                             ▼
        ┌──────────────────────────┐                ┌──────────────────────────┐  ┌───────────────────────────┐
        │ AWS RDS PostgreSQL 16    │                │ AWS ElastiCache Redis 7  │  │ S3 Private Buckets        │
        │ (Private Isolated Subnet)│                │ • Concurrent Stream Lock │  │ • Raw Videos ->           │
        │ • Prisma Migrations      │                │ • Refresh Token / OTP    │  │   AWS MediaConvert (HLS)  │
        │ • Automated Daily Backup │                │ • Heartbeat Buffer       │  │ • PDF Attachments / Certs │
        └──────────────────────────┘                │ • BullMQ Job Queues      │  └───────────────────────────┘
                                                    └──────────────────────────┘
        Cross-Cutting: AWS Secrets Manager | AWS CloudWatch | Sentry | AWS Billing Alarm (us-east-1)
```

### Quy tắc Giao tiếp giữa 8 Module NestJS (Modular Monolith)

- Mỗi module (`auth`, `course`, `video`, `learning`, `exam`, `payment`, `notification`, `admin`) sở hữu độc quyền các bảng DB của mình.
- Giao tiếp đồng bộ (đọc trạng thái quyền/thông tin): qua **Public Service Interface** được export chính thức (ví dụ `LearningService.hasActiveEnrollment(userId, courseId)`).
- Giao tiếp bất đồng bộ (tác vụ nặng / giải coupling): qua **NestJS EventEmitter2** (trong tiến trình) hoặc **BullMQ Queue trên Redis** (gửi email/push, tạo PDF chứng chỉ, ghi cảnh báo bất thường, xử lý job video).

---

## 2. Thiết kế Kỹ thuật cho 5 Luồng Trọng yếu

### 2.1. Chống chia sẻ tài khoản & Phiên trên Redis (`BR-01`)

- **Định danh thiết bị:** Client sinh `deviceId` (UUID lưu trong `SecureStore` trên Mobile hoặc `HttpOnly` cookie + fingerprint nhẹ trên Web), giới hạn tối đa **03 thiết bị `TRUSTED`** trong bảng `user_devices`. Giới hạn tối đa **02 lượt đổi/gỡ thiết bị/tháng** để tránh xoay vòng dùng chung.
- **Refresh Token Rotation:** Mỗi phiên đăng nhập gắn 1 `familyId`. Khi Refresh Token được dùng lại lần 2 (Reuse Detection), Backend lập tức thu hồi toàn bộ chuỗi `familyId` trong DB + xóa khóa phiên trên Redis, buộc đăng nhập lại.
- **Khóa 01 luồng phát video đồng thời (`Concurrent Stream Lock`):**
  - Key Redis: `video:stream:{userId}` -> Value: `{ deviceId, sessionId, ip, startedAt }`, TTL = `90s`.
  - Khi phát video, Client gửi `heartbeat` mỗi `30s` để gia hạn TTL.
  - Nếu thiết bị B yêu cầu phát video khi `video:stream:{userId}` đang thuộc về thiết bị A: Backend ghi đè khóa sang thiết bị B; ở nhịp `heartbeat` kế tiếp của thiết bị A, Backend trả lỗi `409 CONCURRENT_STREAM_REVOKED` để Player A lập tức dừng phát và thông báo.
- **Phát hiện bất thường (Anomaly Detection):** BullMQ worker kiểm tra GeoIP (MaxMind/IP2Location) khi đăng nhập hoặc đổi luồng phát. Nếu phát sinh 2 tỉnh/quốc gia cách nhau > 300km trong vòng < 30 phút -> ghi bảng `security_alerts` (hiển thị trên `admin`) và gửi email/push cảnh báo chủ tài khoản.

### 2.2. Pipeline Video HLS, Watermark & Chuẩn bị Học Offline (`EP-03`, `BR-06`)

1. **Upload:** Giảng viên xin Presigned URL Multipart Upload từ `video` module -> Upload trực tiếp từ trình duyệt lên `S3 Raw Bucket` (không đi qua RAM của NestJS).
2. **Chuyển mã HLS:** Sự kiện `S3 ObjectCreated` kích hoạt **AWS Elemental MediaConvert** xuất luồng HLS phân mảnh (360p / 720p / 1080p, segment 6 giây) sang `S3 HLS Bucket` (Private, chỉ cho phép CloudFront OAC đọc). Sau khi thành công, Webhook/EventBridge cập nhật `video_assets.status = READY` và tự động chuyển file gốc sang S3 Glacier/xóa theo Lifecycle Policy để tiết kiệm chi phí lưu trữ.
3. **Phát bảo mật:** Client gọi `POST /api/v1/video/:lessonId/playback-token` -> Backend kiểm tra 3 lớp (`JWT` + `Enrollment ACTIVE` + `Redis Stream Lock`) -> Trả về:
   - `manifestUrl` (CloudFront URL) + **CloudFront Signed Cookies** (hoặc Signed URL ngắn hạn TTL `15 phút`, tự gia hạn khi `heartbeat` hợp lệ).
   - `watermarkPayload`: `{ text: "user_email | user_short_id", intervalMs: 12000 }` để Web Player và Mobile Player vẽ lớp phủ bán trong suốt chạy ngẫu nhiên trên khung hình.
4. **Sẵn sàng nâng cấp R2/R3:** Bảng `video_assets` thiết kế sẵn cột `drm_enabled` (R3 Widevine/FairPlay) và bảng `offline_licenses` (`device_id`, `expires_at`, `revoked_at` — R2 `EP-11`).

### 2.3. Đồng bộ Tiến độ Học Web ↔ Mobile (`EP-06`)

- Trình phát gửi `POST /api/v1/learning/heartbeat` mỗi **20 giây** (và ngay khi Pause / Đổi bài) gồm `{ lessonId, positionSec, playbackRate }`.
- Backend đệm trạng thái mới nhất trên Redis (`progress:{userId}:{lessonId}`) và đồng bộ xuống PostgreSQL khi chênh lệch >= 30 giây hoặc khi chuyển trạng thái hoàn thành (`watched_percent >= 90%`), tránh quá tải ghi (write IOPS) lên AWS RDS khi đông người học.
- Khi mở lại bài học trên thiết bị khác, Client đọc từ Redis (fallback DB) để tiếp tục đúng giây đang dừng.

### 2.4. Thanh toán An toàn & Idempotency (`EP-05`, `BR-03`)

- API `POST /api/v1/payment/orders` bắt buộc header `Idempotency-Key` (lưu `UNIQUE` trong bảng `orders`) -> Chống tạo trùng đơn hàng khi mạng chập chờn hoặc người dùng bấm đúp.
- Luồng xác nhận Webhook (**VietQR tự động / VNPay / MoMo**):
  1. Xác thực chữ ký HMAC/RSA của cổng thanh toán (từ khóa lưu trong AWS Secrets Manager).
  2. Kiểm tra `payment_transactions.gateway_tx_id` (UNIQUE) để đảm bảo Webhook gửi lặp nhiều lần không chạy trùng logic.
  3. Chạy trong **1 Database Transaction duy nhất**: Cập nhật `orders.status = PAID` -> Tạo/gia hạn `enrollments` (`ACTIVE`) -> Ghi `audit_logs` -> Đẩy job gửi Email + Push Notification lên BullMQ.
- Luồng Hoàn tiền (`REFUNDED`): Chạy Transaction cập nhật `refunds` + `orders.status = REFUNDED` + `enrollments.status = REVOKED` + `certificates.status = REVOKED` + xóa `video:stream:{userId}` trên Redis + ghi `audit_logs`.

### 2.5. Toàn vẹn Thi cử & Cấp Chứng chỉ (`EP-07`, `BR-05`)

- Khi bắt đầu thi (`POST /api/v1/exam/:examId/attempts`): Backend sinh bản ghi `exam_attempts`, khóa `started_at` và `server_deadline_at = started_at + duration_min`, trộn câu hỏi & đáp án lưu vào `questions_snapshot_json` và **lọc bỏ hoàn toàn trường đáp án đúng** trước khi trả về Client.
- Khi nộp bài (hoặc quá `server_deadline_at + 15s` sai số mạng): Backend chấm điểm 100% ở phía Server. Nếu `passed = true` và `LearningService` xác nhận đủ điều kiện tiến độ (`>= 90%`), đẩy job BullMQ tạo chứng chỉ PDF gắn `verify_code` + QR Code và lưu lên S3.

---

## 3. Lược đồ Cơ sở Dữ liệu Lõi (Core Logical ERD — 8 Modules)

> **Quy ước chung cho mọi bảng Prisma:** Khóa chính dùng `UUID v7` (hoặc `cuid`), lưu dấu thời gian chuẩn UTC (`created_at`, `updated_at`), không dùng Hard Delete trên dữ liệu nghiệp vụ liên quan học viên/tài chính (`archived_at` / `deleted_at`), mọi migration tuân thủ **Expand-and-Contract**.

### 3.1. Module `auth` (Xác thực, RBAC, Thiết bị & Consent)

| Bảng                  | Cột chính & Ràng buộc                                                                                                                 | Ghi chú nghiệp vụ                                        |
| :-------------------- | :------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------- |
| **`users`**           | `id`, `email` (UNIQUE), `password_hash`, `full_name`, `avatar_url`, `status` (`ACTIVE`/`SUSPENDED`/`ANONYMIZED`), `email_verified_at` | Hỗ trợ ẩn danh PII khi xóa tài khoản (`BR-07`).          |
| **`user_roles`**      | `id`, `user_id` (FK), `role` (`LEARNER`/`INSTRUCTOR`/`TA`/`SUPER_ADMIN`/`B2B_ADMIN`)                                                  | UNIQUE(`user_id`, `role`).                               |
| **`oauth_accounts`**  | `id`, `user_id` (FK), `provider` (`GOOGLE`/`APPLE`), `provider_user_id`                                                               | UNIQUE(`provider`, `provider_user_id`).                  |
| **`user_consents`**   | `id`, `user_id` (FK), `policy_type`, `policy_version`, `accepted_at`, `ip_address`                                                    | Bắt buộc tuân thủ Nghị định 13/2023/NĐ-CP (`BR-07`).     |
| **`user_devices`**    | `id`, `user_id` (FK), `device_uid`, `platform` (`WEB`/`IOS`/`ANDROID`), `device_name`, `is_trusted`, `last_active_at`, `revoked_at`   | Giới hạn tối đa 03 thiết bị tin cậy hoạt động (`BR-01`). |
| **`refresh_tokens`**  | `id`, `user_id` (FK), `device_id` (FK), `family_id`, `token_hash` (UNIQUE), `expires_at`, `revoked_at`, `replaced_by_id`              | Phục vụ Refresh Token Rotation & phát hiện tái sử dụng.  |
| **`security_alerts`** | `id`, `user_id` (FK), `alert_type` (`IMPOSSIBLE_TRAVEL`/`TOKEN_REUSE`/`DEVICE_LIMIT`), `metadata_json`, `status` (`OPEN`/`RESOLVED`)  | Đẩy cảnh báo lên dashboard `admin`.                      |

### 3.2. Module `course` (Khóa học, Versioning, Q&A & Đánh giá)

| Bảng                   | Cột chính & Ràng buộc                                                                                                                                                                                                                                               | Ghi chú nghiệp vụ                                                   |
| :--------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------------------------------------------------ |
| **`categories`**       | `id`, `parent_id` (FK), `slug` (UNIQUE), `name`, `sort_order`                                                                                                                                                                                                       | Hỗ trợ danh mục đa cấp & SEO.                                       |
| **`courses`**          | `id`, `instructor_id` (FK), `category_id` (FK), `slug` (UNIQUE), `title`, `summary`, `level`, `price_vnd`, `sale_price_vnd`, `access_type` (`LIFETIME`/`TIMED`), `access_duration_days`, `status` (`DRAFT`/`PENDING_REVIEW`/`PUBLISHED`/`ARCHIVED`), `published_at` | Hỗ trợ sẵn `instructor_id` cho Marketplace R2.                      |
| **`course_staff`**     | `id`, `course_id` (FK), `user_id` (FK), `role` (`TEACHING_ASSISTANT`)                                                                                                                                                                                               | Phân công Trợ giảng đúng phạm vi từng khóa học.                     |
| **`sections`**         | `id`, `course_id` (FK), `title`, `sort_order`, `archived_at`                                                                                                                                                                                                        | Không xóa cứng khi đã có học viên (`BR-04`).                        |
| **`lessons`**          | `id`, `section_id` (FK), `title`, `type` (`VIDEO`/`ARTICLE`/`EXAM`/`ASSIGNMENT`), `is_preview`, `is_mandatory`, `sort_order`, `current_version_id` (FK), `archived_at`                                                                                              | Con trỏ tới phiên bản nội dung mới nhất.                            |
| **`lesson_versions`**  | `id`, `lesson_id` (FK), `version_no`, `video_asset_id` (FK), `content_md`, `attachments_json`, `duration_sec`, `created_at`                                                                                                                                         | Bảo toàn lịch sử học/chứng chỉ cũ khi giảng viên sửa bài (`BR-04`). |
| **`lesson_questions`** | `id`, `lesson_id` (FK), `user_id` (FK), `title`, `body_md`, `is_resolved`, `is_pinned`                                                                                                                                                                              | Hệ thống Q&A gắn trực tiếp theo bài học.                            |
| **`lesson_answers`**   | `id`, `question_id` (FK), `user_id` (FK), `body_md`, `is_official`                                                                                                                                                                                                  | Gắn cờ câu trả lời chuẩn từ Giảng viên/Trợ giảng.                   |
| **`course_reviews`**   | `id`, `course_id` (FK), `user_id` (FK), `rating` (1–5), `comment`, `instructor_reply`, `is_hidden`                                                                                                                                                                  | UNIQUE(`course_id`, `user_id`); chỉ tạo được khi tiến độ >= ngưỡng. |

### 3.3. Module `video` (MediaConvert HLS & Offline License)

| Bảng                   | Cột chính & Ràng buộc                                                                                                                                                                    | Ghi chú nghiệp vụ                                                     |
| :--------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| **`video_assets`**     | `id`, `owner_id` (FK), `s3_raw_key`, `hls_manifest_key`, `mediaconvert_job_id`, `status` (`UPLOADING`/`TRANSCODING`/`READY`/`FAILED`), `duration_sec`, `resolutions_json`, `drm_enabled` | Tách biệt tài nguyên video để tái sử dụng giữa các phiên bản bài học. |
| **`offline_licenses`** | `id`, `user_id` (FK), `device_id` (FK), `video_asset_id` (FK), `expires_at`, `revoked_at`                                                                                                | Bảng chuẩn bị sẵn cho Học Offline Mobile R2 (`EP-11`, `BR-06`).       |

### 3.4. Module `learning` (Ghi danh, Tiến độ, Ghi chú & Chứng chỉ)

| Bảng                   | Cột chính & Ràng buộc                                                                                                                                                                               | Ghi chú nghiệp vụ                                                    |
| :--------------------- | :-------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------- |
| **`enrollments`**      | `id`, `user_id` (FK), `course_id` (FK), `order_id` (FK nullable), `source` (`PURCHASE`/`ADMIN_GRANT`/`BUNDLE`), `status` (`ACTIVE`/`EXPIRED`/`REVOKED`), `activated_at`, `expires_at`, `revoked_at` | Nguồn kiểm tra quyền học duy nhất (Anti-IDOR).                       |
| **`lesson_progress`**  | `id`, `enrollment_id` (FK), `lesson_id` (FK), `lesson_version_id` (FK), `last_position_sec`, `watched_percent`, `is_completed`, `completed_at`                                                      | UNIQUE(`enrollment_id`, `lesson_id`); đồng bộ Web ↔ Mobile.          |
| **`lesson_notes`**     | `id`, `user_id` (FK), `lesson_id` (FK), `timestamp_sec`, `content`                                                                                                                                  | Ghi chú cá nhân gắn mốc giây video.                                  |
| **`lesson_bookmarks`** | `id`, `user_id` (FK), `lesson_id` (FK)                                                                                                                                                              | UNIQUE(`user_id`, `lesson_id`).                                      |
| **`certificates`**     | `id`, `enrollment_id` (FK), `verify_code` (UNIQUE), `recipient_name_snapshot`, `course_title_snapshot`, `status` (`VALID`/`REVOKED`), `pdf_s3_key`, `issued_at`, `revoked_at`                       | Snapshot tên học viên & khóa học để không biến đổi về sau (`BR-05`). |

### 3.5. Module `exam` (Ngân hàng Câu hỏi, Thi cử & Bài tập)

| Bảng                         | Cột chính & Ràng buộc                                                                                                                                                                  | Ghi chú nghiệp vụ                                                     |
| :--------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------- |
| **`exams`**                  | `id`, `course_id` (FK), `lesson_id` (FK nullable), `title`, `duration_min`, `pass_score_percent`, `max_attempts`, `shuffle_questions`, `show_answer_after_submit`                      | Cấu hình bài Quiz hoặc Thi cuối khóa.                                 |
| **`exam_questions`**         | `id`, `exam_id` (FK), `type` (`SINGLE`/`MULTIPLE`/`FILL_BLANK`), `prompt_md`, `options_json`, `correct_answer_json`, `explanation_md`, `points`                                        | Cột `correct_answer_json` tuyệt đối không trả về Client khi đang thi. |
| **`exam_attempts`**          | `id`, `exam_id` (FK), `user_id` (FK), `started_at`, `server_deadline_at`, `submitted_at`, `questions_snapshot_json`, `user_answers_json`, `score_percent`, `passed`                    | Khóa cứng thời gian làm bài trên Server (`BR-05`).                    |
| **`assignment_submissions`** | `id`, `lesson_id` (FK), `user_id` (FK), `submission_md`, `attachment_s3_key`, `status` (`SUBMITTED`/`GRADED`/`REVISION_NEEDED`), `score`, `grader_id` (FK), `feedback_md`, `graded_at` | Luồng nộp bài tự luận và chấm điểm cho Giảng viên/Trợ giảng.          |

### 3.6. Module `payment` (Đơn hàng, Combo, Voucher & Hoàn tiền)

| Bảng                       | Cột chính & Ràng buộc                                                                                                                                                                                                                                             | Ghi chú nghiệp vụ                                      |
| :------------------------- | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------- |
| **`bundles`**              | `id`, `slug` (UNIQUE), `title`, `price_vnd`, `status`                                                                                                                                                                                                             | Liên kết N-N với `courses` qua bảng `bundle_courses`.  |
| **`vouchers`**             | `id`, `code` (UNIQUE), `discount_type` (`PERCENT`/`FIXED`), `discount_value`, `max_discount_vnd`, `usage_limit`, `used_count`, `valid_from`, `valid_to`, `is_active`                                                                                              | Hỗ trợ điều kiện áp dụng theo khóa học/đơn tối thiểu.  |
| **`orders`**               | `id`, `order_code` (UNIQUE), `idempotency_key` (UNIQUE), `user_id` (FK), `voucher_id` (FK nullable), `subtotal_vnd`, `discount_vnd`, `total_vnd`, `gateway` (`VIETQR`/`VNPAY`/`MOMO`), `status` (`PENDING`/`PAID`/`FAILED`/`EXPIRED`/`REFUNDED`), `vat_info_json` | Khóa chống ghi trùng bằng `idempotency_key` (`BR-03`). |
| **`order_items`**          | `id`, `order_id` (FK), `item_type` (`COURSE`/`BUNDLE`), `item_id`, `title_snapshot`, `price_snapshot_vnd`                                                                                                                                                         | Bảo toàn giá bán lịch sử cho đối soát kế toán.         |
| **`payment_transactions`** | `id`, `order_id` (FK), `gateway`, `gateway_tx_id` (UNIQUE), `amount_vnd`, `signature_verified`, `raw_payload_json`, `processed_at`                                                                                                                                | Chống xử lý trùng lặp Webhook.                         |
| **`refunds`**              | `id`, `order_id` (FK), `amount_vnd`, `reason`, `approved_by_admin_id` (FK), `refunded_at`                                                                                                                                                                         | Kích hoạt thu hồi `Enrollment` và `Certificate`.       |

### 3.7. Module `notification` & `admin`

| Bảng                     | Cột chính & Ràng buộc                                                                                                                        | Ghi chú nghiệp vụ                                                                                               |
| :----------------------- | :------------------------------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- |
| **`notifications`**      | `id`, `user_id` (FK), `channel` (`IN_APP`/`EMAIL`/`PUSH`), `type`, `title`, `body`, `deep_link`, `read_at`                                   | Trung tâm thông báo đa nền tảng.                                                                                |
| **`device_push_tokens`** | `id`, `user_id` (FK), `device_id` (FK), `provider` (`FCM`/`APNS`), `push_token` (UNIQUE)                                                     | Gửi thông báo nhắc học & bảo mật lên Mobile.                                                                    |
| **`audit_logs`**         | `id`, `actor_id` (FK), `actor_role`, `action`, `entity_type`, `entity_id`, `reason`, `before_json`, `after_json`, `ip_address`, `created_at` | Bảng chỉ ghi thêm (Append-only): bắt buộc cho cấp/thu hồi quyền học, hoàn tiền, duyệt khóa học, khóa tài khoản. |
| **`cms_banners`**        | `id`, `title`, `image_url`, `target_url`, `sort_order`, `is_active`, `valid_from`, `valid_to`                                                | Quản trị Banner trang chủ Web từ Backoffice.                                                                    |

---

## 4. Dự toán Chi phí AWS theo Quy mô Người học (Region `ap-southeast-1`)

> Ước tính mang tính quy hoạch ngân sách (USD/tháng) dựa trên kiến trúc AWS CDK đã chốt. Mức thực tế phụ thuộc nhiều nhất vào **lưu lượng phát video CloudFront (Egress)** và **thời lượng video upload chuyển mã mới hàng tháng**.

| Hạng mục AWS                         | **Staging** (Tắt ngoài giờ)  | **Prod — Khởi chạy** (~500–1.000 MAU) | **Prod — Tăng trưởng** (~5.000 MAU) | **Prod — Quy mô lớn** (~20.000 MAU) |
| :----------------------------------- | :--------------------------: | :-----------------------------------: | :---------------------------------: | :---------------------------------: |
| **ECS Fargate** (API + Web + Worker) |             ~$8              |           ~$35 (0.5–1 vCPU)           |    ~$110 (Auto-scale 2–4 tasks)     |        ~$320 (Multi-task HA)        |
| **AWS RDS PostgreSQL**               | ~$10 (`t4g.micro` tắt lịch)  |      ~$25 (`db.t4g.micro/small`)      |       ~$95 (`db.t4g.medium`)        |   ~$280 (`db.m6g.large` Multi-AZ)   |
| **ElastiCache Redis**                |  ~$6 (`t4g.micro` tắt lịch)  |       ~$15 (`cache.t4g.micro`)        |      ~$45 (`cache.t4g.small`)       |      ~$140 (Replication Group)      |
| **Networking (ALB + NAT)**           | ~$12 (1 NAT / VPC Endpoints) |         ~$35 (1 ALB + 1 NAT)          |       ~$55 (1 ALB + 1–2 NAT)        |     ~$95 (ALB + 2 NAT Multi-AZ)     |
| **S3 + MediaConvert (HLS)**          |             ~$2              |      ~$10 (50GB + chuyển mã mới)      |      ~$35 (300GB + chuyển mã)       |       ~$90 (1TB+ + chuyển mã)       |
| **CloudFront CDN (Video Egress)**    |             ~$1              |       ~$25 (~300GB–500GB/tháng)       |       ~$320 (~4TB–5TB/tháng)        |     ~$1.250 (~15TB–20TB/tháng)      |
| **WAF + Secrets + CloudWatch**       |             ~$5              |                 ~$15                  |                ~$30                 |                ~$65                 |
| **TỔNG ƯỚC TÍNH / THÁNG**            |        **~$30 – $45**        |           **~$130 – $170**            |          **~$650 – $750**           |        **~$2.100 – $2.400**         |

### 4 Biện pháp Tối ưu Hóa đơn AWS ngay từ ngày đầu

1. **Tự động tắt Staging ngoài giờ làm việc:** Dùng AWS EventBridge Scheduler hạ ECS Desired Count = 0 và dừng RDS Staging từ 22:00 đến 07:00 hàng ngày -> tiết kiệm ~50–60% chi phí Staging.
2. **Dùng VPC Gateway Endpoint cho S3 (miễn phí):** Tránh đẩy lưu lượng S3 qua NAT Gateway (tiết kiệm phí xử lý dữ liệu NAT).
3. **CloudFront Price Class 200 & tối ưu Bitrate HLS:** Khóa phân phối ở châu Á/Châu Âu/Bắc Mỹ (bỏ vùng đắt đỏ Nam Mỹ/Úc) và bật QVBR trên MediaConvert giúp giảm 25–35% dung lượng băng thông video mà vẫn giữ nét 720p/1080p.
4. **AWS Billing Alarm (`BillingAlarmStack`):** Đặt sẵn 3 mốc cảnh báo email/SMS (`$50`, `$150`, `$300`) ngay khi khởi tạo tài khoản AWS.
