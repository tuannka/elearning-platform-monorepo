## Truy vết Đặc tả (End-to-End Traceability)

- **Epic:** `EP-xx`
- **User Story (OpenSpec Change):** `openspec/changes/US-xx.yy-.../`
- **Atomic Task(s):** `TK-xx.yy.zz`
- **Acceptance Criteria:** `AC-xx`

## Tóm tắt thay đổi

- ...

## Cổng kiểm tra bắt buộc cho Chủ dự án

- [ ] Đã chạy xanh `pnpm check` tại Local trước khi mở PR.
- [ ] **Database Migration:** Không có lệnh xóa bảng/cột gây mất dữ liệu Production (hoặc không có migration).
- [ ] **Bảo mật & Phân quyền:** Đã kiểm tra RBAC & chống IDOR ở Backend; không lộ secret.
- [ ] **Mobile Reader App (`BR-02`):** Không thêm giá/nút mua/link thanh toán trên Mobile App (nếu có sửa Mobile).
- [ ] **OpenSpec:** Sẵn sàng chạy `openspec archive` và cập nhật `docs/user-manual/` sau khi merge.
