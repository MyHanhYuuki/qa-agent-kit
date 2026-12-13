# Nguồn của kit (sources-core)

Bảng mã nguồn, nơi mỗi mục nguồn đã đi tới trong kit, sổ xung đột đã giải, nội dung không đưa vào và cách dùng theo giấy phép.

- **Mã nguồn**: P, L, A, O, K (mục 1)
- **Đối chiếu**: R1–R31, lời dặn, ai-log #1–#24, L1–L21, đề xuất bổ sung (mục 2)
- **Sổ xung đột**: 36 dòng (mục 3)
- **Mốc**: kit v0.1, hợp nhất 2026-12-11 từ bản gom `ccf6531`

## 1. Mã nguồn

| Mã | Nguồn | Commit lúc hợp nhất | Trạng thái | Dùng thế nào |
|---|---|---|---|---|
| `P` | playwright-ai-qa-portfolio (https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio) | `867d71c` | Đã chạy thật: 5 feature, 231 TC, 57 bug riêng (64 bug report) | Nguyên văn tối đa; ưu tiên 1 |
| `L` | learn-ai-automation-test (https://github.com/MyHanhYuuki/learn-ai-automation-test): `CLAUDE.md`, `MyHanhThem/`, `.claude/`, `kb/`, `README.md` | `bfdb6e8` | Đồ án học trước P; P phát triển tiếp từ đây | Được trích nguyên văn cả thư mục gốc (quyết định chủ kit 3); ưu tiên 2 |
| `A` | Repo công khai của tài khoản anhdang28: `testing-with-ai` (`56e8787`), `AI-testing` (`44b9644`), `api-testing` (`8e6b074`), `playwright-automation-testing` (`4995cde`), `github-workflow-for-qa` (`025b8d1`), `qa-testing-templates` (`a963216`) | như cột trước | Không giấy phép, phần lớn sinh bằng AI; chưa chạy ở đồ án nào | Chỉ lấy ý, viết lại bằng lời mình, ghi `anhdang28/<repo>/<file>`; hiệu lực Khuyến nghị; ưu tiên 3 |
| `O` | Tài liệu chính thức: ISTQB CTFL v4.0.1 (https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf), playwright.dev, OWASP API Security Top 10 2023, GitHub Docs | (bản web lúc đọc, 2026-12) | Đã đọc nguồn trong đợt soát; cách áp vào kit chưa chạy thật | Diễn giải, ghi mục; hiệu lực Khuyến nghị; ưu tiên 4 |
| `K` | Quyết định của chủ kit (2026-12-11) và hướng dẫn hợp nhất v0.1 của PM, QA | | Quyết định đã chốt: Bắt buộc; đề xuất soát chưa chốt: Khuyến nghị | Ghi số quyết định (vd "quyết định chủ kit 8") hoặc mã phát hiện (vd "F-18") |

- Cách ghi nguồn và mã trong từng file: [doc-standard-core.md](doc-standard-core.md) mục 8, 9.
- ISTQB chỉ dùng các mục đã đọc trực tiếp trong PDF ở đợt soát QA: 1.2.3, 1.4.1, 1.4.3, 1.4.4, 2.2.3, 3.2.2, 4.4.2, 5.1.3, 5.3.1, 5.3.2, 5.5.
- ISO/IEC/IEEE 29119-3: chưa đọc bản chuẩn; chỉ nhắc tên khung như kế hoạch kiểm thử của P đã ghi.
- Mã đề xuất `ADD-nn`, `TPL-nn`, `AGT-nn` là của danh sách 41 đề xuất bổ sung trong đợt hợp nhất; mục nhận vào kit ghi mã ở dòng **Nguồn**, mục hoãn ở `BACKLOG.md` của repo kit.

## 2. Mục nguồn đã đi đâu

Bảng này thay cho file `build-spec-e2e-api-playwright.md` của bản gom (đã bỏ). Mã `PW-nn` định nghĩa ở `rules-web-api-playwright.md`; "§n" là mục của file đích.

### 2.1 Quy tắc R1–R31 (L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 3)

| Mã gốc | Đích | Mã gốc | Đích |
|---|---|---|---|
| R1 | C-01 | R17 | C-21 |
| R2 | PW-09 | R18 | PW-01 |
| R3 | C-02 | R19 | `rules-web-api-playwright.md` (chờ, flaky) |
| R4 | C-07 | R20 | C-09 + PW-17 + PW-19 |
| R5 | C-04 (+ PW-10) | R21 | PW-07 |
| R6 | PW-10 | R22 | PW-11 |
| R7 | C-06 | R23 | PW-12 |
| R8 | C-03 | R24 | C-35, C-36 |
| R9 | C-05 | R25 | C-37 |
| R10 | C-13 | R26 | C-39 |
| R11 | C-24 | R27 | C-40 |
| R12 | C-25 | R28 | C-41 |
| R13 | C-18 | R29 | C-26 |
| R14 | C-19 | R30 | C-27 |
| R15 | C-20 | R31 | C-29 (chi tiết ở `doc-standard-core.md`) |
| R16 | C-22 (câu 1), C-24 (câu 2) | | |

### 2.2 Mười hai lời dặn (P `docs/learning/00-loi-dan-truoc-khi-bat-dau.md`)

- Cả 12 lời dặn: [rules-core.md](rules-core.md) mục 2, nguyên văn.
- Quy tắc trỏ về lời dặn: lời dặn 3 → cổng HITL #1 ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3); 4 → C-02; 7 → LPW-02; 10 → C-16; 11 → C-46; 12 → C-36.
- Phần thao tác Playwright của lời dặn 5, 6, 7, 8 (chờ, locator, test độc lập, Page Object) → PW-02, PW-01, PW-05, PW-08.

### 2.3 Nhật ký AI #1–#24 (P `docs/ai-log.md`) và bảng L1–L21 (P `.claude/agents/qa-reviewer.md` mục 8)

| Mã kit | ai-log | L | Mã kit | ai-log | L |
|---|---|---|---|---|---|
| LC-01 | #1 | | LPW-01 | #2 | |
| LC-02 | #3 | | LPW-02 | #4 | |
| LC-03 | #6 | | LPW-03 | #5 | |
| LC-04 | #8 | L1, L7 | LPW-04 | #7 | |
| LC-05 | | L6 | LPW-05 | #9 | L2, L3 |
| LC-06 | | L8 | LPW-06 | #10 | L4, L5 |
| LC-07 | | L9 | LPW-07 | #11 | |
| LC-08 | | L10 | LPW-08 | #14 | L15 |
| LC-09 | | L11 | LPW-09 | | L14 |
| LC-10 | #12 | | LPW-10 | | L16 |
| LC-11 | #13 | L12 | LPW-11 | | L17 |
| LC-12 | #15 | | LPW-12 | #17 | |
| LC-13 | | L13 | LPW-13 | | L18 (+ `docs/audit-test-fail-l18.md`) |
| LC-14 | #21 | | LPW-14 | #20 | |
| LC-15 | #16 | L19 | LPW-15 | #19 | L20 (phần CRLF) |
| LC-16 | #18 | L20 (phần mong đợi) | | | |
| LC-17 | #22 | L21 | | | |
| LC-18 | #23 | | | | |
| LC-19 | #24 | | | | |

- Đủ 24 mục ai-log và 21 dòng L; L20 tách đôi vì gồm hai sự cố (ai-log #19 và #18).
- Thứ tự theo ngày xảy ra; dòng L không có ngày xếp theo feature (SD-101 → SD-102 → SD-103 → RB).

### 2.4 Các mục khác của P

| Mục nguồn P | Đích trong kit |
|---|---|
| `CLAUDE.md` "Cấu trúc", "Lệnh" | `tooling-web-api-playwright.md` §2, §3; dòng gộp PR → C-38 |
| `CLAUDE.md` "Bắt đầu chức năng mới" | điểm 1–4, 7 → `pipeline-web-api-playwright.md` §7; điểm 5 → PW-17, PW-18; điểm 6 → PW-06 |
| `CLAUDE.md` "Quy ước viết test" (7 điểm) | PW-01 → PW-07 |
| `CLAUDE.md` "Xử lý phát hiện của qa-reviewer" | C-24, C-26 |
| `CLAUDE.md` "Báo cáo tiến độ cho người dùng" | C-27 |
| `CLAUDE.md` "Quy ước tài liệu" | C-29 đến C-34; chi tiết `doc-standard-core.md` |
| `CLAUDE.md` "Git" | C-35 đến C-37, C-39 |
| `docs/chuan-mo-dau-tai-lieu.md` | `doc-standard-core.md` mục 1–7 |
| `docs/thuat-ngu.md` | `glossary-core.md` (Quy trình QA, Kỹ thuật thiết kế, Bug, AI agent, Git và CI); `glossary-web-api-playwright.md` (Automation và Playwright, API và máy chủ dùng chung) |
| `docs/ai-agent-workflow.md` mục 4, 5 | `pipeline-principles-core.md` mục 3, 2; bảng HITL cụ thể của mục 4 → `pipeline-web-api-playwright.md` §5.1 |
| `docs/ai-agent-workflow.md` mục 1, 2, 3, 6, 7, 8 | `pipeline-web-api-playwright.md` §1, 2, 3, 8.1, 12, 14 |
| `.claude/commands/qa-orchestrator.md` "Pipeline", "Bước 1–7", "HITL", "Vòng healer", "Resume", "Cách dùng" | `pipeline-web-api-playwright.md` §2, 4, 5, 8.2 |
| `.claude/commands/qa-orchestrator.md` "Review sau mỗi bước", "Khi không tái hiện được", "State", "Resume" | `pipeline-principles-core.md` mục 4–7 (nguyên tắc); lệnh và danh sách Resume ở orchestrator và `pipeline-web-api-playwright.md` |
| `docs/ke-hoach-kiem-thu.md` mục 1–12, phụ lục | `template-test-plan-core.md` (khung); mục 5 "Oracle" → C-09; mục 5.1 → C-16; mục 7 tạm dừng → `pipeline-principles-core.md` mục 8; mục 9 → `pipeline-principles-core.md` mục 1.1; mục 10 → C-23, C-27; phụ lục → `kickoff-checklist-core.md` mục 6; bản đã điền → `example-test-plan-web-api-playwright.md` |
| `docs/test-summary-report.md` | `template-test-completion-report-core.md` |
| `docs/ai-log.md` phần mở đầu, "Ghi chú" | `kickoff-checklist-core.md` mục 5 |
| `docs/audit-test-fail-l18.md` mục 3, 7 | LPW-13; PW-18 |
| `docs/learning/02`–`11` "Lỗi hay gặp", "Checklist" | `guide-automation-web-api-playwright.md` §9.1–9.8 |
| `docs/learning/02`–`11` "Ngoài thực tế" | `guide-automation-web-api-playwright.md` §12 |
| `.claude/agents/bug-reporter.md` mục 4 (test lại) | `pipeline-web-api-playwright.md` §9 |
| `.claude/agents/qa-reviewer.md` mục 1 ý 3 "Tự đếm lại" | C-14 |

### 2.5 Các mục của L

| Mục nguồn L | Đích trong kit |
|---|---|
| `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 0 | phiếu `setup-env-web-api-playwright.md` §1–6; C-30, C-39, C-41; `kickoff-checklist-core.md` mục 1 |
| mục 1 "Vai trò và mục tiêu" | `pipeline-web-api-playwright.md` §1; câu "Cách làm việc" → C-17 |
| mục 2 "Dùng lại khung có sẵn" | `kickoff-checklist-core.md` mục 3; `tooling-web-api-playwright.md` §6 |
| mục 3.1–3.4 (R1–R31) | mục 2.1 ở trên |
| mục 4 "Công nghệ và cấu trúc" | `tooling-web-api-playwright.md` §1, §2; câu "Cài gì thêm phải hỏi người trước" → C-44 |
| mục 5 (Bước 0–7) | `pipeline-web-api-playwright.md` §4; Bước 0 → `kickoff-checklist-core.md` mục 3; Bước 4 câu báo cáo theo QC → C-13 |
| mục 6 "Script và lệnh" | `tooling-web-api-playwright.md` §4 |
| mục 7 "Agent và orchestrator" | `pipeline-web-api-playwright.md` §3 cột "Không được"; `tooling-web-api-playwright.md` §7; agent |
| mục 8 "Tối ưu thời gian" | `pipeline-web-api-playwright.md` §13; ý 6 → C-14; ý 7 → `pipeline-principles-core.md` mục 6; ý 9 → C-35 |
| mục 9 "Định nghĩa xong" | `pipeline-web-api-playwright.md` §11; dòng ai-log → C-33 |
| `CLAUDE.md` "Nguyên tắc cốt lõi" | `pipeline-principles-core.md` mục 2 luật 1, mục 7 (bỏ chế độ bỏ qua HITL #2) |
| `CLAUDE.md` "Models được dùng" | `pipeline-principles-core.md` mục 1.2 (bí danh, không số phiên bản) |
| `.claude/commands/qa-orchestrator.md` lý do HITL #2, #3; `pipeline_version` | `pipeline-principles-core.md` mục 3, mục 7 |
| `.claude/agents/*.md`, `MyHanhThem/qa-reviewer.md`, `MyHanhThem/bug-reporter.md` | agent tương ứng |
| `MyHanhThem/cau-truc-code-playwright.md` | `tooling-web-api-playwright.md` §2 |
| `kb/q-and-a-archive.md` | khuôn kho tri thức: `pipeline-principles-core.md` mục 7 (tên thư mục theo P: `knowledge-base/`) |

### 2.6 Đề xuất bổ sung (ADD, TPL, AGT) có đích ở các file core

Theo kết luận soát QA (Nhận hoặc Sửa) và quyết định chủ kit 6, 15. Mục còn lại có đích ở topic hoặc agent, hoặc ở `BACKLOG.md`.

| Mã | Đích | Hiệu lực |
|---|---|---|
| ADD-02 | `doc-standard-core.md` mục 9 (giữ `file:dòng`, thêm phiên bản soát, mốc bền) | Khuyến nghị |
| ADD-03 | C-15 | Khuyến nghị |
| ADD-04 | C-08 | Khuyến nghị |
| ADD-05 | C-42 | Khuyến nghị |
| ADD-06 | C-45; CK-CLOSE-03 | Khuyến nghị |
| ADD-07 | `pipeline-principles-core.md` mục 9; CK-CLOSE-01 đến CK-CLOSE-06 | Khuyến nghị |
| ADD-09 | `BACKLOG.md` (soát QA chuyển PM, PM hoãn) | |
| ADD-10 | `pipeline-principles-core.md` mục 7 (bản QA sửa: không đặt hạn cố định) | Khuyến nghị |
| ADD-11 | `pipeline-principles-core.md` mục 7 | Khuyến nghị |
| ADD-12 | CK-CLOSE-04 (không vào file bài học) | Khuyến nghị |
| ADD-14 | C-46 (không vào file bài học) | Khuyến nghị |
| TPL-01 | `template-test-completion-report-core.md` | Khuyến nghị (khung P là Bắt buộc) |
| TPL-02 | thuật ngữ Session-based testing ở `glossary-core.md`; khuôn charter theo agent test-design (quyết định 15: không thêm file mẫu) | Khuyến nghị |
| AGT-01 | không thêm agent; người lập khác người soát ở `template-test-completion-report-core.md`, CK-CLOSE-05 | Khuyến nghị |
| ADD-15, 16, 17, 18, 19, 31, 32 | thuật ngữ ở `glossary-web-api-playwright.md`; quy tắc ở file topic (bảng dưới) | Khuyến nghị |

Mục có đích ở topic hoặc agent:

| Mã | Đích | Hiệu lực |
|---|---|---|
| ADD-08, ADD-25 | `pipeline-web-api-playwright.md` §9 (luồng test lại và hồi quy); `qa-orchestrator.md` | Khuyến nghị |
| ADD-15 → ADD-19 | PW-28 → PW-32 (ADD-17 một phần: tag `@mock` và luật RTM ở `BACKLOG.md`) | Khuyến nghị |
| ADD-20, ADD-21 (gộp ADD-13), ADD-22, ADD-23 | PW-33, PW-34, PW-35, PW-36; `guide-automation-web-api-playwright.md` §13 | Khuyến nghị |
| ADD-26 | `pipeline-web-api-playwright.md` bước 4 điều kiện vào; agent executor-playwright "Phase 0" | Khuyến nghị |
| ADD-27 | nhãn `env-issue`, `spec-gap` ở agent executor-playwright | Khuyến nghị |
| ADD-28 | PW-21; agent executor-playwright | Khuyến nghị |
| ADD-29, ADD-30 | agent healer-playwright | Khuyến nghị |
| ADD-31 | PW-37; CK-API-08 (API3, API5; API4, API6, API9 ở `BACKLOG.md`) | Khuyến nghị |
| ADD-32 | PW-38 | Khuyến nghị |
| ADD-33 | CK-SG-13 | Khuyến nghị |
| ADD-34, TPL-02 | agent test-design mục "Khám phá theo phiên (charter)"; CK-TD-10 | Khuyến nghị |
| ADD-35 | agent bug-reporter (bug API) | Khuyến nghị |
| TPL-03 | CK-CI-01; `guide-automation-web-api-playwright.md` §13.5 | Khuyến nghị |
| A `anhdang28/playwright-automation-testing` `05-debug-ci`, `06-review`; `anhdang28/api-testing` README §1.2 (ý) | `guide-automation-web-api-playwright.md` §13.6, §13.7, §13.8 | Khuyến nghị |

### 2.7 Thuật ngữ của bản gom

- 48 thuật ngữ nhóm Quy trình QA (25), Kỹ thuật thiết kế test case (5), Bug (8), AI agent (10) và 17 thuật ngữ nhóm Git và CI: [glossary-core.md](glossary-core.md), giữ đủ.
- 35 thuật ngữ nhóm Automation và Playwright (22), API và máy chủ dùng chung (13): `glossary-web-api-playwright.md`, giữ đủ (máy đếm: 100/100 thuật ngữ của bản gom có mặt).

## 3. Sổ xung đột đã giải

Mỗi dòng: chủ đề, hai bên kèm file:dòng của nguồn, bên được chọn, lý do. Thứ tự ưu tiên P → L → A → O; quyết định chủ kit (K) thắng cả hai; quy tắc topic thắng quy tắc core.

| # | Chủ đề | Bên 1 | Bên 2 | Chọn | Lý do |
|---|---|---|---|---|---|
| 1 | Cách ghi câu trả lời HITL #1 | P `.claude/agents/test-design.md:94-108`: bảng có cột Trả lời | L `MyHanhThem/yeu-cau-build-he-thong-qa.md:68` (R14): `### Qn.` + `**Trả lời:**` | P | Ưu tiên P; giữ phần "gom một lần, có context, đề xuất, ảnh hưởng" của R14; câu trả lời dài đưa chi tiết xuống dưới bảng (C-19) |
| 2 | Bỏ qua HITL #2 | P `docs/ai-agent-workflow.md:89`, `qa-orchestrator.md`: không có chế độ bỏ | L `CLAUDE.md:20`: "HITL #2 có thể skip với approve-all mode" | P | HITL #2 là chỗ duy nhất duyệt phạm vi trước khi đầu tư automation (chính L ghi ở `.claude/commands/qa-orchestrator.md:122`) |
| 3 | File câu hỏi | P `test-design.md:94`: một file `q-and-a.md` | L `CLAUDE.md:45`, `.claude/agents/test-design.md:17`: `internal-question.md` riêng | P | Ưu tiên P; R14 cũng chống hai file câu hỏi trùng (LC-03) |
| 4 | Healer gặp timeout | P `.claude/agents/healer.md:26`, `CLAUDE.md:73`: không tăng chờ, chờ đúng điều kiện | L `.claude/agents/healer.md:30`: "cần tăng timeout" | P | Trái lời dặn 5; áp ở agent healer-playwright (cụm agent) |
| 5 | Healer sửa expected | P `healer.md:35`: không bao giờ | L `healer.md:124`: "trừ khi rõ ràng là test viết sai logic" | P | Expected sai đi đường riêng (dòng 14) |
| 6 | Số bước, số agent | P `CLAUDE.md:7`: 6 agent theo bước + qa-reviewer | L `CLAUDE.md:9-15`: 5 agent | P | Ưu tiên P, đã chạy 5 feature |
| 7 | Thư mục kiến thức | P `qa-orchestrator.md:67,105`: `knowledge-base/` | L `CLAUDE.md:60`: `kb/` | P | Ưu tiên P (L `yeu-cau…md:114` cũng dùng `knowledge-base/`) |
| 8 | Định danh tác giả commit | P `CLAUDE.md:123`: một tác giả cố định | L `yeu-cau…md:90` (R25): "đúng như mục 0" | Chung | Quy tắc không ghi tên; định danh đặt trong `CLAUDE.md` của đồ án (C-37, khung ở `kickoff-checklist-core.md` mục 4) |
| 9 | Dòng `Co-Authored-By` | P `CLAUDE.md:123`: **Không** thêm | L `yeu-cau…md:90`: "nếu người dùng không muốn" | P | Ưu tiên P |
| 10 | Locator: XPath | P `docs/learning/00…md:47` (lời dặn 6): "không dùng XPath dài" | P `CLAUDE.md:72`, L R18: "Không dùng XPath, không `.nth()` cố định" | Quy tắc topic | Chặt hơn, đã dùng thật; lời dặn giữ nguyên văn vì là bộ đóng, ghi chú ở `rules-core.md` mục 2 |
| 11 | Hỏi trước commit | P `CLAUDE.md:112`, L R24: hỏi trước **mỗi** commit và push | L `yeu-cau…md:247`: commit theo nhóm, hỏi một lần | Gộp | Không trái nhau khi một lần hỏi liệt kê đủ mọi commit của nhóm (C-35) |
| 12 | Trạng thái sau review | P `CLAUDE.md:81`: chỉ ✅ khi mọi chỗ đã sửa; `qa-orchestrator.md:75`: lượt 2 "tới khi ✅" | L R16 `yeu-cau…md:70`, `:182`: sửa cái chặn việc và sai sự thật, còn lại backlog | Gộp | Ba trạng thái: đã sửa (✅), một phần (R11), backlog có người duyệt; backlog không tính là đã sửa (C-24) |
| 13 | Trùng nội dung P và L | P `CLAUDE.md:80-124` | L R24–R26, R29–R31 | P | Giữ câu P, thêm chi tiết chỉ L có (vd danh sách không commit của R26, máy kiểm của R31) |
| 14 | Bug bị bác ở HITL #3 | P `docs/ai-agent-workflow.md:90`, `qa-orchestrator.md:151`: chuyển thành script-issue cho healer | L `.claude/commands/qa-orchestrator.md:193`: "loại bỏ false positive" | Theo nguyên nhân | Code test sai → healer (P); expected sai → test-impl + duyệt lại TC (K quyết định 11); hành vi ngoài requirement → `q-and-a.md` (Khuyến nghị, F-06) |
| 15 | Ký hiệu mức phát hiện | P `.claude/agents/qa-reviewer.md:214`, `:26`; `qa-orchestrator.md:73,84`: ký hiệu màu đỏ, cam, vàng và dấu hỏi; chữ Critical / Major / Minor | K quyết định 8 | K | Chữ: Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ; "Đã kiểm chứng" thay ký hiệu cặp; severity của bug giữ nguyên |
| 16 | Ký hiệu báo tiến độ | P `CLAUDE.md:91-94`, L R30: biểu tượng trước 4 phần | P `docs/ke-hoach-kiem-thu.md:218`: nhãn chữ; K quyết định 13 | K | Không emoji trang trí; giữ nguyên chữ của 4 phần (C-27) |
| 17 | Khi nào chạy lượt 2 | P `qa-orchestrator.md:75`: kiểm lại lượt 2 "tới khi ✅" | P `qa-orchestrator.md:84`: lượt 2 chỉ khi lượt 1 còn mức nghiêm trọng hoặc lớn | K quyết định 9 | Câu sau (người dùng chốt 2026-11-27) cụ thể hơn; viết thành luật lượt 2 ở `pipeline-principles-core.md` mục 4.2 |
| 18 | Phát hiện Lớn của review code test trước lần chạy chính thức | P `qa-orchestrator.md:74`: kết luận cần sửa đưa vào HITL kế tiếp (tức sau lần chạy chính thức) | K quyết định 10 | K | Luật trước lần chạy chính thức (`pipeline-principles-core.md` mục 4.3) |
| 19 | Định nghĩa xong: test bug đã biết | L `yeu-cau…md:254`: "Toàn bộ test chạy pass (bug đã biết dùng `test.fail()`)" | L R10 `yeu-cau…md:60`; P `docs/ke-hoach-kiem-thu.md:152`: pass, hoặc fail kèm bug report đã duyệt | P | Câu P đúng với R10 (C-13; khung kế hoạch mục 7) |
| 20 | Quy tắc mới trong lúc làm đồ án | L `yeu-cau…md:259`: bổ sung ngay vào mục 3 của file yêu cầu | Bản gom `AGENTS.md` mục 5, 6: ghi vào đồ án, cuối đồ án mới đưa về kit | Kit | Không sửa kit khi đang làm đồ án (`lessons-learned-core.md` mục 3) |
| 21 | Flaky có chặn không | P `qa-orchestrator.md:40`: "flaky → ghi nhận, không chặn" | P `docs/ke-hoach-kiem-thu.md:153`: không còn test chập chờn chưa rõ nguyên nhân mới xong | Gộp | Flaky không chặn bước kế, nhưng chặn điều kiện xong (soát QA F-12); cách xác nhận ở file topic |
| 22 | Phân loại bài học #12, #23 | Hướng dẫn PM: giữ như bản gom (core) | Hướng dẫn QA F-04: chuyển về topic | PM | Quyết định chủ kit 16: cấu trúc file theo PM; bài học của hai mục đúng với mọi công cụ, chi tiết Playwright là ví dụ |
| 23 | Nhóm thuật ngữ Git và CI | Hướng dẫn PM 3.5: ở core | Hướng dẫn QA 2.9: ở topic | PM | Quyết định chủ kit 16 |
| 24 | Định nghĩa Bug / Defect | P `docs/thuat-ngu.md:49`: "Hệ thống hoạt động khác với yêu cầu" | O ISTQB CTFL v4.0.1 mục 1.2.3: defect nằm trong sản phẩm công việc (code, tài liệu, script test); failure là biểu hiện khi chạy | O (sửa sự thật) | Câu P là nghĩa của failure (soát QA F-34); câu P giữ trong cùng ô làm nghĩa của failure |
| 25 | Thư mục gốc repo L | Hướng dẫn PM-11: xử lý như nguồn A | K quyết định 3 | K | Người dùng cho lấy hết repo L, trích nguyên văn |
| 26 | Tên model | L `CLAUDE.md:64-72`: ghi số phiên bản model | P `qa-orchestrator.md:85`: "model Sonnet" | Bí danh | Tên model đổi theo thời gian; dùng `sonnet` / `opus`, không ghi vào frontmatter (`pipeline-principles-core.md` mục 1.2) |
| 27 | Mốc hoàn tất khi Resume | P `qa-orchestrator.md:188`, L `qa-orchestrator.md:262`: có `rtm-report.html` → hoàn tất | P `qa-orchestrator.md:45`: sau RTM còn review defects, review cuối, người duyệt commit | Khuyến nghị | Mốc hoàn tất sau review cuối và cổng commit (soát QA F-08) |
| 28 | Tái hiện bug trước hay sau HITL #3 | L `yeu-cau…md:168`: tái hiện bằng tay trong bước executor | P `docs/ai-agent-workflow.md` mục 3, 5 (luật 4): bug-reporter tái hiện độc lập sau HITL #3 | P | Áp ở file topic |
| 29 | Lệnh chạy chính thức | L `yeu-cau…md:162-163`: không cờ, `--repeat-each=2` | P `CLAUDE.md:19,24`: `--official`, `test:stability` | P | Lệnh của L bị script từ chối; áp ở file topic |
| 30 | Số cột `test-cases.csv` | L `yeu-cau…md:144`: 15 cột | P `.claude/agents/test-impl.md:32`: 16 cột có `screen` | P | RTM đọc cột `screen`; khuôn chốt một nơi ở agent test-impl (quyết định chủ kit 15) |
| 31 | Chuẩn bị code trong lúc chờ HITL | L `yeu-cau…md:245`: chuẩn bị Page Object trong lúc chờ | P `qa-orchestrator.md`: viết code chỉ sau HITL #2 | Gộp | Được chuẩn bị phần không phụ thuộc câu trả lời, chỉ ở thư mục nháp (`pipeline-principles-core.md` mục 6) |
| 32 | Trích dẫn bằng chứng | P `.claude/agents/qa-reviewer.md:22,193`: `file:dòng` | A `anhdang28/testing-with-ai/RULES.md` §7: mốc bền, không số dòng trơn | P + A | Giữ `file:dòng`, thêm phiên bản soát và mốc bền (Khuyến nghị; ADD-02 bản QA sửa) |
| 33 | Đề xuất bổ sung nhận vào | Hướng dẫn PM mục 7: giữ 18 | Hướng dẫn QA mục 7: nhận hoặc sửa khoảng 39 | QA | Quyết định chủ kit 6; mục chưa kiểm chứng hiệu lực Khuyến nghị |
| 34 | Giữ ký hiệu mức ở v0.1 | Hướng dẫn PM mục 2.7: giữ tới v0.2 | K quyết định 8 | K | Đổi sang chữ ngay ở v0.1 |
| 35 | Bản HTML của sơ đồ | P `CLAUDE.md:106`: cập nhật md + HTML cùng commit | K quyết định 12 | K | Bỏ HTML; Mermaid trong md là nguồn chuẩn duy nhất (C-31) |
| 36 | Tên topic | Bản gom: `e2e-api-playwright` | Quyết định chủ kit (2026-12-12): `web-api-playwright` theo quy ước `<đối tượng>-<công cụ>` | K | Đặt tên topic theo đối tượng test và công cụ; các topic dự kiến đặt cùng quy ước |

## 4. Nội dung không đưa vào

| Mục nguồn | Lý do |
|---|---|
| P `docs/learning/01`–`11` phần dạy cho người mới (làm mẫu, giải thích từng bước) | Kit không dạy; phần "Lỗi hay gặp", "Checklist", "Ngoài thực tế" đi vào `guide-automation-web-api-playwright.md` (cụm topic) |
| P `docs/learning/00` bảng "Cách học trong dự án này" (khung có biểu tượng) | Khung giữ ở C-34 bằng chữ, bỏ biểu tượng trang trí |
| P `docs/tong-quan-du-an.md` (hồ sơ đồ án học) | Riêng đồ án mẫu; số liệu chính giữ làm bằng chứng ở `sources-core.md` mục 1 và ví dụ của template |
| P `docs/test-summary-report.md`, `docs/ke-hoach-kiem-thu.md` số liệu, tên người | Chỉ giữ làm "Ví dụ (đồ án mẫu)"; khung ở template |
| P `docs/ai-agent-workflow.html`, bản HTML của sơ đồ trong bản gom | Quyết định chủ kit 12; còn ở commit mốc `ccf6531` và repo P |
| P `CLAUDE.md` dòng đầu "Đọc trước" (link `tong-quan-du-an.md`, `ai-agent-workflow.md`) | Thay bằng thứ tự đọc ở khung `CLAUDE.md` (`kickoff-checklist-core.md` mục 4) |
| L `QC-Agent-Teams.html` | Bản đồ quan hệ agent đã nằm trong bảng vai của pipeline topic; HTML không phải nguồn chuẩn |
| L `login-form-test/`, `auto-scripts/` | Dữ liệu và code của bài tập học, không phải quy tắc |
| L `CLAUDE.md` "Cấu trúc file trong một QA run" (`qa/q-and-a.md`, `internal-question.md`) | Trái cấu trúc của P (sổ xung đột dòng 3, 7) |
| A các ví dụ MiniShop, Wallet ABC và số liệu đi kèm | Số minh họa, không có nguồn đo |
| A bộ chỉ số D/N, A/N, V/N, VA/A | Không lấy nguyên dạng; phần đáng lấy (mẫu số 0, tách pass lần đầu và flaky, phần chưa kiểm lên đầu) ở C-15 và template báo cáo hoàn tất |
| A mẫu Go / No-Go, ROI automation, post-mortem | Ngoài phạm vi topic, chưa dùng thật |
| Đề xuất hoãn hoặc bác (ADD-09 và các mục khác theo soát QA, AGT-02) | Ghi ở `BACKLOG.md` của repo kit |
| P `docs/learning/02`–`11` các mục checklist tự học của người học | Kit không dạy; checklist dùng cho việc test đã vào `guide-automation-web-api-playwright.md` §9 |

## 5. Giấy phép và cách dùng

- **P, L**: repo của chủ kit; trích nguyên văn, ghi commit ở mục 1.
- **A**: không có file giấy phép (đã kiểm 6 repo ở mục 1); chỉ lấy ý, viết lại bằng lời mình, ghi `anhdang28/<repo>/<file>`; không chép câu, không chép bảng, không chép số minh họa.
- **O, ISTQB và ISO**: giữ bản quyền; chỉ dẫn mục, diễn giải ngắn, không chép bảng hay đoạn syllabus.
- **O, Playwright, OWASP, GitHub Docs**: dẫn URL, diễn giải; đoạn trích ngắn đặt trong ngoặc kép kèm nguồn.
- Kit không chứa đường dẫn máy, tên người dùng máy, email ngoài email noreply của GitHub; số liệu và tên hệ thống của đồ án mẫu là hệ thống demo công khai.

## Nguồn

- Mục 1: commit đọc bằng `git log -1` ở từng repo lúc hợp nhất (2026-12-11).
- Mục 2, 3: hướng dẫn hợp nhất v0.1 (PM mục 2.1, 2.3, 3.7; QA mục 2.4–2.8, 6, 7) và quyết định chủ kit 1–16; file:dòng đã đối chiếu lại trên nguồn ở commit ghi ở mục 1.
- Mục 4, 5: hướng dẫn PM mục 3.7; danh sách "đã xem nhưng không đề xuất" của đợt đề xuất bổ sung.
