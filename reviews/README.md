# Biên bản soát kit (reviews)

Biên bản soát kit, bảng xử lý phát hiện, lần thử copy và bản lưu tài liệu của đợt hợp nhất.

- **Nội dung**: soát theo phiên bản và vai; bản lưu của đợt v0.1
- **Chỉ ở kit**: không copy sang đồ án
- **Khuôn**: mở đầu và mức phát hiện theo `core/doc-standard-core.md` mục 4 (dòng `reviews/review-*.md`)
- **Kết luận**: Đạt, Cần sửa, Phải làm lại (qa-reviewer); Đi tiếp, Đi tiếp sau khi sửa, Dừng để sửa (PM)

## Mục tiêu

- Giữ bằng chứng mỗi phiên bản kit đã qua soát: ai soát, soát gì, phát hiện nào, xử lý thế nào.
- Review của một đồ án không nằm ở đây: ở `qa-runs/<feature>/reviews/` và `reviews/` cấp repo của đồ án.
- Biên bản là lịch sử: không sửa nội dung phát hiện sau khi đã chốt; phần xử lý ghi ở bảng "Xử lý sau review" cuối file hoặc ở file `response-kit-<phiên bản>.md` (C-24).
- Bản lưu tài liệu làm việc (quyết định, hướng dẫn, đề xuất) giữ nguyên nội dung; khi lưu chỉ đổi tên file được nhắc, tên đồ án riêng của chủ kit thành mô tả, ký hiệu mức thành chữ, và thêm phần mở đầu theo chuẩn.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `review-kit-v0.1-qa.md` | Biên bản soát v0.1 của qa-reviewer (quy trình kiểm thử), mã `A-01` → `E-06` (kit trích là `SQ-…`) | Trước khi duyệt commit và tag `kit-v0.1.0` | Người dùng, người giữ kit | qa-reviewer |
| `review-kit-v0.1-pm.md` | Biên bản soát v0.1 của project-manager, phát hiện 1 → 19 (kit trích là `SP-…`), ý (a) → (c) | Như trên | Người dùng, người giữ kit | project-manager |
| `trial-kickoff-v0.1.md` | Lần thử copy kit và 10 câu kiểm hiểu (DoD mục 4), mã `ST-01` → `ST-20` | Bằng chứng DoD mục 4; khi sửa điều hướng | Người dùng, người giữ kit | agent mới chưa đọc kit; người giữ kit gán mã |
| `review-kit-v0.1-qa-r2.md` | Biên bản soát lượt 2 của qa-reviewer trên `fa0adb6`: kiểm lại 32 phát hiện lượt 1, mã mới `R2-01` → `R2-15` | Trước khi duyệt commit và tag `kit-v0.1.0` | Người dùng, người giữ kit | qa-reviewer |
| `review-kit-v0.1-pm-r2.md` | Biên bản soát lượt 2 của project-manager trên `fa0adb6`: kiểm lại SP, ST lượt 1, phát hiện mới 20 → 26 (kit trích là `SP-20` → `SP-26`), DoD mục 6.4 | Như trên | Người dùng, người giữ kit | project-manager |
| `review-kit-v0.1-qa-r3.md` | Biên bản kiểm hẹp của qa-reviewer trên `04d8353`: chỉ bản sửa của R2-01 → R2-04, SQ-A06, SQ-C02, kèm giả lập RTM; mã mới `R3-01` → `R3-04` | Trước khi duyệt commit và tag `kit-v0.1.0` | Người dùng, người giữ kit | qa-reviewer |
| `trial-kickoff-v0.1-r2.md` | Lần thử copy và 10 câu kiểm hiểu thứ hai, trên `fa0adb6` (DoD mục 4), mã `ST-21` → `ST-34` | Bằng chứng DoD mục 4 sau đợt sửa; khi sửa điều hướng | Người dùng, người giữ kit | agent mới chưa đọc kit; người giữ kit gán mã |
| `response-kit-v0.1.md` | Bảng xử lý từng phát hiện của các nguồn trên (lượt 1 và mục "Lượt 2"), lý do cảnh báo còn lại, trạng thái DoD | Trước khi duyệt commit, khi qa-reviewer, project-manager kiểm lại | Người dùng, qa-reviewer, project-manager | Người giữ kit (agent sửa) |
| `decisions-v0.1.md` | Bản lưu 22 quyết định chủ kit của đợt hợp nhất v0.1 | Tra lý do gốc của "quyết định chủ kit n" (tóm tắt ở `core/sources-core.md` mục 6) | Người giữ kit, người soát | Chủ kit (bản gốc) |
| `guide-merge-v0.1-pm.md` | Bản lưu hướng dẫn hợp nhất v0.1 của project-manager, mã `PM-n` | Tra hướng dẫn gốc của cấu trúc, quản trị, mã, sơ đồ | Người giữ kit, người soát | project-manager (bản gốc) |
| `guide-merge-v0.1-qa.md` | Bản lưu hướng dẫn hợp nhất v0.1 của qa-reviewer, mã `F-nn`, `D-n` | Tra phát hiện gốc trên bản gom | Người giữ kit, người soát | qa-reviewer (bản gốc) |
| `additions-v0.1.md` | Bản lưu 41 đề xuất bổ sung `ADD-nn`, `AGT-nn`, `TPL-nn` | Tra nội dung gốc của một mã đề xuất (trạng thái ở `core/sources-core.md` mục 7.2) | Người giữ kit, người soát | Người giữ kit (bản gốc) |

- Tên biên bản soát: `review-kit-<phiên bản>-<vai>.md`, vai là `qa` hoặc `pm`, vd `review-kit-v0.1-qa.md`; lượt 2 thêm `-r2` (`review-kit-v0.1-qa-r2.md`, `trial-kickoff-v0.1-r2.md`); bảng xử lý: `response-kit-<phiên bản>.md`; bản lưu: `<loại>-<phiên bản>.md`.

## Liên hệ với thư mục khác

- [tools/check-kit.mjs](../tools/check-kit.mjs) chạy trước; biên bản chỉ soát phần máy không kiểm được. Thư mục này là biên bản giữ nguyên, máy bỏ qua khi kiểm mã trỏ tới, số liệu, tên cũ (K6, K8, K10, K18, K19).
- [CHANGELOG.md](../CHANGELOG.md) của phiên bản trỏ tới biên bản soát và bảng xử lý; [BACKLOG.md](../BACKLOG.md) nhận mục soát đề xuất để sau.
- Định nghĩa mức phát hiện và luật lượt 2: [pipeline-principles-core.md](../core/pipeline-principles-core.md) mục 4.2; nghĩa và trạng thái các mã soát: [sources-core.md](../core/sources-core.md) mục 7.

## Nguồn

- Thư mục `reviews/` ở gốc kit: hướng dẫn hợp nhất v0.1 của PM mục 1.2, 6.1; quy ước README: quyết định chủ kit 22.
- Bản lưu quyết định, hướng dẫn, đề xuất: soát PM v0.1 phát hiện 1 (lưu để không mất khi thư mục làm việc bị xoá).
