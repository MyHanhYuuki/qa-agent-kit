# Lịch sử phiên bản qa-agent-kit

Mỗi phiên bản ghi topic được thêm hoặc sửa, nguồn bài học và việc còn để sau.

- **Phiên bản hiện tại**: v0.1
- **Cách đánh số**: thêm topic mới tăng số phụ (v0.2, v0.3…); sửa nhỏ tăng số vá (v0.1.1)

## v0.1 (2026-12-11)

- **Thêm**: core (quy tắc `C-xx`, nguyên tắc pipeline, 16 bài học `LC-xx`, chuẩn tài liệu), 7 agent, lệnh `qa-orchestrator` điều phối theo pipeline của topic.
- **Topic**: `e2e-api-playwright` (pipeline, quy tắc `PW-xx`, 10 bài học `LPW-xx`, checklist review, phiếu môi trường, tooling, code mẫu).
- **Nguồn**: đồ án Playwright + TypeScript đã hoàn tất (5 feature, 231 test case, 57 bug, 24 mục nhật ký AI) và bản yêu cầu dựng hệ thống QA của đồ án học trước đó.

### Để sau

- Gỡ chi tiết của đồ án cũ khỏi `starter/` (chú thích, biến `RB_*`, nhóm tag `@bad-login` / `@full`) thành tùy chọn cấu hình.
- Mẫu file đầu ra (`requirement.md`, `q-and-a.md`, `defects.md`) dạng khung trống.
- Kiểm chứng kit: một agent mới chỉ đọc kit, dựng đồ án trên một hệ thống thứ hai.
- Topic tiếp theo: `security` (sau đồ án Juice Shop).
