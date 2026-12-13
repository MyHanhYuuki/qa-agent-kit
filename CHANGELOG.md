# Lịch sử phiên bản qa-agent-kit

Mỗi phiên bản ghi phần thêm, sửa, bỏ theo mã, số liệu đếm bằng script, nguồn bài học và mã đề xuất đã nhận.

- **Phiên bản hiện tại**: v0.1.0
- **Cách đánh số**: số vá (v0.1.1): câu chữ, bài học, Khuyến nghị; số phụ (v0.2): topic, agent, hợp đồng pipeline; v1.0: mở được đồ án trên hệ thống thứ hai
- **Số liệu**: đếm bằng `node tools/check-kit.mjs --stats` (K8 so bảng)
- **Việc để sau**: [BACKLOG.md](BACKLOG.md)

## v0.1.0 (2026-12-13)

Hợp nhất bản gom nguyên văn (commit mốc `ccf6531`) thành kit có mã, nguồn, hiệu lực từng quy tắc, README từng thư mục và máy kiểm. Tag `kit-v0.1.0` đặt sau khi người dùng duyệt.

### Số liệu

| Mục | Số | Dải mã, ghi chú |
|---|---|---|
| Quy tắc core | 46 | `C-01` → `C-46` |
| Quy tắc topic web-api-playwright | 38 | `PW-01` → `PW-38` (`PW-28` → `PW-38` là Khuyến nghị từ nguồn ngoài) |
| Bài học core | 19 | `LC-01` → `LC-19` |
| Bài học topic web-api-playwright | 15 | `LPW-01` → `LPW-15` |
| Mục checklist mở và đóng đồ án | 25 | `CK-KICKOFF-01` → `17`, `CK-CLOSE-01` → `08` |
| Mục checklist của qa-reviewer | 74 | 12 họ, bảng dưới |
| Họ mã checklist của qa-reviewer | 12 | REQ, TD, HITL, TI, SG, EXEC, HEAL, DEF, API, FINAL, CR, CI |
| Mục checklist họ `CK-REQ` | 3 | phân tích requirement |
| Mục checklist họ `CK-TD` | 10 | test-design |
| Mục checklist họ `CK-HITL` | 3 | phiếu HITL |
| Mục checklist họ `CK-TI` | 8 | test-impl |
| Mục checklist họ `CK-SG` | 14 | script-gen-playwright |
| Mục checklist họ `CK-EXEC` | 8 | executor-playwright |
| Mục checklist họ `CK-HEAL` | 4 | healer-playwright |
| Mục checklist họ `CK-DEF` | 7 | bug-reporter, RTM |
| Mục checklist họ `CK-API` | 9 | test API |
| Mục checklist họ `CK-FINAL` | 4 | review cuối |
| Mục checklist họ `CK-CR` | 3 | báo cáo hoàn tất |
| Mục checklist họ `CK-CI` | 1 | thay đổi workflow CI |
| Dòng sổ xung đột | 36 | `sources-core.md` mục 3 |
| Agent | 7 | 6 agent theo bước + qa-reviewer |
| Lệnh điều phối | 1 | `/qa-orchestrator` |
| Sơ đồ Mermaid | 18 | trong file md; không có bản HTML |

### Thêm

- **core** (10 file): `rules-core.md`, `pipeline-principles-core.md`, `lessons-learned-core.md`, `doc-standard-core.md`, `glossary-core.md`, mới `sources-core.md`, `kickoff-checklist-core.md`, `template-test-plan-core.md`, `template-test-completion-report-core.md`, `template-qa-kit-map-core.md` (khung bản đồ `docs/qa-kit/README.md` của đồ án).
- **topic `web-api-playwright`**: pipeline `[0]` → `[9]` (bảng vai, HITL, bảng chạy tiếp, luồng test lại, hoàn tất đợt test), mới `glossary-web-api-playwright.md`, `template-requirement-web-api-playwright.md`; tooling có khuôn CSV duy nhất và mục "Code mẫu: việc cần chỉnh".
- **agent**: khối `## Phạm vi sử dụng` (có nhãn **Tra mã**) và `## Vai trò` ở 7 agent; nhãn `env-issue`, `spec-gap` ở executor-playwright (Khuyến nghị); checklist qa-reviewer có mã `CK-<bước>-nn`; review sau mỗi vòng healer, `review-completion.md` cho bước `[9]`.
- **README từng thư mục** (quyết định chủ kit 22): `agents/`, `commands/`, `core/`, `topics/`, `topics/web-api-playwright/`, `starter/`, `tools/`, `reviews/`; khi copy đổi tên thành `docs/qa-kit/readme-*.md`.
- **Quản trị**: `tools/check-kit.mjs` (K1 → K18), `BACKLOG.md`, thư mục `reviews/`.
- **Đề xuất bổ sung đã nhận** (theo soát QA, quyết định chủ kit 6; hiệu lực Khuyến nghị): ADD-02 → ADD-08, ADD-10 → ADD-23 (ADD-13 gộp vào ADD-21, ADD-17 một phần), ADD-25 → ADD-35, TPL-01 → TPL-03, AGT-01 (không thêm agent). Đích từng mã: `sources-core.md` mục 2.6.

### Sửa

- **Hệ mã**: `C-`, `PW-`, `LC-`, `LPW-`, `CK-<bước>-`; mã gốc (R1–R31, lời dặn, ai-log #n, L1–L21) ghi ở dòng **Nguồn** của từng khối; bảng đối chiếu ở `sources-core.md` mục 2.
- **Tên**: topic đổi tên theo quy ước `<đối tượng>-<công cụ>` (tên cũ ghi ở `sources-core.md` sổ xung đột dòng 36); agent gắn công cụ đổi thành `script-gen-playwright`, `executor-playwright`, `healer-playwright` (quyết định chủ kit 7, 18).
- **Mức phát hiện** viết bằng chữ: Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ; kết luận review: Đạt, Cần sửa, Phải làm lại (quyết định chủ kit 8).
- **Luật**: lượt review 2 chỉ khi còn Nghiêm trọng hoặc Lớn; luật trước lần chạy chính thức; bug bị bác ở HITL #3 vì expected sai đi qua test-impl và HITL #2 thu nhỏ (quyết định chủ kit 9, 10, 11).
- **Hiệu lực**: mỗi quy tắc ghi Bắt buộc (nguồn P, L, K) hoặc Khuyến nghị (nguồn A, O, đề xuất chưa chốt).
- **Thuật ngữ** tách hai tầng: core và topic.
- **Link** viết theo bản copy (`docs/qa-kit/` phẳng; agent ghi `docs/qa-kit/<file>`, không làm link); `doc-standard-core.md` thêm mục 14 (README thư mục), lục giác cho rẽ nhánh do agent / script quyết.
- **Code mẫu**: chú thích trỏ `executor-playwright` thay tên agent cũ.

### Bỏ

- File `build-spec-<topic>.md` của bản gom (trùng nội dung 5 file; bảng "mục nguồn → file đích" chuyển sang `sources-core.md` mục 2).
- File HTML của sơ đồ pipeline (quyết định chủ kit 12); Mermaid trong md là nguồn chuẩn duy nhất.
- Bảng L1–L21 trong qa-reviewer (thành mã `LC-` / `LPW-`); tiêu đề khung "Nguồn A1 / B1"; emoji trang trí.

### Nguồn bài học

- Đồ án mẫu Playwright + TypeScript (nguồn P, commit `867d71c`): 5 feature, 231 test case, 57 bug, nhật ký AI #1–#24, bảng L1–L21 của qa-reviewer.
- Bản yêu cầu dựng hệ thống QA của đồ án học trước đó (nguồn L, commit `bfdb6e8`): R1–R31.

### Để sau

- Đề xuất hoãn, bác và việc còn lại của v0.1 (ADD-01, ADD-09, ADD-24, TPL-04, AGT-02, agent project-manager / approval-advisor, sinh HTML từ Mermaid, RTM loại test `@mock`…): [BACKLOG.md](BACKLOG.md).
