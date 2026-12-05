# GEMINI.md — `/packages/shared` Rules

- **Contract-First Hub:** Chứa toàn bộ Zod schemas, DTO types, RBAC enums, error codes và Design Tokens dùng chung giữa `api`, `web` và `mobile`.
- **Zero Platform Lock-in:** Cấm import bất kỳ thư viện nào phụ thuộc Node.js (`fs`, `crypto`, `@nestjs/*`), DOM/Browser (`window`, `document`) hoặc React Native vào gói này.
- Mọi thay đổi Breaking Change trong gói này phải được kiểm chứng qua `pnpm typecheck` trên toàn Monorepo.
