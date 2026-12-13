# Biên bản soát kit (reviews)

Nơi lưu biên bản soát chính kit của qa-reviewer và project-manager trước khi người dùng duyệt commit và tag phiên bản.

- **Nội dung**: biên bản soát theo phiên bản kit và theo vai
- **Chỉ ở kit**: không copy sang đồ án (review của đồ án ở `qa-runs/<feature>/reviews/`)
- **Khuôn**: mở đầu và mức phát hiện theo `core/doc-standard-core.md` mục 4 (dòng `reviews/review-*.md`)
- **Kết luận**: Đạt, Cần sửa, Phải làm lại (qa-reviewer); Đi tiếp, Đi tiếp sau khi sửa (project-manager)

## Mục tiêu

- Giữ bằng chứng mỗi phiên bản kit đã qua soát: ai soát, soát gì, phát hiện nào, xử lý thế nào.
- Biên bản là lịch sử: không sửa nội dung phát hiện sau khi đã chốt; phần xử lý ghi ở bảng "Xử lý sau review" cuối file (C-24).

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `review-kit-<phiên bản>-<vai>.md` | Biên bản soát một phiên bản kit của một vai (`qa`, `pm`), vd `review-kit-v0.1.0-qa.md` | Trước khi người dùng duyệt commit và tag `kit-vX.Y.Z` | Người dùng, người giữ kit | qa-reviewer (bản P), project-manager |

Hiện chưa có biên bản nào; biên bản soát của đợt hợp nhất v0.1 đặt ở đây khi có.

## Liên hệ với thư mục khác

- [tools/check-kit.mjs](../tools/check-kit.mjs) chạy trước; biên bản chỉ soát phần máy không kiểm được.
- [CHANGELOG.md](../CHANGELOG.md) của phiên bản trỏ tới biên bản soát; [BACKLOG.md](../BACKLOG.md) nhận mục soát đề xuất để sau.
- Định nghĩa mức phát hiện và luật lượt 2: [pipeline-principles-core.md](../core/pipeline-principles-core.md) mục 4.2.

## Nguồn

- Thư mục `reviews/` ở gốc kit: hướng dẫn hợp nhất v0.1 của PM mục 1.2, 6.1; quy ước README: quyết định chủ kit 22.
