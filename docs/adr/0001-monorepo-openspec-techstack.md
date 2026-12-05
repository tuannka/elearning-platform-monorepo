# ADR-0001: Chốt Kiến trúc Monorepo, OpenSpec, Tech Stack TypeScript 100% & AWS CDK

- **Trạng thái:** Accepted
- **Ngày quyết định:** 2026-12-05
- **Tham chiếu:** `docs/00-PROJECT-CHARTER.md`

## Bối cảnh

Dự án E-learning thương mại dài hạn hỗ trợ đồng thời Web, iOS, Android, vận hành theo mô hình Human-in-the-Loop Architect + AI (Google Gemini) với mục tiêu kiểm soát chất lượng tuyệt đối, chống trôi kiến trúc và tối ưu chi phí Token.

## Quyết định

1. **Monorepo duy nhất (pnpm + Turborepo):** Đồng bộ tức thì đặc tả, API, Web, Mobile, Shared Contracts và Infra.
2. **OpenSpec (`@fission-ai/openspec`):** Quản lý đặc tả theo Delta Spec (`changes/` -> `archive` -> `specs/`), chạy thuần Node.js/npm, giảm tối đa Input Token và tự chống Architecture Drift.
3. **100% TypeScript:** NestJS (Modular Monolith) + Next.js + React Native (Expo) + Prisma + AWS CDK.
4. **AWS CDK thay vì Terraform:** Giảm 3–5 lần lượng code hạ tầng (tiết kiệm Token), không cần tự quản trị S3/DynamoDB remote state, đồng nhất ngôn ngữ TypeScript.
5. **Code-First Design System:** Design Tokens dùng chung trong `/packages/shared`, duyệt UI qua Storybook/Preview thay vì đi vòng qua Figma text-to-design.

## Hệ quả

- Trình biên dịch TypeScript bắt ngay mọi sai lệch API Contract trên cả Web và Mobile khi Backend thay đổi.
- Yêu cầu kỷ luật giữ ranh giới chặt giữa 8 module NestJS để sẵn sàng tách Microservices khi cần.
