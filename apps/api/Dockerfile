# Multi-stage production Dockerfile for AWS ECS Fargate
FROM node:20-alpine AS base
RUN corepack enable && corepack prepare pnpm@9.15.0 --activate
WORKDIR /app

FROM base AS builder
COPY package.json pnpm-workspace.yaml turbo.json tsconfig.base.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/api/package.json ./apps/api/
RUN pnpm install --filter @elearning/api... --frozen-lockfile || pnpm install --filter @elearning/api...

COPY packages/shared ./packages/shared
COPY apps/api ./apps/api
RUN pnpm --filter @elearning/shared build
RUN pnpm --filter @elearning/api prisma:generate
RUN pnpm --filter @elearning/api build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
RUN addgroup -S appgroup && adduser -S appuser -G appgroup

COPY --from=builder /app/apps/api/dist ./dist
COPY --from=builder /app/apps/api/package.json ./package.json
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/packages/shared/dist ./node_modules/@elearning/shared/dist

USER appuser
EXPOSE 4000
CMD ["node", "dist/main.js"]
