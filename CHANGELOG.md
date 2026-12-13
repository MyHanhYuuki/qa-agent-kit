# Lịch sử phiên bản qa-agent-kit

Mỗi phiên bản ghi phần thêm, sửa, bỏ theo mã, số liệu đếm bằng script, nguồn bài học và mã đề xuất đã nhận.

- **Phiên bản hiện tại**: v0.1.0
- **Cách đánh số**: số vá (v0.1.1): câu chữ, bài học, Khuyến nghị; số phụ (v0.2): topic, agent, hợp đồng pipeline; v1.0: mở được đồ án trên hệ thống thứ hai
- **Số liệu**: đếm bằng `node tools/check-kit.mjs --stats` (K8 so bảng)
- **Việc để sau**: [BACKLOG.md](BACKLOG.md)

## v0.1.0 (2026-12-13)

Hợp nhất bản gom nguyên văn (commit mốc `ccf6531`) thành kit có mã, nguồn, hiệu lực từng quy tắc, README từng thư mục và máy kiểm; sửa theo ba lượt soát (QA, PM, thử copy) ở mục "Sửa sau soát". Tag `kit-v0.1.0` đặt sau khi người dùng duyệt.

- Biên bản soát: [reviews/review-kit-v0.1-qa.md](reviews/review-kit-v0.1-qa.md), [reviews/review-kit-v0.1-pm.md](reviews/review-kit-v0.1-pm.md), [reviews/trial-kickoff-v0.1.md](reviews/trial-kickoff-v0.1.md); bảng xử lý từng phát hiện: [reviews/response-kit-v0.1.md](reviews/response-kit-v0.1.md).

### Số liệu

| Mục | Số | Dải mã, ghi chú |
|---|---|---|
| Quy tắc core | 46 | `C-01` → `C-46` |
| Quy tắc topic web-api-playwright | 38 | `PW-01` → `PW-38` (`PW-28` → `PW-38` là Khuyến nghị từ nguồn ngoài) |
| Bài học core | 19 | `LC-01` → `LC-19` |
| Bài học topic web-api-playwright | 15 | `LPW-01` → `LPW-15` |
| Mục checklist mở và đóng đồ án | 25 | `CK-KICKOFF-01` → `17`, `CK-CLOSE-01` → `08` |
| Mục checklist của qa-reviewer | 87 | 14 họ, bảng dưới (74 trước đợt sửa sau soát) |
| Họ mã checklist của qa-reviewer | 14 | PLAN, REQ, TD, HITL, TI, SG, EXEC, HEAL, DEF, API, RT, FINAL, CR, CI |
| Mục checklist họ `CK-PLAN` | 4 | kế hoạch test (mới sau soát) |
| Mục checklist họ `CK-REQ` | 3 | phân tích requirement |
| Mục checklist họ `CK-TD` | 10 | test-design |
| Mục checklist họ `CK-HITL` | 3 | phiếu HITL |
| Mục checklist họ `CK-TI` | 9 | test-impl |
| Mục checklist họ `CK-SG` | 14 | script-gen-playwright |
| Mục checklist họ `CK-EXEC` | 11 | executor-playwright |
| Mục checklist họ `CK-HEAL` | 4 | healer-playwright |
| Mục checklist họ `CK-DEF` | 8 | bug-reporter, RTM |
| Mục checklist họ `CK-API` | 9 | test API |
| Mục checklist họ `CK-RT` | 4 | test lại và hồi quy (mới sau soát) |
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
- **Quản trị**: `tools/check-kit.mjs` (K1 → K21), `BACKLOG.md`, thư mục `reviews/`; `core/sources-core.md` mục 6 (quyết định chủ kit 1–22), mục 7 (mã soát và đề xuất).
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

### Sửa sau soát

Theo `reviews/response-kit-v0.1.md` (một dòng mỗi phát hiện); mã ở `core/sources-core.md` mục 7.3.

- **RTM** (SQ-A01, Nghiêm trọng; ADD-24 nhận ở v0.1.0, BL-03): `build-rtm.mjs` lấy lần chạy full mới nhất, gộp tập con mới hơn theo từng TC (lần mới nhất thắng, cột "Lần chạy"), không để tập con `-g` làm TC khác thành "Not run"; lỗi môi trường ghi Blocked; báo Lỗi, exit 1 khi chưa có lần chạy full hoặc `code_hash` của code test lệch (C-05); bug `Fixed` / `Retest` vẫn đang mở (SQ-A05); đọc nhãn `run-results/labels.json` (SQ-A06); so kết quả lần chạy evidence (SQ-A03); so số test với TC `automatable` (SQ-D06). Script mới `scripts/lib/run-summary.mjs`; `run-tests.mjs`, `run-evidence.mjs` ghi `commit`, `code_hash`, `env_error`, trace; `run-evidence.mjs` ghi `run-results/evidence-*.json`; `run-stability.mjs` dùng giờ UTC, giữ trace (SQ-C06, SQ-D03). Chạy thử trên bộ dữ liệu giả lập 4 tình huống.
- **Hồi quy** (SQ-D01, Nghiêm trọng): pipeline mục 9 chọn bộ hồi quy bằng phân tích ảnh hưởng của bản sửa trên sản phẩm (CTFL v4.0.1 mục 2.2.3); người duyệt duyệt bộ hồi quy; họ checklist mới CK-RT.
- **Quy trình** (QA Lớn): bug đã biết chưa có report qua HITL #3 và bước 6 (SQ-A02); lần chạy chính thức và soát sau khi đổi code test sau HITL #3 (SQ-A04, CK-DEF-08); thẻ "Chốt flaky" có người làm và đường ra, chỉ gắn flaky khi có bằng chứng phía test (SQ-E01, SQ-D02, PW-21); tiêu chí kết luận Đạt / Cần sửa / Phải làm lại (SQ-E02); soát TC sửa expected trên đường quyết định 11 (SQ-E03, CK-TI-09); bảng chạy tiếp đọc mốc cổng có commit, thêm dòng trạng thái (SQ-E04); duyệt một phần ở HITL #3 (SQ-E05); TC làm tay trong định nghĩa xong (SQ-B01); khuôn `triage.md` đủ mục (SQ-B03); họ CK-PLAN, CK-EXEC-09 → 11 (SQ-B02); một bảng severity / priority ở C-16 (SQ-C01); công cụ agent khớp việc: test-design có Bash, executor-playwright có công cụ trình duyệt tối thiểu (SQ-C02); lint chặn `test.fixme()` và `.nth()` (SQ-D04, SQ-C04).
- **Quản trị, điều hướng** (PM Lớn): `sources-core.md` mục 6, 7 và K19; bản lưu quyết định, hướng dẫn, đề xuất ở `reviews/` (SP-01); lần thử copy và 10 câu kiểm hiểu lưu ở `reviews/trial-kickoff-v0.1.md` (SP-02); khung `CLAUDE.md` và `AGENTS.md` trỏ bản đồ, BL-22 đã nhận (SP-04); bản đồ có bảng "Tra nhanh" và thứ tự hiệu lực rules → pipeline → orchestrator → agent (`rules-core.md` mục 1; ST-13).
- **Máy kiểm**: `check-kit.mjs` thêm `--help`, `--project=<thư mục đồ án>` (K21), K19, K20; K11 đo thân bài, BL-14 đã nhận (SP-15); K13 chuẩn hoá thêm (SP-16); K14 nhận `classDiagram` (SP-13); K17 so hai bảng copy (SP-05); K9 so khung CSV (SQ-B05); cờ lạ báo lỗi. `check-docs.mjs` không dừng khi chưa có `qa-runs/` (ST-01) và kiểm dòng tiêu đề CSV (SQ-B05).
- **Nhỏ**: mở đầu `rules-core.md`, `kickoff-checklist-core.md` (SP-12); nơi lưu báo cáo và review hoàn tất của đợt ở cấp repo (SP-11); `example-test-plan-web-api-playwright.md` thay tên tài khoản bằng vai "QA lead" (SP-18); dòng văn xuôi dài tách thành danh sách (SP-14); trial ST-01 → ST-20; QA SQ-B04, SQ-C03 → SQ-C09, SQ-D05, SQ-E06; mã review cũ trong chú thích code mẫu (ST-10).
- **Hoãn mới**: BL-23 (chuẩn bị đa topic, SP-17), BL-24 (máy kiểm sơ đồ khớp bảng bước); SP-19 ghi vào BL-17.
- **Định nghĩa xong (hướng dẫn PM mục 6.4)**: mục 4 đạt sau đợt sửa (bản copy giả lập 49 file: `check-kit --project` 0 Lỗi 0 Cảnh báo, máy kiểm tài liệu của đồ án 0 lỗi 0 cảnh báo; 10 câu kiểm hiểu đã trả lời trên bản `9345509`, mọi chỗ lệch đã sửa, cần hỏi lại một agent mới trên bản sửa); mục 5 chờ qa-reviewer kiểm lại lượt 2; mục 7 chờ người dùng.

### Bỏ

- File `build-spec-<topic>.md` của bản gom (trùng nội dung 5 file; bảng "mục nguồn → file đích" chuyển sang `sources-core.md` mục 2).
- File HTML của sơ đồ pipeline (quyết định chủ kit 12); Mermaid trong md là nguồn chuẩn duy nhất.
- Bảng L1–L21 trong qa-reviewer (thành mã `LC-` / `LPW-`); tiêu đề khung "Nguồn A1 / B1"; emoji trang trí.

### Nguồn bài học

- Đồ án mẫu Playwright + TypeScript (nguồn P, commit `867d71c`): 5 feature, 231 test case, 57 bug, nhật ký AI #1–#24, bảng L1–L21 của qa-reviewer.
- Bản yêu cầu dựng hệ thống QA của đồ án học trước đó (nguồn L, commit `bfdb6e8`): R1–R31.

### Để sau

- Đề xuất hoãn, bác và việc còn lại của v0.1 (ADD-01, ADD-09, TPL-04, AGT-02, agent project-manager / approval-advisor, sinh HTML từ Mermaid, RTM loại test `@mock`, chuẩn bị đa topic…): [BACKLOG.md](BACKLOG.md).
