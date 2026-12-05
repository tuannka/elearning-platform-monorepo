# GEMINI.md — `/apps/web` (Next.js Web Frontend) Rules

1. **Rendering & SEO:** Trang chủ, Danh mục, Chi tiết khóa học và Hồ sơ Giảng viên dùng Server Components / SSR tối ưu SEO; khu vực Học tập (Course Player), Phòng thi và Studio dùng Client Components bảo vệ phiên.
2. **Code-First Design System:** Sử dụng Tailwind CSS + Shadcn/UI và kế thừa trực tiếp Design Tokens từ `@elearning/shared`. Luôn dựng đầy đủ 4 trạng thái UI (`normal`, `loading`, `empty`, `error`) cho Chủ dự án duyệt trên Preview/Storybook trước khi nối luồng đầy đủ.
3. **Contract-First:** Toàn bộ request/response types và validation schema lấy từ `@elearning/shared`.
4. **Deployment Independence:** Giữ cấu hình `output: 'standalone'` trong `next.config.ts` để đóng gói Docker chạy trên AWS ECS Fargate (không phụ thuộc tính năng độc quyền của Vercel).
