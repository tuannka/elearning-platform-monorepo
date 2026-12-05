# OpenSpec Project Context — E-Learning Platform

## Purpose

Hệ sinh thái học trực tuyến thương mại đa nền tảng (Web, iOS, Android) với yêu cầu cao về bảo mật bản quyền video, chống chia sẻ tài khoản, đồng bộ tiến độ thời gian thực và khả năng mở rộng dài hạn.

## Tech Stack

- **Monorepo:** pnpm workspaces + Turborepo (TypeScript 100%, Strict Mode)
- **Backend (`apps/api`):** NestJS Modular Monolith, Prisma ORM, PostgreSQL (AWS RDS), Redis (ElastiCache), BullMQ
- **Web (`apps/web`):** Next.js (App Router), Tailwind CSS, Shadcn/UI (Docker Standalone)
- **Mobile (`apps/mobile`):** React Native (Expo), NativeWind (Reader App Model in Release 1)
- **Shared (`packages/shared`):** Contract-First Zod Schemas, Shared Enums, Design Tokens
- **Infra (`infra`):** AWS CDK (TypeScript) -> ECS Fargate, S3, MediaConvert, CloudFront, Secrets Manager

## Traceability & Naming Conventions

- **Epic:** `EP-xx`
- **User Story / Change Folder:** `openspec/changes/US-xx.yy-<kebab-case-slug>/`
- **Atomic Task (trong `tasks.md`):** `TK-xx.yy.zz` (mỗi Task chỉ giải quyết 1 đơn vị chức năng nhỏ độc lập)
- **Acceptance Criteria:** `AC-xx`
- **Test Case:** `TC-xx`
- **Business Rules:** Tham chiếu `BR-01` đến `BR-07` trong `docs/01-BUSINESS-BLUEPRINT.md`

## Domain Modules (`openspec/specs/`)

1. `auth`
2. `course`
3. `video`
4. `learning`
5. `exam`
6. `payment`
7. `notification`
8. `admin`

## Non-Negotiable Constraints

- Không xóa cứng bảng/cột Production (Expand-and-Contract Migration).
- Mọi API đều kiểm tra RBAC + Ownership tại Backend (Anti-IDOR).
- Mobile Release 1 tuyệt đối tuân thủ `BR-02` (Reader App — không hiển thị giá, giỏ hàng, nút mua hay link thanh toán ngoài app).
- Video chỉ phát qua HLS + CloudFront Signed Cookies/URLs + Dynamic Watermark (không phát MP4 thô).
- Không hardcode secrets trong Git; dùng AWS Secrets Manager.
