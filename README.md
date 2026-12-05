# E-Learning Platform Monorepo (Web + Mobile + API + AWS CDK)

Hệ sinh thái học trực tuyến đa nền tảng (**Web, iOS, Android**) phát triển theo chuẩn **Spec-Driven Development (OpenSpec)** và kiến trúc **Modular Monolith (TypeScript 100%)**.

> **Trạng thái hiện tại:** Monorepo Starter Scaffold (Khung hạ tầng, OpenSpec, bộ luật `GEMINI.md` phân tầng và CI/CD đã sẵn sàng — **chưa có mã nguồn nghiệp vụ**). Vui lòng hoàn tất chốt Giai đoạn 1 (`docs/01-BUSINESS-BLUEPRINT.md`) và Giai đoạn 3 (Kiến trúc & ERD) trước khi tạo gói thay đổi nghiệp vụ đầu tiên (`US-01.01`).

## Cấu trúc Monorepo

```text
.
├── .github/                  # CI (5 Quality Gates), CD (Manual Approval), PR Template
├── apps/
│   ├── api/                  # NestJS Modular Monolith + Prisma ORM (PostgreSQL) + Redis/BullMQ
│   ├── web/                  # Next.js (App Router) + Tailwind CSS + Shadcn/UI (Docker Standalone)
│   └── mobile/               # React Native (Expo) + TypeScript (Reader App R1)
├── packages/
│   └── shared/               # Contract-First DTO/Zod Schemas, RBAC Enums, Shared Design Tokens
├── infra/                    # AWS CDK (TypeScript) — ECS Fargate, RDS, CloudFront, Billing Alarm
├── openspec/                 # Nguồn đặc tả sống (OpenSpec): project.md, specs/<module>, changes/
├── docs/                     # Charter, Business Blueprint, ADR, User Manual (Markdown)
├── docker-compose.yml        # Hạ tầng Local: PostgreSQL 16, Redis 7, MinIO (S3), Mailpit
└── GEMINI.md                 # Luật AI gốc tối giản (phân tầng sâu hơn trong từng thư mục)
```

## Khởi động nhanh (Quickstart)

### Yêu cầu môi trường

- Node.js `>= 20.x`
- pnpm `>= 9.x` (`npm install -g pnpm`)
- Docker Desktop / Docker Compose (cho Local DB & Redis)
- OpenSpec CLI (`npm install -g @fission-ai/openspec`)

### Các bước thiết lập lần đầu

```bash
# 1. Khởi tạo Git repository
git init
git branch -M main

# 2. Cài đặt dependencies toàn Monorepo
pnpm install

# 3. Kích hoạt tích hợp lệnh OpenSpec cho Google Gemini (nếu chưa cấu hình sẵn)
openspec init

# 4. Tạo file biến môi trường Local
cp .env.example .env

# 5. Khởi chạy hạ tầng Local (PostgreSQL, Redis, MinIO, Mailpit)
docker compose up -d

# 6. Build gói dùng chung & chạy kiểm định chất lượng
pnpm build
pnpm check
```

## Các lệnh vận hành chính

| Lệnh             | Mục đích                                                                 |
| :--------------- | :----------------------------------------------------------------------- |
| `pnpm dev`       | Chạy song song API, Web và theo dõi Shared package ở chế độ phát triển   |
| `pnpm build`     | Build toàn bộ Monorepo theo đồ thị phụ thuộc của Turborepo               |
| `pnpm lint`      | Chạy Linter kiểm tra chuẩn code toàn Monorepo                            |
| `pnpm typecheck` | Kiểm tra TypeScript Contract chéo giữa API, Web, Mobile, Shared và Infra |
| `pnpm test`      | Chạy toàn bộ Unit & Integration Tests                                    |
| `pnpm check`     | Chạy trọn bộ cổng kiểm định Local trước khi mở Pull Request              |

## Kỷ luật Spec-Driven (OpenSpec + Atomic Task)

1. Mọi thay đổi đều bắt đầu trong `openspec/changes/US-xx.yy-<slug>/` (`proposal.md`, `design.md`, `tasks.md`).
2. Mỗi phiên làm việc AI chỉ thực thi **đúng 01 Atomic Task (`TK-xx.yy.zz`)**, commit xanh rồi đóng phiên mở phiên mới.
3. Khi PR được merge, chạy lệnh `openspec archive` để hợp nhất Delta Spec về `openspec/specs/<module>/`.
