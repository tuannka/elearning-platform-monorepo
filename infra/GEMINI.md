# GEMINI.md — `/infra` (AWS CDK TypeScript) Rules

1. **L2 Constructs First:** Ưu tiên dùng AWS CDK L2 Constructs để giảm độ dài mã nguồn (tiết kiệm Token AI) và kế thừa mặc định bảo mật tốt từ AWS.
2. **Least-Privilege IAM & Secrets:** Tuyệt đối không dùng quyền `*` không cần thiết. Toàn bộ bí mật hệ thống tạo/tham chiếu qua **AWS Secrets Manager**.
3. **Environment Parity & Cost Control:**
   - Tách biệt rõ `staging` và `production`.
   - Môi trường `staging` dùng cấu hình tối thiểu và thiết kế sẵn lịch tự tắt tài nguyên ngoài giờ làm việc.
   - Bắt buộc duy trì `BillingAlarmStack` cảnh báo ngân sách AWS từ ngày đầu.
4. **Safe Deploys:** Luôn chạy `cdk diff` trước khi duyệt deploy; không xóa tài nguyên lưu dữ liệu (RDS, S3) trên Production (`RemovalPolicy.RETAIN`).
