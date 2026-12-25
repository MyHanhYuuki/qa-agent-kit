# Biên bản soát kit (reviews)

Biên bản soát kit, bảng xử lý phát hiện, lần thử copy và bản lưu tài liệu của đợt hợp nhất.

- **Nội dung**: soát theo phiên bản và vai (v0.1 → v0.3); bản lưu của v0.1 và v0.2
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
| `guide-v0.2-pm.md` | Bản lưu hướng dẫn đợt 7 (trước khi viết 5 topic v0.2) của project-manager, mã `PM-20261213-n` | Tra khuôn topic, dàn ý từng topic, mô hình agent đa topic, kế hoạch cụm 8-0 → 8e | Người giữ kit, người viết cụm v0.2 | project-manager (bản gốc) |
| `guide-v0.2-qa.md` | Bản lưu hướng dẫn đợt 7 của qa-reviewer: hoạt động ISTQB, kỹ thuật, oracle, quy tắc, bài học, mục CK đề xuất, luật an toàn S-1 → S-9, đề xuất core K-01 → K-12 | Tra nội dung quy trình kiểm thử của từng topic v0.2 | Người giữ kit, người viết cụm v0.2 | qa-reviewer (bản gốc) |
| `guide-merge-v0.2.md` | Bản lưu bản gộp hai hướng dẫn đợt 7: điểm chung, điểm khác đã chốt G-01 → G-13, bảng cổng theo topic, việc của cụm 8-0 | Đọc trước khi viết một cụm v0.2 | Người giữ kit, người viết cụm v0.2 | Người giữ kit (bản gốc) |
| `review-guide-merge-v0.2-pm.md` | Bản lưu lượt soát duy nhất của bản gộp v0.2 (project-manager), mã `PM-M-nn`; bản gộp đã sửa đủ, bảng đối chiếu ở cuối bản gộp | Tra lý do của một dòng trong bản gộp | Người giữ kit, người soát | project-manager (bản gốc) |
| `decisions-v0.2.md` | Bản lưu quyết định 24 → 29 của đợt v0.2 (chủ kit uỷ quyền project-manager quyết) | Tra lý do gốc của "quyết định chủ kit n" từ 24 (tóm tắt ở `core/sources-core.md` mục 6) | Người giữ kit, người soát | project-manager (bản gốc) |
| `proposal-intake-v0.2-pm.md` | Bản lưu đề xuất bước tiếp nhận `[0a]`, agent `intake`, HITL #0 của project-manager (chủ kit chốt ở quyết định 30 → 32) | Tra lý do gốc của HITL #0, `template-intake-core.md`, C-50 | Người giữ kit, người viết cụm v0.2 | project-manager (bản gốc) |
| `review-kit-v0.2-8-0.md` | Bản lưu lượt soát duy nhất của cụm 8-0 (project-manager và qa-reviewer, một lượt), mã `R8-01` → `R8-23`, đối chiếu KIT-GAP của lần chạy thử; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của chặn đích `scheme://host:cổng`, HITL #0 bổ sung, ngân sách khám phá, K25 | Người giữ kit, người viết cụm v0.2 | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `trial-kickoff-v0.2-8-0.md` | Bản lưu rút gọn lần chạy thử kickoff của cụm 8-0 trên Toolshop cục bộ tới HITL #1: các bước, hai lần dừng, 4 bẫy cài sẵn, số request, KIT-GAP | Bằng chứng của `review-kit-v0.2-8-0.md`; khi viết kịch bản chạy thử của cụm sau | Người giữ kit, người viết cụm v0.2 | Agent mới chưa đọc kit (bản gốc); người giữ kit (rút gọn) |
| `review-kit-v0.2-lessons-w.md` | Lượt soát 1 (project-manager và qa-reviewer, một lượt) của hai đợt đưa bài học đồ án W về kit, mã `RW-01` → `RW-11`; bảng "Xử lý sau review" của vòng sửa ở cuối | Tra lý do của nhãn phiên bản kit, bảng "Cổng ủy quyền", phạm vi PW-20, quyết định chủ kit 33, 34 | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.2-8a.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của cụm 8a, topic `security-web-api`, mã `R8A-01` → `R8A-15`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của đường dẫn spec `tests/specs/`, thứ tự quét hai phần của `[4z]`, kiểm server trong tài liệu OpenAPI, xoá container khi hết giờ | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.2-lessons-s.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của đợt đưa bài học đồ án S về kit, mã `RS-01` → `RS-10`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của luồng sửa expected lộ ở lần chạy thử, mốc `Chốt HITL #1 (bổ sung n)`, trường `passiveRules` của `run.json`, mốc của ca hiệu chuẩn | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.2-8b.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của cụm 8b, topic `performance-k6`, mã `R8B-01` → `R8B-14`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của luật lần chạy hợp lệ của `build-slo`, threshold an toàn của tải thật, cổng trong `run-k6 --official`, mạng `internal` của k6, feature khung bước 0 | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.2-lessons-h.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của đợt đưa bài học đồ án H về kit, mã `RH-01` → `RH-07`, đối chiếu bài học H1 → H18 và lần chạy k6 thật (smoke nháp, soak nháp 45 s); bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của đọc log ứng dụng theo luồng, câu hỏi HITL #3 cho kết cục quan sát của stress, spike (`--decide` của `build-slo`), kiểm gộp lượt 2 | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.2-8c.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của cụm 8c, topic `database-sql`, mã `R8C-01` → `R8C-14`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của RTM gộp mọi test và mọi lần chạy, đối chứng âm đọc `casebook.md`, môi trường của pytest không có mật khẩu quản trị, dấu vân tay danh mục, lệnh khám phá | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.2-8c-d.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của đợt bài học đồ án D, topic `database-sql`, mã `RD-01` → `RD-12`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của đối chứng trên dữ liệu sửa tạm luôn đỏ, lệnh psql của `repro.sql`, bảng Cổng ủy quyền, chỗ hỏng của `compare_draft.py` | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.3-9a.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của cụm 9a, topic `api-contract-pact`, mã `R9A-01` → `R9A-16`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của kết cục khi consumer đỏ, gác `can-i-deploy` theo pact đã khai báo, cảnh báo phạm vi code mẫu, đích chỉ loopback | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.3-lessons-9a.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của đợt đưa bài học đồ án C về topic `api-contract-pact`, mã `RL9A-01` → `RL9A-07`, đối chiếu bài học 1 → 13 và lần chạy thật trên bản copy mới; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của `record-deployment` theo pact của lần chạy, luật CC-13 thân rỗng, thử lại 429 khi tải nguồn, K21 bộ mẫu gỡ trọn | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.3-lessons-9b.md` | Lượt soát duy nhất (project-manager và qa-reviewer, một lượt) của đợt đưa bài học đồ án F về topic `api-fuzzing-schemathesis`, mã `RL9B-01` → `RL9B-07`, đối chiếu bài học 1 → 13; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của cách chạy lần nháp bằng root trên runner, `--user` của container, kết luận AC khi còn bug mở, gỡ trang HTML khỏi cassette công bố | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |
| `review-kit-v0.3-9b.md` | Lượt soát duy nhất (qa-reviewer soát code mẫu, project-manager soát tài liệu, một lượt) của cụm 9b, topic `api-fuzzing-schemathesis`, mã `QA9B-01` → `QA9B-13`, `PM9B-01` → `PM9B-13`; bảng "Xử lý sau review" của vòng sửa duy nhất ở cuối | Tra lý do của phạm vi thuộc tính và phạm vi triage theo quyết định chủ kit 47, hiệu lực FZ-03, công bố báo cáo chỉ khi lần chính thức hợp lệ | Người giữ kit, người soát | project-manager, qa-reviewer (bản gốc); người giữ kit (bảng xử lý) |

- Tên biên bản soát: `review-kit-<phiên bản>-<vai>.md`, vai là `qa` hoặc `pm`, vd `review-kit-v0.1-qa.md`; lượt 2 thêm `-r2` (`review-kit-v0.1-qa-r2.md`, `trial-kickoff-v0.1-r2.md`); soát chung hai vai của một cụm: `review-kit-<phiên bản>-<cụm>.md`, chạy thử của cụm: `trial-kickoff-<phiên bản>-<cụm>.md`; bảng xử lý: `response-kit-<phiên bản>.md`; bản lưu: `<loại>-<phiên bản>.md`.

## Liên hệ với thư mục khác

- [tools/check-kit.mjs](../tools/check-kit.mjs) chạy trước; biên bản chỉ soát phần máy không kiểm được. Thư mục này là biên bản giữ nguyên, máy bỏ qua khi kiểm mã trỏ tới, số liệu, tên cũ (K6, K8, K10, K18, K19).
- [CHANGELOG.md](../CHANGELOG.md) của phiên bản trỏ tới biên bản soát và bảng xử lý; [BACKLOG.md](../BACKLOG.md) nhận mục soát đề xuất để sau.
- Định nghĩa mức phát hiện và luật lượt 2: [pipeline-principles-core.md](../core/pipeline-principles-core.md) mục 4.2; nghĩa và trạng thái các mã soát: [sources-core.md](../core/sources-core.md) mục 7.

## Nguồn

- Thư mục `reviews/` ở gốc kit: hướng dẫn hợp nhất v0.1 của PM mục 1.2, 6.1; quy ước README: quyết định chủ kit 22.
- Bản lưu quyết định, hướng dẫn, đề xuất: soát PM v0.1 phát hiện 1 (lưu để không mất khi thư mục làm việc bị xoá).
