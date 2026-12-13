# Xử lý phát hiện soát kit v0.1

Xử lý từng phát hiện của soát QA, PM và lần thử copy kit v0.1, hai lượt: sửa ở đâu, hoãn vào đâu.

- **Ngày · Phiên bản soát**: 2026-12-13 · `9345509` (lượt 1), `fa0adb6` (lượt 2)
- **Trạng thái**: lượt 2 đã sửa hết Lớn; chờ kiểm lại và người dùng duyệt
- **Số phát hiện**: lượt 1: QA 32, PM 19, thử 20; lượt 2: QA 17, PM 11, thử 14
- **Máy kiểm**: Lỗi 0, Cảnh báo 2; Mermaid 18/18

## Trạng thái chung

- Hai phát hiện Nghiêm trọng của QA đã sửa ở code mẫu và tài liệu: RTM chọn đúng lần chạy (SQ-A01), hồi quy chọn bằng phân tích ảnh hưởng của bản sửa và có người duyệt (SQ-D01).
- Ba phát hiện Lớn của PM đã sửa: quyết định chủ kit và mã soát có định nghĩa (`core/sources-core.md` mục 6, 7; K19), bằng chứng DoD mục 4 (`reviews/trial-kickoff-v0.1.md`), bản đồ đồ án có đường vào và có chỉ mục chủ đề.
- Còn phải làm trước tag: qa-reviewer kiểm lại lượt 2 phần đã sửa (còn Lớn ở lượt 1 nên bắt buộc theo luật lượt 2); nên cho một agent mới hỏi lại 10 câu kiểm hiểu trên bản sửa; người dùng duyệt commit.
- Mã trong bảng: `SQ-<nhóm>nn` = mã `A-01` → `E-06` của soát QA; `SP-nn` = phát hiện 1 → 19 của soát PM; `ST-nn` = điểm của lần thử copy (bảng mã ở cuối `trial-kickoff-v0.1.md`). Nghĩa từng mã: `core/sources-core.md` mục 7.3.

## Soát QA (`review-kit-v0.1-qa.md`)

| Mã | Mức | Đã làm | File, mục | Trạng thái |
|---|---|---|---|---|
| SQ-A01 | Nghiêm trọng | RTM lấy lần chạy full mới nhất làm gốc, gộp tập con mới hơn theo từng TC (lần mới nhất thắng), cột "Lần chạy"; tập con `-g` không làm TC khác thành Not run; lỗi môi trường ghi "Blocked (môi trường)"; chưa có lần chạy full hoặc `code_hash` lệch thì mục "Lỗi" và exit 1. Lần chạy ghi `commit`, `code_hash` (ADD-24 nhận, BL-03 đóng) | `starter/scripts/build-rtm.mjs`, `lib/run-summary.mjs`, `run-tests.mjs`; `tooling-web-api-playwright.md` mục 4; pipeline bước 7; C-05; CK-DEF-07; orchestrator Bước 7 | Đã sửa; chạy thử bộ dữ liệu giả lập (mục "Kiểm chứng") |
| SQ-A02 | Lớn | Bug đã biết chưa có trong `defects.md` vào HITL #3 rồi bước 6, cả khi không có bug mới; sơ đồ 2.1, 2.2, bảng chạy tiếp, orchestrator; RTM cảnh báo cả khi chưa có `defects.md`; cột "Đã có trong defects.md?" trong khuôn triage | pipeline bước 4, mục 2, 5.1, 6.1, 8.2; orchestrator Bước 4, Resume; executor-playwright khuôn triage; `build-rtm.mjs` | Đã sửa |
| SQ-A03 | Lớn | `run-evidence.mjs` ghi `run-results/evidence-*.json` cùng schema; RTM so với kết quả RTM dùng và cảnh báo khi khác hoặc evidence chụp trên code cũ; CK-EXEC-09 | `run-evidence.mjs`; `build-rtm.mjs`; tooling mục 4; qa-reviewer CK-EXEC-09 | Đã sửa |
| SQ-A04 | Lớn | Sau mỗi lần đánh dấu / gỡ bug: typecheck, lint → executor `test:run --official -g` → qa-reviewer soát trong `review-defects.md` (CK-DEF-08, CK-SG-06, CK-SG-11); RTM báo Lỗi nếu thiếu lần chạy này | pipeline bước 6, mục 9; orchestrator Bước 6, test lại; script-gen-playwright "Khi orchestrator gọi lại"; CK-DEF-08 | Đã sửa |
| SQ-A05 | Lớn | Chỉ `Closed`, `Rejected`, `Duplicate` là không mở; `Fixed` / `Retest` là "chờ test xác nhận"; `Deferred` dòng riêng; DoD nhóm 2 định nghĩa "đang mở" | `build-rtm.mjs`; bug-reporter mục 4; pipeline mục 11; khung kế hoạch mục 7 | Đã sửa |
| SQ-A06 | Lớn | executor-playwright ghi `run-results/labels.json`; RTM hiện Flaky, Blocked, "Lỗi code test", "Cần sửa tay" theo nhãn của đúng lần chạy; câu "RTM nhận ra flaky" viết lại | `build-rtm.mjs`; executor-playwright mục Output, Phase 1; tooling mục 4; BL-05 nhận một phần | Đã sửa |
| SQ-B01 | Lớn | DoD nhóm 1 và khung kế hoạch mục 7: mọi TC `manual-only` / `semi-auto` có kết quả, M2 / M7 có người duyệt xác nhận | pipeline mục 11; `template-test-plan-core.md` mục 7 | Đã sửa |
| SQ-B02 | Lớn | Thêm CK-PLAN-01 → 04, CK-RT-01 → 04, CK-EXEC-09 → 11 (evidence, test tay, Phase 0), CK-DEF-08 (code đánh dấu bug), CK-TI-09 (sửa expected); đếm lại bằng `--stats` (87 mục, 14 họ) | qa-reviewer mục 5; `CHANGELOG.md` | Đã sửa |
| SQ-B03 | Lớn | Khuôn `triage.md` thêm dòng theo TC (C-13), mục "Lỗi code test đã sửa", "Chạy tay", "needs-manual-fix", "Quyết định HITL #3"; cột bằng chứng nguyên nhân của flaky | executor-playwright mục Output | Đã sửa |
| SQ-B04 | Nhỏ | Khuôn `defects.md` thêm ngày thấy lỗi, người báo (vai), bản build / phiên bản, phiên bản trình duyệt | bug-reporter mục 4b | Đã sửa |
| SQ-B05 | Nhỏ | `check-docs.mjs` so dòng tiêu đề CSV với khuôn; `check-kit` K9 so khung CSV trong agent với tooling mục 5 | `check-docs.mjs` kiểm 3; `tools/check-kit.mjs` K9 | Đã sửa |
| SQ-C01 | Lớn | C-16 là bảng tiêu chí duy nhất (thêm bảng severity 4 mức); bug-reporter mục 3 bỏ bảng và thang P4, trỏ C-16; khung kế hoạch, khung báo cáo trỏ C-16; `Deferred` thay P4 | `rules-core.md` C-16; bug-reporter mục 3; `template-test-plan-core.md` mục 5.1; `template-test-completion-report-core.md` mục 4 | Đã sửa |
| SQ-C02 | Lớn | test-design có Bash (chỉ script khám phá, thư mục nháp); executor-playwright có 7 công cụ trình duyệt tối thiểu cho test tay (không `browser_evaluate`); kết quả M2, M7 là đề xuất, người duyệt xác nhận; bảng `mcp` mục 3 sửa cùng lúc | agent test-design, executor-playwright (`tools:`); `mcp-web-api-playwright.md` mục 3; `agents/README.md`; pipeline mục 3 | Đã sửa |
| SQ-C03 | Nhỏ | "Chạy lại 2 lần (`--repeat-each=2`)", 2/2 pass mới xét flaky | PW-21; executor-playwright `flaky` | Đã sửa |
| SQ-C04 | Nhỏ | `playwright/no-nth-methods` thành `error`, ngoại lệ bằng `eslint-disable-next-line … -- <lý do>`; PW-01 "Kiểm bằng" ghi rõ | `starter/eslint.config.mjs`; PW-01 | Đã sửa |
| SQ-C05 | Nhỏ | Quyền ghi của test-impl thêm file phân tích khi có biến thể mới, liệt kê trong mục "Thay đổi" của review; câu `notes` orchestrator ghi vào phạm vi CK-DEF-08 | agent test-impl; CK-TI-09, CK-DEF-08; `agents/README.md` | Đã sửa |
| SQ-C06 | Nhỏ | `run-stability.mjs` dùng giờ UTC, ghi giây (hàm chung `runIdOf`) | `run-stability.mjs`, `lib/run-summary.mjs`; tooling mục 4 | Đã sửa |
| SQ-C07 | Nhỏ | DoD: bug chưa đóng có TC fail đúng assertion; bug đã đóng có TC pass sau khi gỡ đánh dấu | pipeline mục 11; khung kế hoạch mục 7 | Đã sửa |
| SQ-C08 | Nhỏ | LC-04 bỏ "L1:", "L7:", trỏ C-06, C-03, C-05 | `lessons-learned-core.md` mục 1 | Đã sửa |
| SQ-C09 | Nhỏ | API9 gọi "quản lý danh mục API (host, phiên bản, endpoint cũ)" ở PW-37 và BACKLOG | PW-37; BL-06 | Đã sửa |
| SQ-D01 | Nghiêm trọng | Hồi quy chọn bằng phân tích ảnh hưởng của bản sửa trên sản phẩm (CTFL v4.0.1 mục 2.2.3): vùng, AC của bug, ghi chú sửa hoặc PR của dev (hỏi một lần qua `q-and-a.md`), rủi ro; bảng theo diff chỉ khi code test đổi; người duyệt duyệt bộ hồi quy (mục "Kế hoạch test lại" của `triage.md`); sơ đồ mục 9 thêm cổng | pipeline mục 9, 6.2; orchestrator "Test lại"; CK-RT-01; `sources-core.md` 2.6 (ADD-25) | Đã sửa |
| SQ-D02 | Lớn | Chỉ gắn flaky khi có bằng chứng phía test; chưa loại được nguyên nhân sản phẩm thì real-bug x/N, HITL #3; danh sách flaky luôn có trong phiếu HITL #3 | PW-21; executor-playwright; pipeline mục 5.1, 6.1; CK-EXEC-03 | Đã sửa |
| SQ-D03 | Lớn | Lần chạy chính thức và chạy lặp dùng `--trace=retain-on-failure`; trường `trace` trong file kết quả; trace là dữ liệu nhạy cảm (C-42) | `run-tests.mjs`, `run-stability.mjs`, `lib/run-summary.mjs`; executor-playwright; tooling mục 4 | Đã sửa |
| SQ-D04 | Lớn | `no-skipped-test` thêm `disallowFixme: true`; đã chạy lint thử với eslint-plugin-playwright 2.12.2: thiếu tùy chọn thì `test.fixme()` lọt, có thì bị bắt | `starter/eslint.config.mjs`; PW-07 | Đã sửa |
| SQ-D05 | Nhỏ | DoD "CI xanh và 0 test flaky trong báo cáo CI"; CK-EXEC-05 đọc số flaky của CI | pipeline mục 11; khung kế hoạch mục 7; CK-EXEC-05 | Đã sửa |
| SQ-D06 | Nhỏ | RTM so `summary.total` với số TC `automatable`; TC làm tay so với `manual-*.json` | `build-rtm.mjs` | Đã sửa |
| SQ-E01 | Lớn | Thẻ "Chốt flaky" trước bước 8: executor chạy lặp N ≥ 10, trace, kết luận một đường (bước 5 / HITL #3 / người duyệt quyết cách ly); sơ đồ 2.1, 2.2, bảng chạy tiếp, orchestrator; hiệu lực tách: chặn xong Bắt buộc, cách chốt Khuyến nghị | pipeline mục 4, 2, 6.2, 8.2; orchestrator "Chốt flaky"; PW-21; executor-playwright | Đã sửa |
| SQ-E02 | Lớn | Bảng tiêu chí Phải làm lại / Cần sửa / Đạt; qa-reviewer trỏ bảng | `pipeline-principles-core.md` mục 4.2; qa-reviewer mục 7, "Xong khi" | Đã sửa |
| SQ-E03 | Lớn | Đường quyết định 11: test-impl → máy kiểm → qa-reviewer soát riêng TC (CK-TI-09) → `hitl_pending = "HITL #2"` → người duyệt; sơ đồ 2.2 thêm nút soát | pipeline mục 5.3, 2.2; principles mục 3.1; orchestrator HITL #3; test-impl; CK-TI-09 | Đã sửa |
| SQ-E04 | Lớn | Mốc cổng trong file có commit (`Chốt HITL #1` ở `q-and-a.md`, mục "Quyết định HITL #3" ở `triage.md`); bảng chạy tiếp đọc mốc; thêm dòng tạm dừng vì môi trường, chờ quyết định needs-manual-fix, đánh dấu bug sau bước 6, chốt flaky (cả pipeline và orchestrator) | pipeline mục 8.2, bước 1; principles mục 7; orchestrator State, HITL #1, Resume | Đã sửa |
| SQ-E05 | Lớn | Duyệt một phần: hỏi lại từng TC còn lại (bác kèm nguyên nhân hay hoãn kèm lý do); không đóng HITL #3 khi còn real-bug chưa có quyết định; lựa chọn "hoãn" thêm vào bảng cổng | pipeline mục 5.1; orchestrator HITL #3 | Đã sửa |
| SQ-E06 | Nhỏ | CK-REQ-01 Bắt buộc, CK-REQ-02, 03 Khuyến nghị | qa-reviewer CK-REQ | Đã sửa |

Ngoài bảng phát hiện, biên bản QA còn hai ý ở mục đối chiếu: máy kiểm sơ đồ khớp bảng bước (hướng dẫn QA mục 4.3) vào BL-24; bước 9 thiếu nút review và vòng hỏi lại ở luồng test lại không có giới hạn đã sửa (sơ đồ 2.1 nút `[9]`, pipeline mục 6.2).

## Soát PM (`review-kit-v0.1-pm.md`)

| Mã | Mức | Đã làm | File, mục | Trạng thái |
|---|---|---|---|---|
| SP-01 | Lớn | `sources-core.md` mục 6 (22 quyết định: nội dung, tác động, file chịu ảnh hưởng), mục 7 (mọi họ mã F, D, PM, ADD, AGT, TPL, SQ, SP, ST có dòng và trạng thái); tiêu đề 2.6 sửa; K19 kiểm mọi số quyết định và mã được trích; bản lưu quyết định, hai hướng dẫn, danh sách đề xuất ở `reviews/` (đã quét riêng tư) | `core/sources-core.md`; `tools/check-kit.mjs` K19; `reviews/decisions-v0.1.md`, `guide-merge-v0.1-pm.md`, `guide-merge-v0.1-qa.md`, `additions-v0.1.md` | Đã sửa |
| SP-02 | Lớn | Lưu lần thử copy và 10 câu kiểm hiểu, sửa mọi điểm nó tìm (ST-01 → ST-20); chạy lại bản copy giả lập trên bản sửa | `reviews/trial-kickoff-v0.1.md`; mục "Định nghĩa xong" dưới | Đã sửa |
| SP-03 | Nhỏ | Bảng lý do cảnh báo còn lại ở file này | mục "Cảnh báo còn lại" | Đã sửa |
| SP-04 | Lớn | Theo ý (b): ý 6 của khung "Đọc trước" và mục "Cấu trúc" trỏ bản đồ; `AGENTS.md` mục 1 cùng câu; BL-22 đã nhận. Thêm bảng "Tra nhanh" (HITL, vòng lặp, luật chạy chính thức, đánh số bug, flaky, test lại, chạy tiếp, CSV, severity…) và mục "Thứ tự hiệu lực" vào khung bản đồ | `kickoff-checklist-core.md` mục 4; `AGENTS.md` mục 1; `template-qa-kit-map-core.md`; BACKLOG BL-22 | Đã sửa |
| SP-05 | Nhỏ | Giữ bảng ở `AGENTS.md` (trial yêu cầu bảng tự đủ) nhưng chép nguyên bảng kickoff; K17 so hai bảng từng dòng; `--project` kiểm bản copy thật | `AGENTS.md` mục 3; `tools/check-kit.mjs` K17, K21 | Đã sửa |
| SP-06 | Nhỏ | Ví dụ tên đổi `review-kit-v0.1-qa.md`; bỏ câu "chưa có biên bản"; thêm "Dừng để sửa"; bảng file liệt kê từng file thật | `reviews/README.md` | Đã sửa |
| SP-07 | Nhỏ | Tiêu đề "2.6 Đề xuất bổ sung (ADD, TPL, AGT): đích trong kit", câu dẫn hai bảng, dòng ADD-15… dời sang bảng 2 | `sources-core.md` mục 2.6 | Đã sửa |
| SP-08 | Nhỏ | Quy ước bài học: quy tắc chưa có mã trích như lời dặn; LPW-15 "chưa có mã; luật vận hành 2; chuẩn tài liệu mục 12"; không cấp mã C mới | `lessons-learned-core.md`, `lessons-learned-web-api-playwright.md` | Đã sửa |
| SP-09 | Nhỏ | Sơ đồ 2.1 nhãn "real-bug, spec-gap, bug đã biết chưa có report"; 2.2 thêm `TR -- spec-gap --> QN`; `--mermaid` 18/18 | pipeline mục 2 | Đã sửa |
| SP-10 | Nhỏ | CK-KICKOFF-11 bỏ vế `CLAUDE.md`; bước 0 "Xong khi" trỏ CK-KICKOFF-12 | `kickoff-checklist-core.md` mục 3; pipeline bước 0 | Đã sửa |
| SP-11 | Nhỏ | Theo ý (c): báo cáo `docs/test-completion-report-<đợt>.md`, review `reviews/review-completion-<đợt>.md` cấp repo; sửa đủ 6 chỗ PM nêu | qa-reviewer mục 7; pipeline mục 10, 8.1; orchestrator Bước 9; CK-CLOSE-05; khung báo cáo hoàn tất "Cách dùng"; nút RV của khung bản đồ; principles mục 9 | Đã sửa |
| SP-12 | Nhỏ | Mở đầu `rules-core.md` theo bản PM đề xuất; `kickoff-checklist-core.md` bỏ nhãn Nguồn; chuẩn và `tools/README.md` ghi "~80 từ, máy cho dung sai tới 85" | hai file core; `doc-standard-core.md` mục 7 ý 3; `tools/README.md` | Đã sửa |
| SP-13 | Nhỏ | Giữ `classDiagram`; chuẩn mục 11 nhận loại này; K14 nhận; ba sơ đồ P của guide có câu dẫn, ghi ở mục Nguồn | `doc-standard-core.md` mục 11; K14; `guide-automation-web-api-playwright.md` mục 3, 5 | Đã sửa |
| SP-14 | Nhỏ | Tách mọi dòng văn xuôi dài, bước viết liền thành danh sách; K20 kiểm như kiểm 11 của máy kiểm đồ án (Cảnh báo); bản copy giả lập: máy kiểm tài liệu của đồ án 0 cảnh báo | nhiều file (mục Nguồn chủ yếu); `tools/check-kit.mjs` K20 | Đã sửa |
| SP-15 | Nhỏ | K11 đo thân bài (`## Vai trò` tới trước `## Nguồn`), khối đầu ≤ ~30 dòng; chuẩn agent sửa cùng; không cắt agent; BL-14 đã nhận | `tools/check-kit.mjs` K11; `doc-standard-core.md` mục 10; BL-14 | Đã sửa |
| SP-16 | Nhỏ | K13 bỏ tiền tố `- **Nhãn**:`, mã CK, đổi tên agent mới về tên cũ trước khi so; `--verbose` in dòng thiếu kèm `file:dòng` của P | `tools/check-kit.mjs` K13 | Đã sửa (chưa chạy với repo P trong đợt này) |
| SP-17 | Nhỏ | Thêm mục BACKLOG "Chuẩn bị đa topic" | BL-23 | Đã sửa (mục BACKLOG như đề xuất) |
| SP-18 | Nhỏ | Theo quyết định của orchestrator: thay bằng vai "QA lead" ở mọi chỗ (27 chỗ), ghi ở mục Nguồn; soát cả kit: tên tài khoản chỉ còn ở URL repo P, L ở `sources-core.md` mục 1 (ghi nguồn) | `example-test-plan-web-api-playwright.md` | Đã sửa |
| SP-19 | Nghi ngờ | Chưa kiểm: cần repo nguồn P, L trên máy và soát tay mẫu; cách kiểm ghi vào BL-17 | BL-17 | Hoãn (BL-17) |

Câu hỏi mở của cụm 4:

- **(a)** khung bản đồ thành `docs/qa-kit/README.md`: giữ như PM đồng ý; bảng copy nói rõ chỉ lấy phần trong khung (ST-11).
- **(b)** "Đọc trước" nêu bản đồ và `readme-*.md`: áp đúng câu PM đề xuất (SP-04).
- **(c)** nơi lưu hoàn tất của đợt: áp đúng (SP-11).
- Ngân sách độ dài agent: không cắt, đổi cách đo (SP-15).

## Lần thử copy (`trial-kickoff-v0.1.md`)

| Mã | Đã làm | File, mục | Trạng thái |
|---|---|---|---|
| ST-01 | Không có `qa-runs/` thì chỉ kiểm tài liệu cấp repo, in một dòng nhắc | `starter/scripts/check-docs.mjs`; tooling mục 3 | Đã sửa; chạy thử trên thư mục trống: exit 0 |
| ST-02 | `--help`; `--project=<thư mục đồ án>` (K21: file thiếu, thừa, link, đường dẫn máy, nhắc file chỉ ở kit, bản đồ còn `<…>`); cờ lạ báo lỗi | `tools/check-kit.mjs`; `tools/README.md`; CK-KICKOFF-07 | Đã sửa |
| ST-03 | Sổ xung đột dòng 30: khuôn chốt ở tooling mục 5 | `sources-core.md` mục 3 | Đã sửa |
| ST-04 | PW-21 tách hiệu lực: flaky chặn điều kiện xong là Bắt buộc (P kế hoạch test mục 7), cách chốt là Khuyến nghị; pipeline 6.1, executor cùng chữ | PW-21; pipeline mục 6.1; executor-playwright | Đã sửa |
| ST-05 | "mục 2.2" → "mục 6.2"; mục 5.2 thêm câu "các trường hợp khác được chạy tiếp, ghi chưa kiểm" | pipeline mục 2.1, 5.2 | Đã sửa |
| ST-06 | Principles trỏ mục "Chạy tiếp" (8.2); bảng Resume của orchestrator có dòng `spec-gap` | principles mục 7; orchestrator Resume | Đã sửa |
| ST-07 | Một luật đánh số (pipeline mục 7); thêm "Ai quyết": agent đề xuất kèm lý do, người duyệt chốt ở HITL #1 / #3; bug-reporter trỏ luật đó | pipeline mục 7; bug-reporter mục 2 | Đã sửa |
| ST-08 | Bảng copy liệt kê 7 agent của topic, ghi orchestrator là lệnh | `kickoff-checklist-core.md` mục 2; `AGENTS.md` mục 3 | Đã sửa |
| ST-09 | README copy sang đồ án thêm dòng "Sau khi copy" (vị trí trong đồ án); `readme-core.md` nói khung bản đồ không còn tên đó ở đồ án; tham chiếu chỉ ở kit ghi "(chỉ ở kit)", K21 kiểm | `core/README.md`, `agents/README.md`, `commands/README.md`, `topics/web-api-playwright/README.md`, `starter/README.md`; `sources-core.md` mục 1; nhiều dòng Nguồn | Đã sửa |
| ST-10 | Chú thích trỏ `docs/chuan-mo-dau-tai-lieu.md`, "CLAUDE.md point 7", mã review cũ, `docs/audit-test-fail-l18.md` đổi sang tên file kit hay bỏ; chú thích gắn nhóm tag và mã TC của đồ án mẫu giữ (chạm giá trị cấu hình) | `check-docs.mjs`, `build-rtm.mjs`, `run-*.mjs`, `tests/fixtures/index.ts`, `tests/utils/*.ts` | Đã sửa một phần; còn lại BL-16 |
| ST-11 | Bảng copy và "Cách dùng" của khung: chỉ lấy phần trong khối khung | `kickoff-checklist-core.md` mục 2; `template-qa-kit-map-core.md` | Đã sửa |
| ST-12 | Copy nguyên code mẫu; chỉnh ở bước 0 (CK-KICKOFF-11) | bảng copy; CK-KICKOFF-11; pipeline bước 0; `AGENTS.md` mục 4; starter README | Đã sửa |
| ST-13 | Bảng "Tra nhanh"; thứ tự hiệu lực rules → pipeline → orchestrator → agent, file thua sửa cùng commit, ở `rules-core.md` mục 1 (nơi định nghĩa), `AGENTS.md`, khung bản đồ, khung `CLAUDE.md`, nhãn đầu của principles và orchestrator | các file nêu | Đã sửa |
| ST-14 | Một khuôn JSON có `kit_version` ở principles và orchestrator | principles mục 7; orchestrator State | Đã sửa |
| ST-15 | Ghi chú trước khi nén ngữ cảnh vào `qa-runs/<feature>/session-notes.md`, phiên mới đọc trước | principles mục 7; pipeline mục 8.1; orchestrator | Đã sửa |
| ST-16 | Bảng cổng ghi QA lead, người duyệt, người dùng là cùng một người khi không có đội thật | pipeline mục 5.1 | Đã sửa |
| ST-17 | Bác lần hai: ba lựa chọn của người dùng | pipeline mục 6.2; orchestrator HITL #3 | Đã sửa |
| ST-18 | Bug không tái hiện độc lập được: 3 ý của C-26, người duyệt chọn đường đi | bug-reporter mục 1 ý 7; pipeline bước 6; orchestrator Bước 6 | Đã sửa |
| ST-19 | Orchestrator gắn `needs-manual-fix`; healer chỉ ghi kết luận trong `healing-log.md` | healer-playwright; pipeline bước 5, mục 6.1; orchestrator | Đã sửa |
| ST-20 | Flaky đi tiếp bước 7, chốt trước bước 8 (orchestrator bỏ "Bước 6/7") | orchestrator Bước 4; pipeline mục 6.1 | Đã sửa |

Điểm của biên bản thử không cần sửa: nhóm D (code mẫu thiếu `tests/data/bugs.ts`, Page Object) đã ghi ở `tooling-web-api-playwright.md` mục 6 "Phải tự tạo"; dòng **Nguồn** trỏ file của P, L là trích dẫn có chủ đích.

## Quyết định của orchestrator đã áp

- Mục 6 (tên tài khoản): chỉ còn ở URL repo P, L trong `sources-core.md` mục 1, giữ vì là ghi nguồn của repo công khai (PM cũng đề xuất giữ); chờ người dùng xác nhận (mục "Câu hỏi mở").
- Mục 7 (RTM): ADD-24 cần cho việc chọn đúng lần chạy nên nhận ở v0.1.0, chuyển khỏi BACKLOG (BL-03 "Đã nhận"). Dùng băm nội dung code test (`code_hash`) thay cho chỉ commit SHA: lần chạy trên code chưa commit vẫn so được, không cần git.
- Mục 9 (QA Lớn): không có phát hiện nào trái quyết định chủ kit; chỗ sửa câu nguyên văn P (bảng severity của bug-reporter, "chạy lại 1 lần" của executor) là do phát hiện đòi, ghi ở mục Nguồn của file.
- Hiệu lực: nội dung mới từ soát là Khuyến nghị, trừ chỗ chỉ làm rõ câu P đã có (flaky chặn điều kiện xong, CK-REQ-01) hay quyết định chủ kit.

## Cảnh báo còn lại

| Cảnh báo | Xử lý | Lý do |
|---|---|---|
| K11: `agents/executor-playwright.md` thân bài 191 dòng, bản P 148 (+29%) | Giữ | Phần thêm do phát hiện đòi và phải nằm trong agent: khuôn `triage.md` duy nhất (quyết định chủ kit 15; SQ-B03), nhãn `labels.json` cho RTM (SQ-A06), tiêu chí flaky (SQ-D02), test tay có công cụ (SQ-C02). Cắt thân bài trái quyết định chủ kit 1; theo dõi ở BL-14 |
| K11: `commands/qa-orchestrator.md` thân bài 230 dòng, bản P 188 (+22%) | Giữ | Bảng Resume phải chép đủ dòng của pipeline mục 8.2 (sửa cả hai cùng commit, SQ-E04); mục "Chốt flaky", duyệt một phần HITL #3 do phát hiện Lớn đòi. Vượt 2% so với ngưỡng |

K13 không chạy (chỉ là dòng nhắc, không phải cảnh báo): cần `--source-p=<repo P>` (BL-17). Cảnh báo `check-kit --project` trên bản copy giả lập: 0. Máy kiểm tài liệu của đồ án trên bản copy giả lập: 0 lỗi, 0 cảnh báo (trước đợt sửa: 10 cảnh báo).

## Kiểm chứng

- `node tools/check-kit.mjs --verbose`: Lỗi 0, Cảnh báo 2 (bảng trên). `--mermaid=<node_modules>`: 18/18 sơ đồ phân tích được.
- `node --check` cho mọi script đã sửa của code mẫu và `tools/check-kit.mjs`: đạt.
- RTM trên bộ dữ liệu giả lập ở thư mục nháp (không đưa vào repo), 4 feature:
  - lần chạy full + tập con `-g` mới hơn: TC của tập con lấy kết quả mới, TC khác giữ kết quả full, cột "Lần chạy" ghi đúng; test lỗi môi trường ghi "Blocked (môi trường)"; nhãn flaky hiện Flaky; TC làm tay lấy từ `manual-*.json`; bug `Fixed` vẫn mở, ghi "chờ test xác nhận"; evidence khác RTM thì cảnh báo; exit 0;
  - chỉ có tập con: không sinh RTM, exit 1;
  - `code_hash` lệch: mục "Lỗi", exit 1;
  - cả lần chạy gắn `env-issue`: mọi test fail thành Blocked, cảnh báo lần chạy gốc lỗi môi trường.
- Lint thử `disallowFixme` với eslint-plugin-playwright 2.12.2 (thư mục nháp): có tùy chọn thì `test.fixme()` không điều kiện bị bắt, không có thì lọt; `nth()` ở mức `error` bị bắt.
- Bản copy giả lập 49 file theo bảng copy mới: `check-kit --project` 0 Lỗi 0 Cảnh báo; `node scripts/check-docs.mjs` (chưa có `qa-runs/`) chạy được, 0 lỗi 0 cảnh báo.

## Định nghĩa xong (hướng dẫn PM mục 6.4)

| # | Mục DoD | Trạng thái |
|---|---|---|
| 1 | File theo quyết định | Đạt |
| 2 | check-kit không còn Lỗi; cảnh báo có lý do | Đạt (mục "Cảnh báo còn lại") |
| 3 | Phủ nguồn K12 | Đạt một phần, như PM chấp nhận (BL-17) |
| 4 | Chạy thử copy, K4 trên bản copy, 10 câu kiểm hiểu | Đạt trên bản `9345509` (biên bản thử) và bản copy giả lập của bản sửa; nên hỏi lại 10 câu trên bản sửa bằng một agent mới |
| 5 | qa-reviewer Đạt, PM đi tiếp | Chưa: chờ lượt 2 |
| 6 | CHANGELOG đủ, số bằng script | Đạt (`CHANGELOG.md` mục "Sửa sau soát") |
| 7 | Người dùng duyệt commit, tag | Chưa |

## Câu hỏi mở

- URL repo P, L ở `sources-core.md` mục 1 có tên tài khoản của chủ kit: giữ làm ghi nguồn (đề xuất của PM) hay đổi thành tên repo không kèm tài khoản?
- Hai cảnh báo K11 (executor-playwright, qa-orchestrator): nhận lý do ở trên, hay chuyển một phần thân bài sang pipeline / tooling ở v0.1.1?
- Cho chạy lại 10 câu kiểm hiểu bằng một agent mới trên bản sửa trước tag không (tốn một lượt agent)?

## Lượt 2

Xử lý biên bản lượt 2 của QA (`review-kit-v0.1-qa-r2.md`), PM (`review-kit-v0.1-pm-r2.md`) và lần thử copy lượt 2 (`trial-kickoff-v0.1-r2.md`), trên bản `fa0adb6`. Mã: `R2-nn` của QA, `SP-20` → `SP-26` của PM, `ST-21` → `ST-34` của lần thử; nghĩa từng mã ở `core/sources-core.md` mục 7.4. Viết tắt `starter/` = `topics/web-api-playwright/starter/`, `pipeline`, `tooling`, `rules-pw` = file topic tương ứng.

### Soát QA lượt 2: hai mục sửa chưa đủ của lượt 1

| Mã | Mức lượt 1 | Đã làm | File, mục | Trạng thái |
|---|---|---|---|---|
| SQ-A06 | Lớn | Nhãn flaky giữ tới khi đóng (xem R2-03) | như R2-03 | Đã sửa |
| SQ-C02 | Lớn | Kết quả M2, M7 có đường vào RTM (xem R2-04) | như R2-04 | Đã sửa |

### Soát QA lượt 2: phát hiện mới

| Mã | Mức | Đã làm | File, mục | Trạng thái |
|---|---|---|---|---|
| R2-01 | Lớn | Theo quyết định 1 của orchestrator: mỗi lần chạy ghi `spec_hashes` (băm từng file spec) và `tests[].spec`; `code_hash` chỉ băm code dùng chung (mọi file khác của `tests/`, cấu hình, `package*.json`). Kết quả của một TC còn hiệu lực khi spec của nó và code dùng chung chưa đổi; code dùng chung đổi → Lỗi, cần lần chạy full; spec đổi → Lỗi liệt kê TC của spec đó và in lệnh `-g`; tập con gộp theo từng TC. `tests/data/bugs.ts` không vào băm (chỉ nối BUG → ticket cho tên thư mục evidence; bước 6 sửa file này mỗi lần đánh dấu bug). Một feature có một file spec, nên đổi spec của feature thì mọi TC của nó cần kết quả trên spec mới; spec của feature khác không ảnh hưởng | `starter/scripts/lib/run-summary.mjs` (`codeHash`, `specHash`, `NOT_RESULT_CODE`, `summarize`), `build-rtm.mjs`, `run-tests.mjs` (chú thích); tooling mục 4 (schema, "Kết quả còn hiệu lực"); pipeline bước 4, 5 (ý 5 mới), 6, 7, mục 9, 11; C-05 "Kiểm bằng"; orchestrator Vòng lặp healer, Bước 6, 7, Test lại | Đã sửa; giả lập H1a → H1d |
| R2-02 | Lớn | Nhãn TC trong `labels.json` thắng; rồi nhãn cả lần chạy; chỉ TC chưa có nhãn mới dùng `env_error`, ghi "Blocked (môi trường, tự nhận)"; cảnh báo khi nhãn khác `env-issue` mà lỗi khớp mẫu | `build-rtm.mjs` `qcResult`; tooling mục 4 "Nhãn thắng dấu hiệu tự nhận"; executor-playwright mục output JSON | Đã sửa; giả lập LB |
| R2-03 | Lớn | Nhãn `flaky` ở bất kỳ lần chạy nào giữ trong RTM ("Flaky (chưa chốt; lần chạy cuối: …)", cảnh báo) tới khi khóa `flaky_closed` có `at` mới hơn; executor-playwright ghi `flaky_closed` ở bước "Chốt flaky", quyết định của người duyệt thì orchestrator chép vào; flaky ở lần chạy sau `at` mở lại | `build-rtm.mjs`; tooling mục 4 (`labels.json`, "Ai ghi", "Flaky giữ tới khi chốt"); pipeline thẻ "Chốt flaky", mục 11; orchestrator Chốt flaky; executor-playwright mục `flaky`; PW-21 "Kiểm bằng"; CK-EXEC-03 | Đã sửa; giả lập FL1 → FL3 |
| R2-04 | Lớn | `needs_human_confirm` và `confirmed_by` (vai, ngày, cổng) trong schema `manual-*.json`; RTM ghi "Chờ xác nhận (đề xuất: …)", không tính Passed, AC "Cần xem lại", cảnh báo. Chỉ người duyệt xác nhận, ở phiếu HITL #3 hay ở "Cần người dùng quyết" khi không có HITL #3; orchestrator chép câu xác nhận vào "Quyết định HITL #3" và ghi `confirmed_by` | `build-rtm.mjs` `manualResult`; tooling mục 4; pipeline mục 5.1 "Xác nhận kết quả test tay", mục 11; orchestrator HITL #3; executor-playwright Phase 2b ý 4; CK-EXEC-10 | Đã sửa; giả lập MC1, MC2 |
| R2-05 | Nhỏ | Sơ đồ 2.1: ba đường ra của chốt flaky (`CF -.-> S4`, `CF -.-> H3`, `CF --> S8`); sơ đồ 2.2: nút đánh dấu bug, `-g`, CK-DEF-08 giữa bug-reporter và RTM; ý "Đọc sơ đồ" | pipeline mục 2.1, 2.2 | Đã sửa; `--mermaid` 18/18 |
| R2-06 | Nhỏ | Orchestrator Bước 7: cột thật, câu "Lỗi khi…; cảnh báo khi số TC lệch"; pipeline bước 7: kết quả theo cột "Lần chạy", cột thật; PW-21 tên và Hiệu lực "chạy lại 2 lần" | orchestrator Bước 7; pipeline bước 7; rules-pw PW-21 | Đã sửa |
| R2-07 | Nhỏ | Theo quyết định 5: một dòng ngoại lệ "tooling chốt định dạng dữ liệu và file (dòng tiêu đề CSV, hợp đồng script, schema), code mẫu làm theo nó; không phải luật hành vi" | `rules-core.md` mục 1 | Đã sửa |
| R2-08 | Nhỏ | `hitl_pending = "Test lại"` cho hai cổng của luồng test lại; dòng "Duyệt bộ hồi quy", "Quyết định test lại" trong mục kế hoạch của `triage.md`; hai dòng chạy tiếp ở cả hai bảng | pipeline mục 8.2, 9; principles mục 7; orchestrator State, Test lại, Resume | Đã sửa |
| R2-09 | Nhỏ | Theo quyết định 3: "Ai ghi `labels.json`" (executor-playwright: khóa lần chạy, `flaky_closed`; orchestrator: `needs-manual-fix` vào khóa của lần chạy tập con mới nhất có TC đó, chép quyết định đóng flaky của người duyệt) | tooling mục 4; executor-playwright mục output | Đã sửa |
| R2-10 | Nhỏ | `run-evidence.mjs` thêm `--trace=retain-on-failure` như `run-tests.mjs`; câu CHANGELOG cũ nay đúng | `starter/scripts/run-evidence.mjs`; tooling mục 4 | Đã sửa |
| R2-11 | Nhỏ | `manual-YYYYMMDD-HHMMSS.json` giờ UTC, có `run_id`, lệnh lấy mã bằng `runIdOf('manual')` | tooling mục 4; executor-playwright Phase 2b ý 3 | Đã sửa |
| R2-12 | Nhỏ | `BUG_STATUSES` (10 giá trị của bug-reporter mục 4) và `bugStatusOf()` dùng chung: so cả ô, không phân biệt hoa thường, cho ghi chú trong ngoặc; "Reopened (not fixed)" là Reopened; giá trị lạ: RTM cảnh báo, tính đang mở; `check-docs` kiểm 7 báo lỗi | `lib/run-summary.mjs`; `build-rtm.mjs`; `check-docs.mjs` kiểm 7; bug-reporter mục 4; tooling mục 4 | Đã sửa; giả lập BS, 11 giá trị |
| R2-13 | Nhỏ | Khung kế hoạch "Cách dùng" ý 5 và CK-KICKOFF-17 trỏ họ CK-PLAN, `reviews/review-test-plan.md` | `template-test-plan-core.md`; `kickoff-checklist-core.md` mục 6 | Đã sửa |
| R2-14 | Nhỏ | Giữ ví dụ là bản ghi của đồ án mẫu, thêm câu dẫn và 4 tiêu chí mới của khung đầu mục 7 | `example-test-plan-web-api-playwright.md` mục 7 | Đã sửa |
| R2-15 | Nhỏ | Quyết định: lần chạy gốc gắn `env-issue` là Lỗi, exit 1. Lý do: pipeline mục 6.1 nói `env-issue` chặn lần chạy; mọi kết quả của lần gốc là Blocked nên RTM không có gì để dùng và không được tới "Xong khi" của bước 7; chạy lại full khi môi trường sống | `build-rtm.mjs`; tooling mục 4; pipeline bước 7 | Đã sửa; giả lập EV |

Ý ngoài bảng của QA lượt 2: lệnh đề xuất chạy trên đồ án thật (`test:run --official`, `-g` sau khi sửa code, `rtm`) chưa chạy được ở đợt này; giữ ở BL-03 ("còn chờ chạy ở một feature thật").

### Soát PM lượt 2

| Mã | Mức | Đã làm | File, mục | Trạng thái |
|---|---|---|---|---|
| SP-02 | Lớn (sửa chưa đủ) | Theo quyết định 6: lần thử lượt 2 trên `fa0adb6` là lần hỏi lại; lưu ở `reviews/trial-kickoff-v0.1-r2.md` (quét riêng tư, đường dẫn máy thành "thư mục đồ án nháp", mở đầu, bảng mã ST-21 → ST-34); 3 câu PM hỏi thêm có dòng "Tra nhanh" (bug đã biết có phần đúng: dòng `test.fail()` trỏ PW-17, PW-18; ngân sách request; quy tắc mới giữa đồ án) | `reviews/trial-kickoff-v0.1-r2.md`; khung bản đồ "Tra nhanh"; `CHANGELOG.md` | Đã sửa |
| SP-16 | Nhỏ (sửa chưa đủ) | K13 bỏ ô `[ ]` ở cả hai phía trước khi so; đo lại: tổng khoảng 166 dòng (PM dự kiến khoảng 165) | `tools/check-kit.mjs` K13 | Đã sửa |
| ST-07 | (sửa chưa đủ) | Theo quyết định 8: bug-reporter mục 2 và pipeline mục 7 ý 4 cùng luật: cùng điểm kiểm ở trang khác → biến thể của bug đã có; khác điểm kiểm → số mới; agent và qa-reviewer đề xuất, người duyệt chốt ở HITL #3 hoặc HITL #1 | `agents/bug-reporter.md` mục 2; pipeline mục 7 | Đã sửa |
| ST-13 | (sửa chưa đủ) | Như SP-20 | như SP-20 | Đã sửa |
| SP-19 | Nghi ngờ | Không đổi: hoãn ở BL-17, PM chấp nhận | BL-17 | Hoãn (BL-17) |
| SP-20 | Lớn | Theo quyết định 5: một câu ở `rules-core.md` mục 1 ("ở kit: sửa file thua trong cùng commit; ở đồ án: không sửa `docs/qa-kit/`, ghi vào ai-log để mang về kit khi đóng đồ án"), chép nguyên vào `AGENTS.md` mục 1, khung bản đồ mục "Thứ tự hiệu lực", nhãn "Khi lệch" của orchestrator, `lessons-learned-core.md` mục 3.1; bỏ trích C-31 sai; ngoại lệ tooling (R2-07); nhãn đầu "Ưu tiên nguồn" nói rõ là ưu tiên nguồn, không phải thứ tự file (ST-33) | 5 file nêu | Đã sửa |
| SP-21 | Nhỏ | K21 và kiểm 2 của `check-docs.mjs` báo Lỗi khi link tương đối ra ngoài gốc đồ án, kể cả khi file đích có | `tools/check-kit.mjs` K21; `starter/scripts/check-docs.mjs`; tooling mục 4; `tools/README.md` | Đã sửa; thử hỏng: cả hai bắt |
| SP-22 | Nhỏ | `--source-p`, `--project` thiếu giá trị: một dòng lỗi kèm gợi ý `--help`, exit 2 | `tools/check-kit.mjs`; `tools/README.md` | Đã sửa; chạy thử exit 2 |
| SP-23 | Nhỏ | K11 so thân bài với thân bài P (từ `##` đầu tới hết file P ở `867d71c`, số đếm lại); trần đã duyệt executor-playwright 191, qa-orchestrator 230: trong trần thì chỉ in dòng thông tin, vượt trần thì cảnh báo; câu chuẩn ở `doc-standard-core.md` mục 10 | `tools/check-kit.mjs` K11; `doc-standard-core.md`; `tools/README.md`; BL-14 | Đã sửa; hai file vẫn đúng 191, 230 sau đợt sửa |
| SP-24 | Nhỏ | Tên PW-21, dòng Hiệu lực "chạy lại 2 lần", khớp thân quy tắc | rules-pw PW-21 | Đã sửa |
| SP-25 | Nhỏ | "Tra nhanh" thêm 6 dòng (theo quyết định 6): Bắt buộc / Khuyến nghị; không tái hiện được (C-26); ai thêm `test.fail()`; hệ thống dùng chung, ngân sách request; quy tắc mới giữa đồ án; bảng bác bug ở HITL #3; thêm dòng "việc ngay sau mỗi cổng" (lần thử câu 1) | `core/template-qa-kit-map-core.md` | Đã sửa |
| SP-26 | Nhỏ | ADD-24 vào dòng "Đề xuất bổ sung đã nhận"; câu DoD của đợt lượt 1 ghi đúng "chưa đạt"; trạng thái DoD sau lượt 2 ở mục mới | `CHANGELOG.md` | Đã sửa |
| Câu hỏi mở: URL | | Theo quyết định 7: `sources-core.md` mục 1 chỉ ghi tên repo P, L, kèm "URL ở `CHANGELOG.md` mục Nguồn bài học, chỉ ở kit"; URL đầy đủ chuyển sang đó; tên thư mục bổ sung của repo L giữ ở v0.1.0 | `core/sources-core.md` mục 1; `CHANGELOG.md`; BL-25 | Đã sửa; phần thư mục: BL-25 |
| Câu hỏi mở: K11 | | Nhận ở v0.1.0 kèm trần đã duyệt (SP-23) | `tools/check-kit.mjs` K11 | Chờ người dùng xác nhận trần |

### Lần thử copy lượt 2

| Mã | Đã làm | File, mục | Trạng thái |
|---|---|---|---|
| ST-21 | "Cách dùng" của khung bản đồ liệt kê đúng 3 ô giữ chỗ; nói rõ tên agent không có ô giữ chỗ (danh sách ở nhãn **Agent tham gia** của pipeline) | `template-qa-kit-map-core.md` "Cách dùng" ý 1, 2 | Đã sửa |
| ST-22 | `<br/>` trong Mermaid là ngắt dòng, giữ nguyên | như trên | Đã sửa |
| ST-23 | Nhãn "Thứ tự đọc" và "Cách dùng" nói `CLAUDE.md`, `docs/ai-log.md` viết ở CK-KICKOFF-12, 13 | như trên | Đã sửa |
| ST-24 | `starter/.gitignore` mới, khớp tooling mục 6 (thêm `.env.*` trừ `.env.example`); README code mẫu có dòng cho file này. `.env.example` **chưa tạo**: quyền ghi của phiên sửa chặn mọi đường dẫn `.env*`; tooling mục 6 vẫn ghi "Phải tự tạo" kèm tên biến mẫu | `starter/.gitignore`; `starter/README.md`; tooling mục 6 | Sửa một phần (câu hỏi mở 1) |
| ST-25 | `--help` nói `--project` chỉ chạy K21; chế độ `--project` chỉ in dòng K21 kèm dòng "K1–K20: không chạy ở chế độ --project" | `tools/check-kit.mjs`; `tools/README.md` | Đã sửa |
| ST-26 | Bảng copy (hai nơi, K17 so từng dòng): code mẫu "copy nguyên cả cây thư mục, gồm thư mục con và file ẩn (`.gitignore`)" | `kickoff-checklist-core.md` mục 2; `AGENTS.md` mục 3 | Đã sửa |
| ST-27 | bug-reporter mục 2 nhắc HITL #1 cho bug thấy ở bước 1 (cùng ST-07) | `agents/bug-reporter.md` mục 2 | Đã sửa |
| ST-28 | Principles mục 4.2 trích "quyết định chủ kit 8", luật lượt 2 trích "quyết định chủ kit 9" (bỏ trích bằng ngày) | `pipeline-principles-core.md` mục 4.2 | Đã sửa |
| ST-29 | "còn" giải thích là "biên bản lượt 1 có phát hiện mức đó, kể cả khi đã sửa xong" (khớp sơ đồ mục 4) | như trên | Đã sửa |
| ST-30 | Principles mục 3.1 thêm bước "soát theo mục 4.3" trước khi chạy lại | `pipeline-principles-core.md` mục 3.1 | Đã sửa |
| ST-31 | Như SP-25 | khung bản đồ | Đã sửa |
| ST-32 | 138 chỗ trích đường dẫn của P, L (chữ P hay L rồi đường dẫn `.claude/…`, `docs/…`) đổi thành "nguồn P: `…`", "nguồn L: `…`" (chỉ ở file đi theo copy); `sources-core.md` mục 1 thêm một ý giải thích; K18 nhận cách ghi mới | agent, lệnh, core, topic; `sources-core.md` mục 1; `tools/check-kit.mjs` K18 | Đã sửa |
| ST-33 | Như SP-20 (nhãn "Ưu tiên nguồn") | `rules-core.md` | Đã sửa |
| ST-34 | Như R2-07 | `rules-core.md` mục 1 | Đã sửa |

### Quyết định của orchestrator đã áp

- 1 (R2-01): băm theo file spec và code dùng chung như trên. Thêm một chỗ không có trong quyết định: `tests/data/bugs.ts` không vào băm, vì nếu coi là code dùng chung thì mỗi lần bước 6 đánh dấu bug sẽ đòi chạy full mọi feature và bước 7 lại không tới được.
- 2 → 4 (R2-02 → R2-04): như bảng; người ghi `labels.json` gộp vào tooling mục 4.
- 5 (SP-20): câu chép đúng từng chữ ở 5 nơi; ngoại lệ tooling một dòng.
- 6 (SP-02): lưu lần thử, 6 dòng "Tra nhanh", CHANGELOG ghi DoD 4 đạt.
- 7 (URL): như bảng; BL-25.
- 8 (ST-07): như bảng.
- 9 (SP-16, 21 → 24, 26): như bảng.
- 10: mọi mục Nhỏ của QA và điểm của lần thử: như bảng.
- 11, 12: `reviews/README.md` thêm 3 dòng; mục này.

### Kiểm chứng lượt 2

- `node --check`: 7 script của code mẫu, `eslint.config.mjs`, `tools/check-kit.mjs`: đạt.
- `build-rtm.mjs` trên bộ dữ liệu giả lập ở thư mục nháp (không đưa vào repo; spec giả, hash tính bằng chính `codeHash()`, `specHash()`):

| Feature | Tình huống | Kết quả | Exit |
|---|---|---|---|
| H1a | Lần full trên spec v1; healer sửa spec (v2); chỉ chạy lại `-g TC-002` trên v2 | Lỗi: spec đã đổi sau lần chạy cho ra kết quả TC-001, TC-003, in lệnh `-g "TC-001\|TC-003"` | 1 |
| H1b | Như H1a, thêm tập con `-g "TC-001\|TC-003"` trên v2 | RTM dùng được, TC-002 từ lần 10:00, TC-001, TC-003 từ lần 11:00 | 0 |
| H1c | Feature khác, spec không đổi, cùng lúc spec của H1 đổi | RTM dùng được | 0 |
| H1c' | Sửa `tests/data/bugs.ts` | Vẫn dùng được (`code_hash` không đổi) | 0 |
| H1c'' | Sửa `tests/utils/evidence.ts` (code dùng chung) | Lỗi: code dùng chung đã đổi, chạy lại full | 1 |
| H1d | Lần full có `code_hash` cũ, tập con mới hơn | Lỗi ở lần gốc, chạy lại full | 1 |
| LB | TC-002 nhãn `real-bug`, lỗi `net::ERR_NAME_NOT_RESOLVED`; TC-003 không nhãn, `ECONNREFUSED` | TC-002 Failed, AC-1 "Chưa đạt (có bug)", cảnh báo nhãn khác dấu hiệu; TC-003 "Blocked (môi trường, tự nhận)" | 0 |
| FL1 | TC-001 flaky ở lần full, pass ở tập con mới hơn, chưa chốt | "Flaky (chưa chốt; lần chạy cuối: Passed)", AC-1 "Cần xem lại", cảnh báo | 0 |
| FL2 | Như FL1, `flaky_closed` sau nhãn | Passed, AC 2/2 đạt | 0 |
| FL3 | `flaky_closed` cũ, nhãn flaky ở lần chạy mới hơn, lần cuối pass | Mở lại: Flaky, cảnh báo | 0 |
| MC1 | TC `manual-only`, `needs_human_confirm`, chưa `confirmed_by` | "Chờ xác nhận (đề xuất: Passed)", AC-2 "Cần xem lại", cảnh báo | 0 |
| MC2 | Như MC1, có `confirmed_by` | Passed, AC 2/2 đạt | 0 |
| BS | Trạng thái "Reopened (not fixed)", "Clsoed", "Fixed", "closed", "Deferred", "Duplicate (BUG-01)" | Mở: BUG-01, 02, 03, 05; chờ xác nhận: chỉ BUG-03; hoãn: BUG-05; cảnh báo "Clsoed"; `check-docs` kiểm 7 báo lỗi BUG-02 | 0 |
| EV | Lần gốc gắn `env-issue` | Lỗi, chạy lại full khi môi trường sống | 1 |

- `summarize()` trên báo cáo JSON giả: `tests[].spec` = `tests/specs/<feature>.spec.ts`, `spec_hashes` có đúng file đó, `code_hash` bằng giá trị `build-rtm.mjs` tính; `bugStatusOf()` trên 11 giá trị: "not fixed", "Fixed?", "Đã đóng", ô trống ra null.
- `check-docs.mjs`: link `../../outside.md` (file có thật ngoài đồ án) → "link ra ngoài đồ án"; link gãy vẫn là "link hỏng".
- `node tools/check-kit.mjs --verbose`: Lỗi 0, Cảnh báo 2 (bảng dưới). `--mermaid=<node_modules>`: 18/18. `--source-p=<repo P>`: K13 11 cảnh báo, khoảng 166 dòng (giữ kết luận "nhận" của PM lượt 2, không thấy mất chữ mới).
- Bản copy giả lập theo bảng copy: 50 file (49 + `.gitignore`); `check-kit --project`: Lỗi 0, Cảnh báo 0; `node scripts/check-docs.mjs` của bản copy: 0 ERROR, 0 WARN. Thử hỏng (link `../../../` ra ngoài đồ án): K21 và `check-docs` đều báo lỗi.

### Cảnh báo còn lại sau lượt 2

| Cảnh báo | Xử lý | Lý do |
|---|---|---|
| K11: `agents/healer-playwright.md` thân bài 63 dòng, thân bài P 50 (+26%) | Giữ, chờ người dùng | Mới hiện ra do đổi cách đo sang thân với thân (SP-23), không do thêm chữ ở đợt này. Phần thêm do soát lượt 1 (ranh giới `needs-manual-fix`, ST-19; review sau mỗi vòng, F-07). Nếu người dùng nhận thì thêm trần 63 vào `APPROVED` của K11 |
| K11: `agents/qa-reviewer.md` thân bài 289 dòng, thân bài P 229 (+26%) | Giữ, chờ người dùng | Như trên: 13 mục checklist mới của lượt 1 (CK-PLAN, CK-RT, CK-EXEC-09 → 11, CK-DEF-08, CK-TI-09; SQ-B02) nằm trong thân bài; tách checklist theo topic là BL-23. Nếu nhận thì thêm trần 289 |

executor-playwright (191) và qa-orchestrator (230) nằm đúng trần đã duyệt: phần thêm của lượt 2 ở hai file viết vào dòng có sẵn, bảng Resume thêm 2 dòng và gộp 2 dòng của Bước 7.

### Định nghĩa xong sau lượt 2 (hướng dẫn PM mục 6.4)

| # | Mục DoD | Trạng thái |
|---|---|---|
| 1 | File theo quyết định | Đạt |
| 2 | check-kit không còn Lỗi; cảnh báo có lý do | Đạt (bảng trên; hai cảnh báo K11 chờ người dùng nhận) |
| 3 | Phủ nguồn K12 | Đạt một phần, chấp nhận hoãn (BL-17) |
| 4 | Chạy thử copy, K4 trên bản copy, 10 câu kiểm hiểu | Đạt: lần thử lượt 2 trên `fa0adb6` (6 sạch, 3 lệch nhỏ, 1 thiếu ở bản đồ; đều đã sửa, ST-21 → ST-34) |
| 5 | qa-reviewer Đạt, PM đi tiếp | Chưa: còn Lớn ở lượt 2 của QA (R2-01 → R2-04) và PM (SP-20), nên kiểm lại riêng phần sửa |
| 6 | CHANGELOG đủ, số bằng script | Đạt (`CHANGELOG.md` mục "Sửa sau soát lượt 2"; `--stats` không đổi) |
| 7 | Người dùng duyệt commit, tag | Chưa |

### Câu hỏi mở của lượt 2

- `starter/.env.example` chưa tạo được (quyền ghi chặn `.env*`). Nội dung đề xuất, chỉ tên biến: `BASE_URL=`, rồi ba biến ví dụ của đồ án mẫu `RB_BASE_URL=`, `RB_ADMIN_USERNAME=`, `RB_ADMIN_PASSWORD=`, kèm chú thích "chỉ tên, không giá trị; copy thành `.env`". Người dùng tạo file thì sửa cùng: tooling mục 6 bỏ `.env.example` khỏi "Phải tự tạo", README code mẫu thêm dòng, nhãn "Phải tự tạo".
- Nhận hai cảnh báo K11 mới (healer-playwright 63, qa-reviewer 289) làm trần đã duyệt không?
- Băm theo file spec làm đổi spec của một feature đòi chạy lại mọi TC của feature đó (một feature một spec). Nếu cần gộp hẹp hơn (theo từng TC) thì phải băm từng khối `test()`, dễ báo "còn hiệu lực" sai; đề xuất giữ theo file ở v0.1.0.

### Bổ sung sau lượt 2 (orchestrator)

| Mục | Xử lý |
|---|---|
| K11 `healer-playwright` (63 dòng, P 50, +26%) và `qa-reviewer` (289 dòng, P 229, +26%) | Nhận, thêm vào trần đã duyệt của K11. Hai cảnh báo chỉ hiện do K11 đổi sang so thân bài với thân bài; lượt 2 không thêm dòng nào vào hai file; theo dõi ở BL-14 |
| `starter/.env.example` | Không tạo trong kit; bước 0 của đồ án tự tạo theo `setup-env-web-api-playwright.md` (ST-24 nhận một phần) |
| Băm theo file spec (R2-01) | Nhận cho v0.1.0: một feature một file spec, sửa spec thì chạy lại các TC còn lại của spec đó (script in sẵn lệnh `-g`) |

## Lượt 3 (QA, lượt cuối theo quyết định chủ kit 23)

| Mã | Mức | Xử lý | Ở đâu | Trạng thái |
|---|---|---|---|---|
| R3-01 | Lớn | `tests/repro/` ra khỏi phần băm; tài liệu nói rõ lý do (cấu hình chính không nạp file tái hiện) | `starter/scripts/lib/run-summary.mjs`; tooling mục 4; pipeline bước 6 | Đã sửa, tự kiểm tình huống S1: exit 0 |
| R3-02 | Lớn | `test.fail()` fail đúng mong đợi xét trước mẫu lỗi môi trường | `starter/scripts/build-rtm.mjs` `qcResult` | Đã sửa, tự kiểm tình huống L1: TC-003 "Failed (bug đã biết)" |
| R3-03 | Nhỏ | Hoãn | BL-26 | Hoãn |
| R3-04 | Nhỏ | Hoãn | BL-26 | Hoãn |

Tự kiểm: chạy lại bộ dữ liệu mẫu của QA lượt 3 trên bản sửa (bản sạch, 21 tình huống H0 → S4): mọi mã thoát và kết quả đúng mong đợi.

