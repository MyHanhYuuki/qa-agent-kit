# Hướng dẫn viết 5 topic v0.2 của project-manager (bản lưu)

Bản lưu hướng dẫn trước khi viết (đợt 7) của project-manager cho 5 topic v0.2: khuôn topic, dàn ý từng topic, agent, nguồn, kế hoạch cụm.

- **Ngày**: 2026-12-13
- **Đổi khi lưu**: tên file, đường dẫn máy thành mô tả, tên thiết bị riêng thành mô tả
- **Chỉ ở kit**: không copy sang đồ án
- **Người viết bản gốc**: project-manager

## Bản gốc: Hướng dẫn viết 5 topic v0.2 của project-manager (guide-v0.2-pm)

Hướng dẫn trước khi viết (pha 7) cho 5 topic mới của qa-agent-kit: khuôn chung, dàn ý từng topic, quyết định agent, nguồn, thứ tự viết, câu hỏi cho chủ kit.

- **Phạm vi**: kit `kit-v0.1.0` (core, `topics/web-api-playwright/`, 7 agent, `/qa-orchestrator`, `tools/check-kit.mjs`); 5 topic v0.2; agent của đồ án chatbot; nguồn P, L, B, A, O
- **Kết luận**: Đi tiếp sau khi sửa: làm cụm 8-0 "nền đa topic" trước, rồi 8a security
- **Số phát hiện**: Nghiêm trọng 2, Lớn 9, Nhỏ 4 (mục 0)
- **Đối chiếu**: PMBOK bản 8; quyết định chủ kit 1–23; hướng dẫn hợp nhất v0.1 của PM; trang chính thức ISTQB, OWASP, k6, Appium (kiểm ngày 2026-12-13)
- **Ngày**: 2026-12-13

## Quy ước

- Mức phát hiện theo kit: Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ (quyết định chủ kit 8). Mã phát hiện `PM-20261213-n`.
- "Bắt buộc" trong hướng dẫn này là việc người viết phải làm; hiệu lực của từng quy tắc trong topic vẫn theo nguồn (doc-standard-core mục 8).
- Mã nguồn: P, L, A, O, K như `core/sources-core.md` mục 1; **B** là mã mới đề xuất cho đồ án chatbot đang làm của chủ kit (mục 4.1, câu hỏi Q4).
- Số token, số buổi là **ước tính** (mục 5.4); chưa đo bằng script.
- Phần ghi "(chưa kiểm)" là thứ người viết phải kiểm trên trang chính thức trước khi trích.

## 0. Phát hiện trên kit v0.1 ảnh hưởng tới v0.2

| ID | Mức | Miền | Chỗ | Vấn đề | Đề xuất |
|---|---|---|---|---|---|
| PM-20261213-1 | Nghiêm trọng | Resources | `agents/test-design.md:4`, `agents/bug-reporter.md:4`, `agents/qa-reviewer.md:4`; `BACKLOG.md` BL-23 | 3 agent "không gắn công cụ" mang công cụ MCP Playwright trong `tools:`, thân bài trỏ `PW-`, `rules-web-api-playwright.md`, khuôn CSV web. Copy sang đồ án k6 hay SQL thì agent gọi công cụ không có, đọc file không có | Tách lõi và lớp topic (mục 3.1): `tools:` gốc trong kit, công cụ của topic ghép lúc copy; phần riêng topic chuyển nguyên văn sang file topic |
| PM-20261213-2 | Nghiêm trọng | Governance | `topics/web-api-playwright/setup-env-web-api-playwright.md` mục 1; `core/kickoff-checklist-core.md` | Kit chưa có cổng "được phép test" và danh sách đích cho phép. Topic security và performance gửi tấn công hay tải thật; thiếu cổng là rủi ro pháp lý | Cổng phạm vi HITL #0 và máy kiểm đích (`check-target`) bắt buộc ở 2 topic này (mục 2.1, 2.2); thêm mục kickoff chung "đích chỉ trong danh sách cho phép" |
| PM-20261213-3 | Lớn | Governance | `commands/qa-orchestrator.md:5-6` | Một lệnh điều phối riêng của topic web; nhiều topic mà giữ một file thì thành if/else theo topic | Một lệnh mỏng mỗi topic, giao thức chung ở core (mục 3.2) |
| PM-20261213-4 | Lớn | Scope | `tools/check-kit.mjs:328`, `:359-361`, `:461`, `:487-490`, `:652-673` | Máy kiểm gắn cứng `PW`, `LPW`, tên topic web, tiêu đề CSV `viewpoint_id/tc_id`, số dòng P của 8 agent, hậu tố `-playwright` | Sửa máy kiểm theo mục 1.8 trước khi viết topic đầu tiên |
| PM-20261213-5 | Lớn | Scope | `agents/qa-reviewer.md` mục 7 | Họ checklist `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` là của Playwright, nằm chung với họ chung; topic mới thêm họ vào cùng file thì agent phình, K6 báo trùng khi hai topic cùng đặt `CK-EXEC` | File `checklist-<topic>.md` cho mỗi topic, họ mã có tiền tố công cụ (mục 1.5) |
| PM-20261213-6 | Lớn | Scope | `core/doc-standard-core.md` mục 9; đề bài gợi ý `PERF-`, `LLM-` | `PERF` 4 chữ, trái "2–3 chữ"; `LLM-nn` lẫn với mã OWASP `LLM01:2026` mà đồ án chatbot dùng khắp nơi | `PF-` / `LPF-`, `AI-` / `LAI-` (mục 1.5; câu hỏi Q6) |
| PM-20261213-7 | Lớn | Risk | đồ án chatbot `docs/owasp-llm-2026.md` (ngày công bố 03/08/2026) và trang OWASP GenAI (công bố 1–2/09/2026) | Danh sách 10 mã 2026 khớp nhau, ngày công bố lệch | Người viết 8e kiểm lại trên genai.owasp.org, ghi ngày đọc; không trích ngày cho tới khi kiểm (Nghi ngờ) |
| PM-20261213-8 | Lớn | Risk | `core/sources-core.md` mục 1 dòng A | Dòng nguồn A chỉ có 6 repo; v0.2 dùng thêm `security-testing-for-qa` (`5794937`), `performance-testing-k6` (`42937b9`), `database-testing` (`2a1b90a`), `multi-platform-and-store-testing` (`f09e1cb`); cả 4 không có file giấy phép (`performance-testing-k6` chỉ ghi "MIT" trong `package.json`) | Thêm commit vào dòng A; vẫn coi là không giấy phép, chỉ lấy ý (mục 4) |
| PM-20261213-9 | Lớn | Resources | `BACKLOG.md` BL-10, BL-11; quyết định chủ kit 14, 21 | Quyết định 21 thay 14 cho topic mới nhưng tiêu chí nhận agent của v0.1 (đã dùng ở đồ án đã đóng) chặn mọi agent của đồ án chatbot vì đồ án chưa đóng | Tiêu chí v0.2 ở mục 3.3; quyết định từng agent ở mục 3.6 |
| PM-20261213-10 | Lớn | Schedule | `reviews/guide-merge-v0.1-pm.md` mục 6.4; `CLAUDE.md` của kit | DoD v0.1 có "10 câu kiểm hiểu" nhưng không nói bước 0 phải chạy trên hệ thống thật; quyết định 23 giới hạn 1 lần chạy thử, nên lần đó phải đủ sức bắt lỗi | DoD mỗi topic ở mục 5.5: lần chạy thử gồm copy, K21, 10 câu, smoke bước 0 trên SUT cục bộ |
| PM-20261213-11 | Lớn | Scope | `topics/README.md` mục "Khuôn file của một topic"; `AGENTS.md` mục 3 | Khuôn chưa có file checklist của topic, lệnh điều phối của topic, topic nền; bảng copy chỉ một loại `commands/` | Khuôn mới ở mục 1.1, dòng bảng copy ở mục 1.7 |
| PM-20261213-12 | Nhỏ | Scope | `AGENTS.md` mục 5 ("Topic mới tăng số phụ") và lộ trình "5 topic ở v0.2" | Theo luật thì 5 topic là v0.2 → v0.6 | Câu hỏi Q7 |
| PM-20261213-13 | Nhỏ | Stakeholders | `topics/web-api-playwright/README.md:6` và các agent | Câu "6 agent có công cụ trình duyệt" (`mcp-web-api-playwright.md` mục 3) sẽ sai khi lớp topic tách | Sửa cùng commit của cụm 8-0 |
| PM-20261213-14 | Nhỏ | Risk | Ứng viên A `performance-testing-k6` | Nguồn A có lỗi số học và lệch code với tài liệu (Little's Law, 99,0% = 7h12m không phải 7h18m, tỷ lệ 70/20/10 không có trong code) | Chỉ lấy ý, tự tính lại mọi công thức bằng script (C-14) |
| PM-20261213-15 | Nhỏ | Resources | Phiên bản công cụ | k6 đã lên v2 (v2.0.0 2026-05-11, bỏ executor `externally-controlled`); Appium đã lên 4 (4.0.0 2026-11-15); ZAP đổi tên thương hiệu "ZAP by Checkmarx", ảnh `ghcr.io/zaproxy/zaproxy:stable` | Ghim phiên bản ở `tooling-<topic>.md`; không chép phiên bản từ nguồn A |

## 1. Khuôn chung của một topic

Rút từ `topics/web-api-playwright/`; mọi topic v0.2 theo khuôn này, chỗ nào khác phải ghi lý do trong README của topic.

### 1.1 File bắt buộc và tùy chọn

| File trong `topics/<topic>/` | Bắt buộc | Ghi chú v0.2 |
|---|---|---|
| `README.md` | Có | Khuôn ở mục 1.6 |
| `pipeline-<topic>.md` | Có | Nhãn **Agent tham gia** (danh sách copy), **Mã topic**, **Topic nền** (khi có) |
| `rules-<topic>.md` | Có | Khối 5 nhãn như `PW-nn` |
| `lessons-learned-<topic>.md` | Có | Topic mới chưa có sự cố thật: mục 1 "Tổng hợp" để trống có câu "chưa có đồ án đóng"; được mang bài học của nguồn B, P đã xảy ra thật nếu đúng với topic (ví dụ LPW-11, LPW-14 cho security) |
| `setup-env-<topic>.md` | Có | Thêm mục "Cho phép và phạm vi" ở topic security, performance (mục 2.1, 2.2) |
| `tooling-<topic>.md` | Có | Mục 5 "Khuôn file máy đọc" (CSV, JSONL, YAML) là nơi duy nhất của khuôn |
| `checklist-<topic>.md` | Có (mới) | Họ `CK-` riêng topic mà qa-reviewer dùng; tách khỏi `agents/qa-reviewer.md` (BL-23) |
| `glossary-<topic>.md` | Khi có thuật ngữ riêng | 5 topic đều có |
| `guide-automation-<topic>.md` | Khi có code test | Cả 5 topic |
| `mcp-<topic>.md` | Khi agent dùng MCP | Mục 3 là bảng lớp công cụ (mục 3.1); topic không dùng MCP thì không có file này, bảng công cụ của agent nằm ở `tooling-<topic>.md` mục 7 |
| `template-requirement-<topic>.md` | Khi đầu vào có dạng máy đọc | Cả 5 topic (AC dạng `- **AC-n**:`) |
| `template-<loại>-<topic>.md` | Khi topic cần khung riêng | Security: `template-rules-of-engagement-security-web-api.md`; performance: `template-workload-model-performance-k6.md` |
| `example-test-plan-<topic>.md` | Khi có đồ án mẫu | Topic mới chưa có đồ án đóng: viết kế hoạch "điền cho đồ án thật dự kiến", nhãn **Trạng thái**: dự kiến; điền lại sau đồ án |
| `starter/` | Khi có code mẫu | Có `README.md`; chạy được với SUT cục bộ ở bước 0 |

File ngoài thư mục topic, mỗi topic phải có:

- `commands/qa-orchestrator-<topic>.md`: lệnh điều phối của topic (mục 3.2).
- Agent mới của topic trong `agents/` (mục 3.5).
- Một dòng ở bảng "Topic và lộ trình" của `README.md` kit, `AGENTS.md` mục 2, `topics/README.md`.

### 1.2 Đặt tên file

- `<loại>-<topic>.<đuôi>`, loại thuộc danh sách: `pipeline`, `rules`, `lessons-learned`, `setup-env`, `tooling`, `checklist`, `glossary`, `guide-automation`, `mcp`, `template-<tên>`, `example-<tên>`.
- Tên topic giữ đúng quyết định chủ kit 18: `security-web-api`, `performance-k6`, `database-sql`, `mobile-appium`, `ai-chatbot-llm`.
- File trong `starter/` theo quy ước của công cụ (`k6/`, `tests/`, `pyproject.toml`), không mang hậu tố topic, vì vào gốc repo đồ án.
- Agent: `<vai>-<công cụ>` (mục 3.4).

### 1.3 Thứ tự mục theo loại file

| Loại file | Thứ tự mục (theo bản web-api-playwright) |
|---|---|
| `pipeline-` | Quy ước → 1 Tóm tắt; vai trò và mục tiêu → 2 Sơ đồ luồng (2.1 luồng chính, 2.2 vòng chạy / phân loại) → 3 Agent tham gia và bảng vai → 4 Các bước (thẻ bước 0 → n, cùng khung bảng Trường / Nội dung) → 5 HITL (5.1 bảng cổng, 5.2 luật trước lần chạy chính thức, 5.3 bug bị bác) → 6 Phân loại kết quả, vòng lặp, giới hạn → 7 Bắt đầu feature mới, đặt tên, đánh số → 8 Nơi lưu, trạng thái, chạy tiếp → 9 Test lại, hồi quy → 10 Hoàn tất đợt → 11 Định nghĩa xong (2 nhóm) → 12 CI → 13 Tối ưu thời gian → 14 So với công cụ có sẵn → Nguồn |
| `rules-` | 1 Cách đọc → 2… nhóm quy tắc theo chủ đề (code test, thiết kế và oracle, chạy chính thức, an toàn môi trường, CI) → nhóm "Khuyến nghị từ nguồn ngoài" → "Đã bỏ" → Nguồn |
| `lessons-learned-` | Quy ước → 1 Tổng hợp (bảng 7 cột như LPW) → 2 Chi tiết (khối Chuyện xảy ra / Xử lý / Bài học / Quy tắc liên quan / Nguồn) → Nguồn |
| `setup-env-` | Cách điền → 1 Hệ thống test → 2 Phạm vi → 3 Tài khoản và bí mật → 4 Ngân sách và giới hạn → 5 Người và quyết định → 6 Repo, git, tài liệu → 7 Sau khi phiếu điền xong → Nguồn; topic security, performance chèn "Cho phép và phạm vi" làm mục 2 và dời số |
| `tooling-` | Quy ước → 1 Công nghệ (bảng, ghim phiên bản) → 2 Cấu trúc thư mục → 3 Lệnh → 4 Hợp đồng script → 5 Khuôn file máy đọc → 6 Code mẫu: việc cần chỉnh → 7 Agent và orchestrator (công cụ của agent khi không có `mcp-`) → 8 Khi nâng phiên bản công cụ → Nguồn |
| `checklist-` | Cách dùng (qa-reviewer đọc sau checklist chung) → mỗi họ một mục `### <tên> (CK-<họ>; <agent>)` → Nguồn |
| `guide-automation-` | Quy ước → Cần cài gì → Cấu trúc → Mẫu thiết kế code → Luồng chạy → CI → Viết test mới → Lỗi hay gặp, checklist theo bước → Câu hỏi liên quan → Ngoài thực tế → Cách làm cho các khuyến nghị → Nguồn |
| `glossary-` | Nhóm thuật ngữ (bảng Thuật ngữ / Nghĩa / Ví dụ trong topic) → Nguồn |
| `template-requirement-` | Cách dùng → Khung → Ví dụ (đồ án thật dự kiến) → Nguồn |
| `example-test-plan-` | Theo `core/template-test-plan-core.md` mục 1–12 → Ghi chú → Phụ lục biên bản khởi động → Nguồn |

### 1.4 Sơ đồ bắt buộc

| File | Sơ đồ | Loại |
|---|---|---|
| `README.md` của topic | Thứ tự đọc, file nào dẫn tới file nào | `flowchart TD` |
| `pipeline-` mục 2.1 | Luồng chính: bước, review, HITL, vòng có giới hạn | `flowchart TD` |
| `pipeline-` mục 2.2 | Vòng chạy, phân loại, sửa, bug | `flowchart TD` |
| `pipeline-` mục 9 | Luồng test lại và hồi quy | `flowchart TD` |
| `guide-automation-` | Các lớp code gọi nhau (Page Object / Screen Object / fixture / client) | `classDiagram` hoặc `flowchart LR` |
| `guide-automation-` | Từ lệnh tới kết quả (script, công cụ, file kết quả) | `sequenceDiagram` |
| Riêng topic | Mục 2 của hướng dẫn này ghi thêm | |

Mọi flowchart đủ 4 `classDef`, tối đa khoảng 20 nút, có câu dẫn và "Đọc sơ đồ" (doc-standard-core mục 11).

### 1.5 Mã định danh

| Topic | Quy tắc | Bài học | Họ checklist riêng topic | Mã sản phẩm thêm (ngoài AC-n, TC-xxx, BUG-xx, Qn, O-xx, TD-xx) |
|---|---|---|---|---|
| `web-api-playwright` | `PW-` | `LPW-` | `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` (chuyển từ qa-reviewer) | (giữ như v0.1) |
| `security-web-api` | `SEC-` | `LSEC-` | `CK-SCOPE`, `CK-SECTC`, `CK-ZAP` | `ALR-xxx` (cảnh báo thô của máy quét), `WSTG-*` / ASVS `V*` chỉ là mã tham chiếu |
| `performance-k6` | `PF-` | `LPF-` | `CK-WLM`, `CK-PFSG`, `CK-PFEX` | `NFR-n` (yêu cầu phi chức năng), `SCN-xx` (kịch bản tải), `RUN-<loại>-<ngày>` |
| `database-sql` | `DB-` | `LDB-` | `CK-DATA`, `CK-DBSG`, `CK-DBEX`, `CK-MIG` | `DS-xx` (bản chụp dữ liệu), `MIG-nnn` |
| `mobile-appium` | `MOB-` | `LMOB-` | `CK-DEV`, `CK-MBSG`, `CK-MBEX`, `CK-MBHL` | `DEV-xx` (thiết bị trong ma trận), `BLD-xx` (bản build nhận) |
| `ai-chatbot-llm` | `AI-` | `LAI-` | `CK-GOLD`, `CK-JUDGE`, `CK-AISG`, `CK-AIEX`, `CK-ATK` | `G-xxx` (câu golden), `S-xxx` (kịch bản hội thoại), `ATK-xxx` (đòn), `R-n` (rủi ro) |

- Họ checklist chung (giữ trong `agents/qa-reviewer.md`, dùng cho mọi topic): `CK-PLAN`, `CK-REQ`, `CK-TD`, `CK-HITL`, `CK-TI`, `CK-DEF`, `CK-RT`, `CK-FINAL`, `CK-CR`, `CK-CI`.
- Họ riêng topic không trùng họ chung và không trùng nhau; chỉ chữ in hoa (regex `CK-[A-Z]+-\d{2}` của K6). Không dùng `CK-RT` cho red team (đã là "test lại").
- Mã quy tắc mỗi topic bắt đầu từ `-01`; không chèn, không dùng lại (quy ước v0.1).
- Mã OWASP, WSTG, ASVS, CWE ghi đúng dạng của chuẩn kèm năm hay phiên bản (`API1:2023`, `LLM01:2026`, `WSTG-ATHZ-02`, ASVS `v5.0.0-<mã>`), không dùng làm mã của kit.

### 1.6 README của topic

Khung như `topics/web-api-playwright/README.md`:

1. Tiêu đề `# Topic <topic>`, 1 câu, nhãn: **Pipeline** (bước, số cổng), **Mã** (dải quy tắc, bài học), **Topic nền** (khi có), **Đích khi copy**, **Đã kiểm chứng** (topic mới: "chưa có đồ án đóng; đồ án thật dự kiến: <SUT>").
2. `## Mục tiêu` (2–3 ý; quy ước link tên trần).
3. `## File` (bảng File / Là gì / Dùng khi nào / Ai đọc / Ai ghi; K16 so với file thật).
4. `## Thứ tự đọc và file nào dẫn tới file nào` (sơ đồ + danh sách 3 nhóm: mở đồ án, mỗi feature, khi cần).
5. `## Liên hệ với thư mục khác` (core, agents, commands, starter, topic nền).
6. `## Nguồn`.

### 1.7 Bảng copy: dòng cần thêm hay đổi

Sửa đồng thời `core/kickoff-checklist-core.md` mục 2 và `AGENTS.md` mục 3 (K17 so từng dòng):

| Từ kit | Tới đồ án | Thay đổi |
|---|---|---|
| `commands/qa-orchestrator-<topic>.md` | `.claude/commands/qa-orchestrator.md` | Mới: đổi tên khi copy, người dùng vẫn gõ `/qa-orchestrator` |
| `agents/<tên>.md` theo **Agent tham gia** | `.claude/agents/<tên>.md`; dòng `tools:` ghép công cụ của topic theo `mcp-<topic>.md` mục 3 (hoặc `tooling-<topic>.md` mục 7) | Đổi: thêm bước ghép lớp công cụ (mục 3.1) |
| `topics/<topic nền>/*.md` trừ `pipeline-`, `setup-env-`, `example-`, `README.md` | `docs/qa-kit/` giữ tên | Mới: chỉ khi pipeline có nhãn **Topic nền** |
| `topics/<topic nền>/starter/` | gốc repo đồ án, copy trước | Mới: chỉ khi có topic nền; rồi `topics/<topic>/starter/` chép đè, file trùng tên phải ghi ở `tooling-<topic>.md` mục 6 |
| `topics/<topic>/checklist-<topic>.md` | `docs/qa-kit/` | Không cần dòng mới (thuộc `topics/<topic>/*.md`), chỉ ghi trong ví dụ |

### 1.8 Việc sửa ở `tools/check-kit.mjs`

| Mã | Hiện tại | Sửa |
|---|---|---|
| K6 | `REF_RE` gắn cứng `C|PW|LC|LPW` (dòng 328) | Đọc tiền tố từ nhãn **Mã topic** của từng `pipeline-<topic>.md`; báo Lỗi khi hai topic khai cùng tiền tố hay tiền tố trùng họ chung |
| K8, `--stats` | 2 dòng "Quy tắc / Bài học topic web-api-playwright" (dòng 359–361) | Một cặp dòng cho mỗi topic, thêm "Agent theo topic", "Họ checklist theo topic", "Sơ đồ theo topic"; `CHANGELOG.md` lấy số từ đây |
| K9 | Tiêu đề CSV `viewpoint_id|tc_id` (dòng 461); bảng MCP chỉ khi có `mcp-` | Khuôn máy đọc lấy từ `tooling-<topic>.md` mục 5 của mọi topic; agent chung không được chứa dòng tiêu đề khuôn (chỉ trỏ tooling); agent chung không có `mcp__` trong `tools:` ở kit; bảng lớp công cụ đọc từ `mcp-<topic>.md` mục 3 hoặc `tooling-<topic>.md` mục 7 |
| K11 | `P_LINES`, `APPROVED` cho 8 file nguồn P (dòng 487–490) | Thêm nguồn B cho agent lấy từ đồ án chatbot; agent mới không có bản nguồn: trần tuyệt đối thân bài 150 dòng, khối đầu 30 dòng |
| K15 | Danh sách bước review có `healer` | Kiểm theo bảng vai của từng topic (bước có agent healer mới bắt `healer`) |
| K16 | README dirs tính từ `topics/*` | Giữ; thêm kiểm `checklist-<topic>.md` có trong bảng File |
| K17 | `copyDest` chép mọi `commands/*.md` giữ tên | `commands/qa-orchestrator-<topic>.md` → `.claude/commands/qa-orchestrator.md` chỉ cho topic đó; topic nền theo mục 1.7; giả lập đích cho từng topic, gồm topic nền |
| K18 | Tên cũ thiếu `-playwright` | Bảng tên cũ theo nguồn: P (`script-gen`, `executor`, `healer`), B (`script-gen`, `executor`, `red-teamer` → tên mới mục 3.6) |
| K21 | Thư mục bỏ qua cố định (`playwright-report`…) | Thư mục bỏ qua khai ở `tooling-<topic>.md` mục 2 (`.venv`, `__pycache__`, `results/tmp`, `k6-results`); kiểm dòng `tools:` của bản copy = gốc + lớp topic |
| K22 (mới) | | File đi theo copy của topic security, performance: mọi URL đích mặc định trong `starter/` và `setup-env-` là `localhost`, `127.0.0.1` hoặc tên dịch vụ Docker; script `check-target` có mặt; Lỗi khi có host công khai làm mặc định |
| K23 (mới) | | Mã chuẩn ngoài ghi kèm năm / phiên bản (`API1:2023`, `LLM01:2026`); cảnh báo `LLM0n` thiếu năm; Lỗi khi tiền tố quy tắc của kit trùng mã chuẩn (`LLM-`) |

- Cụm 8-0 sửa máy kiểm trước; mỗi cụm topic chạy `node tools/check-kit.mjs` và `--project=<bản copy nháp>` ở lần chạy thử.
- Chạy `--project` trên bản copy của `web-api-playwright` sau 8-0 để chứng minh topic cũ không hỏng (hồi quy của chính kit).

### 1.9 Phần của web-api-playwright nên dùng lại và không được chép mù

| Dùng lại (khung, ý) | Không chép mù (riêng Playwright, riêng đồ án mẫu) |
|---|---|
| Thẻ bước cùng khung; bảng vai là danh sách copy; 3 HITL + cổng commit / push; luật trước lần chạy chính thức (lục giác); làm lại tối đa 1 lần; luật lượt 2 | Số bước `[0]` → `[9]` và tên bước: mỗi topic tự đánh số theo việc thật (security có cổng phạm vi, LLM có khoá bộ đo) |
| Nhãn phân loại `script-issue`, `real-bug`, `env-issue`, `spec-gap`, `needs-manual-fix` và luật "không chắc thì real-bug" | Nhãn `flaky` và PW-21 (chạy lại 2 lần, N ≥ 10): topic LLM không có nhãn chập chờn (1/N là bug, nguồn B); performance đo theo phân bố, không có pass / fail từng lần |
| Định nghĩa xong 2 nhóm (quy trình / sẵn sàng phát hành); Not run không suy ra đạt (C-08) | Dòng "evidence ảnh khoanh đỏ + video", `test.fail()`, `gateThenFail`, `--repeat-each`, `tests/data/bugs.ts` |
| Chỉ executor chạy lần chính thức, có cờ `--official`, kết quả kèm `commit` và `code_hash` (C-05) | `npm run test:run`, `playwright.config.ts`, ba project, `seed.spec.ts` |
| RTM sinh bằng script, số liệu do script (C-14); máy kiểm tài liệu `check-docs` | Cột RTM `screen`, khuôn `test-cases.csv` 16 cột: topic khác giữ cột lõi, thêm cột của mình ở tooling mục 5 |
| Ngân sách request và luật hệ thống dùng chung (PW-23 → PW-26) làm mẫu cho "ngân sách tải", "ngân sách gọi giám khảo" | Con số 30 lần, `RB_*`, `@bad-login`, SauceDemo, Restful Booker |
| Healer tối đa 2 vòng, không sửa expected, không skip | Agent healer riêng cho mọi topic: k6, SQL, LLM sửa script qua script-gen tối đa 2 vòng (nguồn B), không cần healer |
| Mục 14 "So với công cụ có sẵn" | Bảng so với agent Playwright; topic mới so với: ZAP Automation Framework, k6 Cloud insights, promptfoo redteam, Appium Inspector |
| Phiếu setup-env có cột Ví dụ, Dùng ở đâu; bí mật chỉ tên biến | Ô "Trang seed", "test id attribute" |
| `starter/scripts/` (`run-tests`, `run-summary`, `build-rtm`, `check-docs`, `lib/csv`) | Viết lại cho runner của topic; giữ hợp đồng: đầu vào, đầu ra JSON, exit code, ghi `commit` / `code_hash` |

## 2. Từng topic

Mỗi topic một mục cùng khung: (a) phạm vi, (b) công cụ, (c) chuẩn, (d) đồ án thật, (e) file và dàn ý, (f) pipeline khác web-api ở đâu, (g) sơ đồ, (h) code mẫu, (i) HITL và người quyết, (j) rủi ro.

### 2.1 `security-web-api`

**(a) Phạm vi và loại test**

- Kiểm thử bảo mật động (DAST) và kiểm thử bảo mật có kịch bản trên web và REST API **chạy riêng tại máy**.
- Loại test:
  - xác thực, quản lý phiên, khôi phục mật khẩu;
  - phân quyền: theo đối tượng (BOLA, `API1:2023`), theo thuộc tính (`API3:2023`), theo chức năng (`API5:2023`), leo quyền dọc và ngang;
  - kiểm tra đầu vào: injection (SQL, NoSQL, lệnh), XSS phản chiếu / lưu / DOM, tải file;
  - cấu hình: header bảo mật, CORS, cookie, lộ thông tin lỗi, endpoint cũ (`API9:2023`);
  - logic nghiệp vụ và luồng nhạy cảm (`API6:2023`), gửi đồng thời (PW-38 làm nền);
  - tiêu thụ tài nguyên có giới hạn (`API4:2023`) chỉ ở mức kiểm có rate limit, không làm DoS.
- Ngoài phạm vi: DoS, tấn công hạ tầng, mạng, social engineering, hệ thống bên thứ ba, SAST / SCA sâu (repo test chỉ chạy Gitleaks, `npm audit` như vệ sinh).

**(b) Công cụ và stack**

- ZAP (Docker, ảnh `ghcr.io/zaproxy/zaproxy:stable` ghim digest; bản v2.17.1 lúc kiểm): quét thụ động (`zap-baseline.py`), quét API theo OpenAPI (`zap-api-scan.py`), quét chủ động có giới hạn qua Automation Framework (file YAML).
- Kịch bản bảo mật bằng Playwright + TypeScript, dùng code mẫu của topic nền `web-api-playwright` (lớp API client, fixture, evidence, RTM).
- Gitleaks cho repo test (chế độ che bí mật).
- Burp Suite Community: tùy chọn cho test tay, không vào lần chạy chính thức.

**(c) Chuẩn trích**

- OWASP Web Security Testing Guide **v4.2** (bản ổn định; v5.0 đang viết): mã test `WSTG-<nhóm>-nn` làm viewpoint.
- OWASP ASVS **5.0.0** (30/05/2025): yêu cầu bảo mật làm oracle khi requirement không nói (mức L1, L2).
- OWASP API Security Top 10 **2023** (vẫn là bản mới nhất).
- ISTQB: CT-SEC v1.0 (2016) **đang ngừng** (thi tiếng Anh tới 10/11/2027), thay bằng CT-STA (Security Test Analyst) v1.0 và CT-STE (Security Test Engineer) v1.0.1; trích CT-STA / CT-STE, chỉ mục đã đọc PDF; CTAL-TTA v4.0 phần Security Testing làm nền.
- CWE (MITRE) cho phân loại điểm yếu; CVSS v4.0 (FIRST) tùy chọn, chỉ làm thông tin, severity vẫn theo C-16 (chưa kiểm trang FIRST).
- OWASP Top 10 web: phiên bản mới nhất người viết phải kiểm (chưa kiểm).

**(d) Đồ án thật và hệ thống được test**

- OWASP Juice Shop (giấy phép MIT, bản v20.5.0 lúc kiểm), chạy `docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop` (ghim digest); README của dự án ghi mục đích "security trainings, awareness demos, CTFs and as a guinea pig for security tools".
- Phương án phụ cho API: OWASP crAPI (chưa kiểm giấy phép, ảnh Docker).
- Requirement: Juice Shop không có đặc tả; requirement của mỗi feature viết từ hành vi công bố của ứng dụng + yêu cầu ASVS chọn ở kế hoạch test (oracle C-09: yêu cầu đã duyệt, không phải hành vi hiện tại).
- Feature: nhóm chức năng (`juice-shop-login-security`, `juice-shop-basket-authz-api`, `juice-shop-feedback-input`).

**(e) File và dàn ý**

- `README.md`: khung mục 1.6; nhãn **Topic nền**: `web-api-playwright`.
- `pipeline-security-web-api.md`:
  - Quy ước;
  - 1 Tóm tắt; vai trò (QA bảo mật, ISTQB CT-STA / CT-STE, OWASP);
  - 2 Sơ đồ (2.1 luồng chính có cổng phạm vi; 2.2 vòng cảnh báo máy quét → xác minh → bug);
  - 3 Agent tham gia và bảng vai;
  - 4 Các bước: 0 dựng dự án và SUT cục bộ; 0b cổng phạm vi (HITL #0); 1 test-design (mô hình đe dọa, viewpoint WSTG / ASVS / OWASP API); 2 test-impl (TC có cột chuẩn, kiểm đối chứng); 3 script-gen-playwright (kịch bản) và kế hoạch quét; 4 executor-playwright (kịch bản) rồi 4z executor-zap (quét, xác minh cảnh báo); 5 healer-playwright; 6 bug-reporter; 7 RTM + bảng phủ chuẩn; 8 review cuối; 9 hoàn tất;
  - 5 HITL (5.1 bảng cổng; 5.2 luật trước lần chạy chính thức và trước lần quét chủ động; 5.3 bug bị bác; 5.4 chấp nhận rủi ro);
  - 6 Phân loại (thêm `false-positive`, `needs-manual-verify`, `out-of-scope`);
  - 7 Feature, đánh số (ALR, BUG);
  - 8 Nơi lưu, chạy tiếp; 9 Test lại (lần quét lại cùng cấu hình);
  - 10 Hoàn tất; 11 Định nghĩa xong (thêm: mọi cảnh báo Medium trở lên có kết luận; không còn quét ngoài danh sách đích);
  - 12 CI (chỉ quét thụ động trên CI với SUT trong runner); 13 Tối ưu; 14 So với ZAP Automation Framework, Burp;
  - Nguồn.
- `rules-security-web-api.md`:
  - 1 Cách đọc;
  - 2 Cho phép và phạm vi: chỉ đích trong danh sách cho phép; cổng phạm vi trước lần chạy đầu; dừng ngay khi chạm hệ thống ngoài danh sách; không dùng dữ liệu thật;
  - 3 Thiết kế và oracle: mỗi test âm có đối chứng dương; oracle 3 lớp (phản hồi, trạng thái đọc lại bằng chủ dữ liệu, so bản đúng); 2 user cùng vai + 1 user khác vai; không tin giao diện ẩn;
  - 4 Máy quét: cảnh báo là ứng viên, không phải bug; xác minh bằng request tái hiện; danh sách bỏ qua có lý do và người duyệt; quét chủ động chỉ sau cổng; ngân sách request;
  - 5 Bằng chứng và bí mật: che token, cookie (PW-26, C-42); không đưa payload khai thác ra kênh công khai; repo riêng tư khi hệ thống công ty (C-41);
  - 6 Không tắt test bảo mật đang đỏ để CI xanh;
  - 7 Khuyến nghị từ nguồn ngoài (A, O);
  - Đã bỏ; Nguồn.
- `lessons-learned-security-web-api.md`: chưa có sự cố riêng; mang LPW-11 (thử định danh trên dữ liệu người khác ở hệ thống dùng chung) và LPW-14 (ước lượng số request thấp) làm bài học liên quan, ghi Nguồn P.
- `setup-env-security-web-api.md`:
  - Cách điền;
  - 1 Hệ thống test (URL cục bộ, ảnh Docker và digest, OpenAPI nếu có);
  - 2 **Cho phép và phạm vi** (người cho phép, văn bản cho phép, đích, ngoại trừ, khung giờ, giới hạn tốc độ, đường báo khi sự cố, ngày hết hạn);
  - 3 Phạm vi test (chuẩn và mức ASVS, nhóm WSTG trong / ngoài);
  - 4 Tài khoản test (ít nhất 2 cùng vai, 1 khác vai, 1 admin nếu có);
  - 5 Ngân sách request, thời gian quét;
  - 6 Người và quyết định; 7 Repo, git; 8 Sau khi điền.
- `template-rules-of-engagement-security-web-api.md`: khung phiếu cho phép (mục tiêu, đích, ngoại trừ, kỹ thuật cấm, thời gian, liên hệ, chữ ký / ngày, hết hạn).
- `tooling-security-web-api.md`:
  - 1 Công nghệ (ZAP, Gitleaks, Playwright của topic nền, ghim bản);
  - 2 Cây thư mục (thêm `security/zap/`, `security/allowlist.json`);
  - 3 Lệnh; 4 Hợp đồng script (`check-target`, `run-zap`, `zap-to-findings`);
  - 5 Khuôn: cột thêm của `test-cases.csv` (`wstg_id`, `asvs_id`, `owasp`, `cwe`), khuôn `findings.json`, `zap-rules.tsv`;
  - 6 Việc cần chỉnh; 7 Công cụ của agent; 8 Khi nâng ZAP.
- `checklist-security-web-api.md`: `CK-SCOPE` (phiếu cho phép, danh sách đích, hết hạn), `CK-SECTC` (đối chứng dương, 2 user, oracle trạng thái, mã chuẩn), `CK-ZAP` (kế hoạch quét, giới hạn, xác minh từng cảnh báo, danh sách bỏ qua có lý do).
- `glossary-security-web-api.md`: DAST, SAST, BOLA, BFLA, BOPLA, IDOR, CSRF, XSS, SSRF, rules of engagement, false positive / negative, đối chứng dương, CWE, CVSS.
- `guide-automation-security-web-api.md`: dựng ZAP trong Docker cùng mạng với SUT; viết kịch bản BOLA bằng API client; quét có xác thực (context, user); đọc báo cáo ZAP; Burp cho test tay; câu hỏi liên quan.
- `template-requirement-security-web-api.md`: khung requirement có mục "Yêu cầu bảo mật áp dụng" (ASVS id), "Vai và quyền", "Dữ liệu nhạy cảm".
- `example-test-plan-security-web-api.md`: kế hoạch dự kiến cho Juice Shop (rủi ro theo OWASP, ma trận vai × tài nguyên, tiêu chí dừng khi chạm ngoài phạm vi).

**(f) Pipeline khác web-api ở đâu**

1. **Bước 0b, cổng phạm vi (HITL #0)**: chủ hệ thống (hoặc chủ kit với Juice Shop tại máy) ký phiếu cho phép; orchestrator không chạy bước 1 khi phiếu chưa có chữ ký và ngày hết hạn.
2. **Máy kiểm đích**: mọi script, cấu hình ZAP đọc đích từ một biến; `check-target` so với `security/allowlist.json` trước mỗi lần chạy; lệch thì dừng, không hỏi (lục giác).
3. **Bước 1**: thêm mô hình đe dọa ngắn (tài sản, vai, điểm vào; STRIDE tùy chọn); viewpoint gắn WSTG / ASVS / OWASP API.
4. **Bước 2**: TC âm luôn kèm TC đối chứng dương; dữ liệu của mình (PW-23).
5. **Bước 3**: script-gen-playwright viết kịch bản; executor-zap soạn kế hoạch quét (YAML) từ TC loại `scan`; qa-reviewer soát cả hai (`CK-SECTC`, `CK-ZAP`) rồi mới tới luật trước lần chạy chính thức.
6. **Bước 4**: kịch bản chạy trước (executor-playwright), quét sau (executor-zap); quét chủ động chỉ sau khi quét thụ động sạch lỗi môi trường.
7. **Phân loại cảnh báo**: `ALR-xxx` → xác minh bằng request tái hiện → `real-bug` / `false-positive` / `needs-manual-verify`; không có cảnh báo nào thành bug mà chưa xác minh.
8. **HITL #3**: thêm lựa chọn "chấp nhận rủi ro" (người quyết, lý do, hạn).
9. **Bug report**: thêm CWE, mã chuẩn, vector CVSS (tùy chọn), điều kiện khai thác; bằng chứng che bí mật.
10. **Đo độ phủ** (Khuyến nghị): sau bước 7 đối chiếu bảng điểm thử thách của Juice Shop để biết bộ test bắt được bao nhiêu lỗ có sẵn trong phạm vi; test-design không đọc lời giải thử thách trước HITL #2 (giữ độc lập của thiết kế).

**(g) Sơ đồ bắt buộc thêm**

- Luồng chính có HITL #0 và lục giác "đích trong danh sách cho phép" (`flowchart TD`).
- Vòng đời một cảnh báo máy quét: `stateDiagram-v2` (Mới → Đang xác minh → Bug / Báo nhầm / Cần test tay / Chấp nhận rủi ro).
- Kiểm đích trước mỗi lần chạy: `sequenceDiagram` (orchestrator → check-target → executor → SUT).

**(h) Code mẫu (chỉ danh sách file)**

- `starter/security/allowlist.json`
- `starter/security/zap/baseline.yaml`, `starter/security/zap/api-scan.yaml`, `starter/security/zap/rules.tsv`
- `starter/scripts/check-target.mjs`, `starter/scripts/run-zap.mjs`, `starter/scripts/zap-to-findings.mjs`
- `starter/tests/specs/security/authz-bola.spec.ts` (mẫu 2 user cùng vai), `starter/tests/specs/security/race-once.spec.ts` (mẫu gửi đồng thời)
- `starter/tests/utils/redact.ts`
- `starter/.gitleaks.toml`
- `starter/docker-compose.yml` (SUT + ZAP cùng mạng, cổng chỉ `127.0.0.1`)
- `starter/README.md`

**(i) HITL và người quyết**

| Cổng | Người quyết | Quyết gì |
|---|---|---|
| HITL #0 cổng phạm vi | Chủ hệ thống (Juice Shop tại máy: chủ kit) | Ký phiếu cho phép, danh sách đích, hạn |
| HITL #1 | Người duyệt requirement | Câu hỏi về yêu cầu, mức ASVS áp dụng |
| HITL #2 | QA lead | TC, kế hoạch quét chủ động |
| HITL #3 | QA lead (severity); chủ hệ thống (chấp nhận rủi ro) | Bug, báo nhầm, chấp nhận rủi ro |
| Commit / push | Chủ repo | Thêm: không push payload khai thác hay bằng chứng chưa che |

**(j) Rủi ro**

- Quét nhầm hệ thống ngoài (gõ sai URL, DNS): máy kiểm đích, cổng chỉ `127.0.0.1`, K22.
- Báo nhầm hàng loạt từ máy quét: xác minh từng cảnh báo, danh sách bỏ qua có người duyệt.
- AI "giải đề" Juice Shop theo lời giải trên mạng thay vì thiết kế test: luật độc lập ở (f) ý 10.
- Quét chủ động làm hỏng dữ liệu SUT: chạy trên container mới, bản chụp trước khi quét.
- Lộ token trong bằng chứng, log: che bí mật, Gitleaks.
- Nguồn A không nhắc WSTG, ASVS: toàn bộ phần chuẩn lấy từ nguồn O.

### 2.2 `performance-k6`

**(a) Phạm vi và loại test**

- Hiệu năng phía máy chủ của API và trang web qua HTTP: smoke hiệu năng, tải (load), căng (stress), đột biến (spike), bền (soak), tìm điểm gãy (tùy chọn).
- Đo: thời gian phản hồi theo phân vị (p50, p95, p99), thông lượng, tỷ lệ lỗi, `dropped_iterations`; số đo phía máy chủ khi SUT cung cấp.
- Ngoài phạm vi: hiệu năng trình duyệt (module browser của k6 chỉ Khuyến nghị), tải trên production hay hệ thống dùng chung, tối ưu mã của SUT.

**(b) Công cụ và stack**

- k6 **v2.x** (bản v2.4.0 lúc kiểm; giấy phép AGPL-3.0; ghim bản ở tooling); chạy bằng binary hoặc ảnh Docker `grafana/k6` ghim digest (chưa kiểm tên ảnh).
- Script JavaScript của k6; `handleSummary` ghi JSON và Markdown ra file (không chỉ stdout).
- Node script phân tích kết quả (phân vị, so baseline, bảng SLO), theo hợp đồng của `starter/scripts/` web.
- Tùy chọn: InfluxDB / Prometheus + Grafana chạy cục bộ; không bắt buộc ở v0.2.

**(c) Chuẩn trích**

- ISTQB CT-PT **v1.0** (2018): khái niệm, loại test, mô hình tải, chỉ số; chỉ mục đã đọc PDF.
- Tài liệu k6: thresholds, scenarios và executors, metrics, options (grafana.com/docs/k6/latest).
- ISO/IEC 25010 đặc tính hiệu năng (chỉ nhắc tên như `core/glossary-core.md`).
- Định luật Little dùng cho tính số VU (công thức, không chép số của nguồn A).
- Khái niệm SLI / SLO / ngân sách lỗi: Google SRE Book (chưa kiểm, Khuyến nghị).

**(d) Đồ án thật và hệ thống được test**

- Đề xuất: QuickPizza của Grafana chạy cục bộ bằng Docker (ứng dụng mẫu cho k6; giấy phép, tên ảnh: chưa kiểm).
- Phương án phụ: Juice Shop cục bộ (cùng SUT với 8a, giảm công dựng) hoặc Restful Booker bản Docker mà đồ án P đã dùng cho CI.
- Không chạy tải lên máy chủ công khai dùng chung (kế hoạch test của P mục 4: "không test tải").

**(e) File và dàn ý**

- `pipeline-performance-k6.md`: như khuôn; các bước: 0 dựng + đo môi trường (máy tạo tải, SUT); 1 test-design (phân tích NFR, mô hình tải); 2 test-impl (kịch bản tải, ngưỡng, dữ liệu); 3 script-gen-k6 (+ smoke 1 VU); cổng môi trường; 4 executor-k6 (baseline × 3, lần đo theo kịch bản, phân tích); 5 sửa script (script-gen-k6, tối đa 2 vòng); 6 bug-reporter; 7 bảng SLO + RTM; 8; 9; phân loại riêng (mục f).
- `rules-performance-k6.md`:
  - 1 Cách đọc;
  - 2 Mô hình tải và ngưỡng: ngưỡng do người duyệt chốt, không chép ngưỡng nguồn khác; ngưỡng gắn từng endpoint bằng tag; nới ngưỡng phải có lý do nghiệp vụ được duyệt;
  - 3 Đo: đo ≥ 3 lần, đo đúng bước (C-07); khởi động trước khi đo; mô hình mở cho thông lượng mục tiêu, theo dõi `dropped_iterations`; kiểm nội dung phản hồi, không chỉ mã 200;
  - 4 Môi trường: chỉ môi trường riêng; kiểm máy tạo tải không bão hòa trước khi đổ lỗi cho SUT; ghi cấu hình máy; điều kiện dừng khẩn (abortOnFail, tỷ lệ lỗi);
  - 5 Dữ liệu: dữ liệu phân bố như thật, không một user lặp lại; dọn dữ liệu sau lần chạy có `run_id`;
  - 6 CI: ngưỡng lỏng trên runner dùng chung, ngưỡng chặt và so baseline ở lần chạy hằng đêm cục bộ;
  - 7 Khuyến nghị; Đã bỏ; Nguồn.
- `lessons-learned-performance-k6.md`: chưa có sự cố riêng; mang L R4 (đo ≥ 3 lần, đúng bước) qua C-07.
- `setup-env-performance-k6.md`: hệ thống (URL cục bộ, phiên bản, cấu hình CPU / RAM của container); **cho phép và môi trường** (ai cho phép, môi trường riêng, tắt cảnh báo giám sát nếu có, bản chụp dữ liệu); máy tạo tải (CPU, RAM, mạng); số liệu nghiệp vụ để dựng mô hình tải (lượt mỗi ngày, giờ cao điểm, tỷ lệ hành trình); SLO đã có hay cần chốt; tài khoản; ngân sách thời gian chạy (soak); người quyết; repo.
- `template-workload-model-performance-k6.md`: khung mô hình tải (nguồn số liệu, hành trình và tỷ lệ, tốc độ đến, think time, phân bố dữ liệu, công thức VU, bảng kịch bản `SCN-xx`).
- `tooling-performance-k6.md`: công nghệ (k6, Node, ghim bản); cây `k6/` (`scenarios/`, `lib/`, `data/`), `perf-results/`; lệnh (`k6 run`, cờ `--out json`, script phân tích); hợp đồng script (`run-k6 --official`, `analyze-results`, `compare-baseline`); khuôn: `scenarios.csv`, `nfr.csv`, `summary.json`; việc cần chỉnh; công cụ của agent; khi nâng k6 (v1 → v2 bỏ API cũ).
- `checklist-performance-k6.md`: `CK-WLM` (mô hình tải có nguồn số, công thức đúng, ngưỡng có người chốt), `CK-PFSG` (script: dữ liệu `SharedArray`, đăng nhập ở `setup()`, tag endpoint, check nội dung, threshold khớp bảng), `CK-PFEX` (baseline 3 lần, máy tạo tải không bão hòa, phân vị từ dữ liệu thô, so baseline, kết luận theo ngưỡng).
- `glossary-performance-k6.md`: VU, iteration, executor, arrival rate, mô hình mở / đóng, coordinated omission, phân vị, threshold, SLI / SLO / SLA, ngân sách lỗi, baseline, think time, soak.
- `guide-automation-performance-k6.md`: viết kịch bản theo hành trình; scenarios song song; threshold theo tag; đọc kết quả; so baseline; điều tra nghẽn (phía khách vs phía máy chủ); CI.
- `template-requirement-performance-k6.md`: khung NFR (`NFR-n`: endpoint / hành trình, tải, ngưỡng, nguồn của ngưỡng).
- `example-test-plan-performance-k6.md`: kế hoạch dự kiến cho SUT đã chọn.

**(f) Pipeline khác web-api ở đâu**

1. **Mô hình tải là đầu ra của bước 1** và đi vào HITL #1 cùng câu hỏi; AI đề xuất, người duyệt chốt số nghiệp vụ và ngưỡng.
2. **Bước 2**: "test case" là kịch bản tải `SCN-xx` (executor, tốc độ, thời lượng, dữ liệu, ngưỡng); HITL #2 duyệt kịch bản và ngưỡng cùng lúc.
3. **Cổng môi trường** (lục giác + HITL khi đổi môi trường): môi trường riêng, máy tạo tải đủ, phiên bản SUT ghi lại, đích trong danh sách cho phép (dùng chung `check-target` với topic security).
4. **Baseline trước**: lần chính thức đầu là 3 lần baseline cùng cấu hình; kết luận dựa trên trung vị và độ lệch, không trên một lần.
5. **Phân loại**: `threshold-breach` (ứng viên bug hiệu năng → HITL #3), `generator-saturated` (lỗi môi trường phía máy tạo tải), `env-issue`, `script-issue` (về script-gen-k6, tối đa 2 vòng), `data-issue`; không có nhãn `flaky`, dao động báo bằng số.
6. **Bug report hiệu năng**: chỉ số, phân vị, tải lúc xảy ra, so baseline, `run_id`, cấu hình môi trường; tái hiện ≥ 2 lần.
7. **Bước 7**: bảng SLO (NFR → kịch bản → lần chạy → kết quả) thay RTM theo AC; vẫn sinh bằng script.

**(g) Sơ đồ bắt buộc thêm**

- Từ số liệu nghiệp vụ tới VU (`flowchart LR`: lượt / ngày → giờ cao điểm → tốc độ đến → VU).
- Một lần đo: `sequenceDiagram` (executor-k6 → k6 → SUT; k6 → summary.json → analyze → bảng SLO).
- Các loại test theo hình tải (bảng chữ, không vẽ đồ thị).

**(h) Code mẫu**

- `starter/k6/scenarios/smoke.js`, `load.js`, `stress.js`, `spike.js`, `soak.js`
- `starter/k6/lib/config.js` (đích từ biến, tag, threshold), `starter/k6/lib/data.js` (`SharedArray`), `starter/k6/lib/summary.js` (`handleSummary` ra file)
- `starter/k6/data/users.example.json`
- `starter/scripts/run-k6.mjs` (cờ `--official`, ghi `commit`, `code_hash`), `analyze-results.mjs`, `compare-baseline.mjs`, `check-target.mjs` (dùng chung khuôn với security)
- `starter/docker-compose.yml` (SUT + giới hạn CPU / RAM)
- `starter/README.md`

**(i) HITL và người quyết**

| Cổng | Người quyết | Quyết gì |
|---|---|---|
| HITL #0 cho phép và môi trường | Chủ hệ thống | Được chạy tải, khung giờ, điều kiện dừng |
| HITL #1 | PO / người duyệt requirement | Số nghiệp vụ, SLO, ngưỡng |
| HITL #2 | QA lead | Kịch bản tải, ngưỡng trong script |
| HITL #3 | QA lead; PO với ngưỡng | Bug hiệu năng; nới ngưỡng chỉ khi PO đồng ý |
| Commit / push | Chủ repo | |

**(j) Rủi ro**

- Số đo của máy cá nhân không đại diện: ghi rõ giới hạn trong báo cáo; so tương đối với baseline cùng máy.
- Máy tạo tải và SUT cùng máy tranh CPU: giới hạn tài nguyên container, theo dõi CPU của k6.
- AI tự đặt ngưỡng cho test xanh: ngưỡng chỉ người chốt; đổi ngưỡng là thay đổi oracle (luật nguồn B).
- Số học sai trong mô hình tải (nguồn A có lỗi): công thức tính bằng script, qa-reviewer tính lại (`CK-WLM`).
- k6 v2 đổi API: không chép script nguồn A cũ; chạy thử `k6 run` với bản đã ghim.

### 2.3 `database-sql`

**(a) Phạm vi và loại test**

- Kiểm thử cơ sở dữ liệu quan hệ và dữ liệu:
  - schema và ràng buộc: khóa chính, khóa ngoại, NOT NULL, CHECK, UNIQUE, kiểu và độ chính xác số tiền, múi giờ, collation;
  - logic trong CSDL: function, procedure, trigger, view;
  - truy vấn nghiệp vụ, báo cáo: đúng kết quả, không nhân dòng khi join, NULL / rỗng / 0;
  - giao dịch và đồng thời: rollback, mức cô lập, mất cập nhật, khóa;
  - migration: lên, xuống, lên lại; mở rộng rồi thu hẹp (expand / contract); dữ liệu cũ còn nguyên;
  - chất lượng dữ liệu, đối soát;
  - quyền: GRANT, vai tối thiểu.
- Ngoài phạm vi: tối ưu sâu, sao lưu / khôi phục thảm họa (chỉ checklist), CSDL NoSQL.

**(b) Công cụ và stack (đề xuất; câu hỏi Q7)**

- PostgreSQL bản ổn định trong Docker, ghim digest (chưa chọn bản; người viết kiểm bản được hỗ trợ trên postgresql.org).
- Python 3.12 + pytest + psycopg 3; fixture mở giao dịch và rollback sau mỗi test; test cần commit (đồng thời, migration) chạy trên CSDL dùng một lần tạo từ CSDL mẫu (template database).
- File SQL đánh số cho migration (`migrations/NNN_<tên>.up.sql`, `.down.sql`), runner nhỏ trong starter; pgTAP: Khuyến nghị (chưa kiểm).
- Lý do chọn Python: đồ án B đã chạy pytest thật trên Windows của chủ kit; pytest có fixture hợp với rollback.

**(c) Chuẩn trích**

- ISTQB **không có** giáo trình riêng về CSDL hay dữ liệu (đã kiểm danh sách 47 chứng chỉ trên istqb.org); dùng CTFL v4.0.1 cho kỹ thuật thiết kế (EP, BVA, bảng quyết định, chuyển trạng thái).
- Tài liệu PostgreSQL: ràng buộc, mức cô lập giao dịch, `EXPLAIN` (chưa kiểm mục).
- ISO/IEC 25012 (mô hình chất lượng dữ liệu): chỉ nhắc tên, chưa đọc chuẩn.

**(d) Đồ án thật và hệ thống được test**

- **Pagila** (bản PostgreSQL của Sakila): có function (`film_in_stock`, `rewards_report`), trigger cập nhật `last_update`, view, bảng phân vùng; đây là "hệ thống được test" có logic thật (giấy phép của Pagila: chưa kiểm; schema và dữ liệu Sakila gốc theo New BSD, tài liệu Sakila không mở).
- **Chinook** (giấy phép MIT): dữ liệu cho truy vấn báo cáo, chất lượng dữ liệu, bài tập migration.
- Requirement: ticket mô phỏng (vd "báo cáo doanh thu theo thể loại", "thêm cột nguồn đơn hàng bằng migration không khóa bảng"), AC dạng `- **AC-n**:`.

**(e) File và dàn ý**

- `pipeline-database-sql.md`: bước 0 dựng CSDL từ bản chụp có checksum, đếm dòng mỗi bảng làm baseline; 1 test-design (đọc schema, ERD, requirement truy vấn); 2 test-impl (TC + kế hoạch dữ liệu 3 lớp: schema / tham chiếu / dữ liệu riêng của test); 3 script-gen-sql; luật trước lần chạy chính thức; 4 executor-sql (CSDL mới từ bản chụp, kiểm baseline sau lần chạy); 5 sửa script (script-gen-sql, tối đa 2 vòng); 6 bug-reporter (script SQL tái hiện tối thiểu); 7 RTM; 8; 9.
- `rules-database-sql.md`:
  - 1 Cách đọc;
  - 2 Dữ liệu test và dọn dẹp: mỗi test trong giao dịch rollback; test cần commit dùng CSDL dùng một lần; dọn chỉ dữ liệu gắn `run_id`, con trước cha; chụp baseline trước khi chạy;
  - 3 Oracle: kỳ vọng tính độc lập (tính tay hay truy vấn thứ hai do test-impl viết), không dùng chính câu SQL đang test; truy vấn đối soát trả về dòng sai, phải được chứng minh fail bằng dữ liệu hỏng có chủ đích (C-02);
  - 4 Giao dịch: sau giao dịch lỗi kiểm mọi bảng liên quan không đổi, không chỉ kiểm có ngoại lệ; đồng thời thử bằng 2 kết nối thật;
  - 5 Migration: lên / xuống / lên lại; dữ liệu cũ còn nguyên; code cũ vẫn ghi được trong giai đoạn mở rộng;
  - 6 Quyền và an toàn: kết nối test không dùng superuser; không dùng dữ liệu thật hay bản sao production chưa che; lệnh chỉ đọc khi khám phá;
  - 7 Khuyến nghị; Đã bỏ; Nguồn.
- `lessons-learned-database-sql.md`: chưa có sự cố; bẫy hay gặp (join nhân dòng, NULL / rỗng / 0, khóa ngoại SQLite tắt mặc định) để ở guide, không thành bài học khi chưa xảy ra thật.
- `setup-env-database-sql.md`: hệ CSDL và bản; bản chụp dữ liệu và checksum; chuỗi kết nối (tên biến); vai và quyền của tài khoản test; dữ liệu thật hay giả; ngân sách thời gian; người quyết (chủ dữ liệu duyệt test phá hủy); repo.
- `tooling-database-sql.md`: công nghệ; cây `db/` (`snapshots/`, `migrations/`), `tests/` (`conftest.py`, `test_*.py`, `sql/`); lệnh (`docker compose up`, `pytest`, `python scripts/run_tests.py --official`); hợp đồng script (dựng CSDL, chạy, tóm tắt, RTM); khuôn `test-cases.csv` (cột thêm `object` = bảng / function / migration, `data_layer`); việc cần chỉnh; công cụ của agent; khi nâng PostgreSQL.
- `checklist-database-sql.md`: `CK-DATA` (kế hoạch dữ liệu, rollback, baseline), `CK-DBSG` (test trong giao dịch, oracle độc lập, đối chứng dữ liệu hỏng), `CK-DBEX` (CSDL mới, baseline sau chạy khớp, số test), `CK-MIG` (lên / xuống / lên, dữ liệu cũ, khóa bảng).
- `glossary-database-sql.md`: ràng buộc, toàn vẹn tham chiếu, mức cô lập, dirty / non-repeatable / phantom read, deadlock, migration, expand / contract, idempotent, đối soát, bản chụp, template database.
- `guide-automation-database-sql.md`: fixture giao dịch; CSDL dùng một lần; viết truy vấn đối soát; thử đồng thời 2 kết nối; migration test; đọc `EXPLAIN`.
- `template-requirement-database-sql.md`: khung có mục "Đối tượng CSDL" (bảng, function, migration), "Quy tắc dữ liệu", "Khối lượng dữ liệu".
- `example-test-plan-database-sql.md`: kế hoạch dự kiến cho Pagila + Chinook.

**(f) Pipeline khác web-api ở đâu**

1. **Bước 0 có bản chụp dữ liệu** (`DS-xx`, checksum) và baseline số dòng; mọi lần chạy chính thức bắt đầu từ bản chụp.
2. **Kế hoạch dữ liệu** là đầu ra bắt buộc của bước 2 (mỗi TC ghi lớp dữ liệu và cách dọn).
3. **Không có trình duyệt, không có MCP**: test-design khám phá bằng truy vấn chỉ đọc qua Bash, kết quả ra thư mục nháp.
4. **Sau lần chạy kiểm "không để lại dấu"**: baseline sau = baseline trước; lệch là `script-issue` (dọn sai) hoặc bug (trigger ghi thừa).
5. **Phân loại** thêm `data-issue` (dữ liệu test sai); không có `flaky` mặc định, trừ test đồng thời (chạy lặp có số lần ghi rõ).
6. **Bug report** kèm script SQL tối thiểu tái hiện trên bản chụp.

**(g) Sơ đồ bắt buộc thêm**

- Vòng đời dữ liệu của một test (`sequenceDiagram`: fixture → BEGIN → chuẩn bị → thao tác → kiểm → ROLLBACK).
- Ba lớp dữ liệu và ai được ghi (`flowchart LR`).
- Migration lên / xuống / lên (`stateDiagram-v2`).

**(h) Code mẫu**

- `starter/docker-compose.yml` (PostgreSQL, cổng `127.0.0.1`)
- `starter/db/load_snapshot.py`, `starter/db/snapshots/README.md` (tải Pagila, Chinook, kiểm checksum)
- `starter/db/migrations/001_example.up.sql`, `001_example.down.sql`, `starter/scripts/migrate.py`
- `starter/tests/conftest.py` (fixture giao dịch, CSDL dùng một lần), `starter/tests/test_constraints_example.py`, `starter/tests/test_reconciliation_example.py`, `starter/tests/test_concurrency_example.py`, `starter/tests/test_migration_example.py`
- `starter/scripts/run_tests.py` (`--official`, `commit`, `code_hash`), `starter/scripts/build_rtm.py`, `starter/scripts/check_docs.py`
- `starter/pyproject.toml`, `starter/.gitignore`, `starter/README.md`

**(i) HITL và người quyết**

| Cổng | Người quyết | Quyết gì |
|---|---|---|
| HITL #1 | Người duyệt requirement / chủ dữ liệu | Quy tắc dữ liệu, kỳ vọng của truy vấn |
| HITL #2 | QA lead | TC, kế hoạch dữ liệu, test phá hủy (cần chủ dữ liệu) |
| HITL #3 | QA lead | Bug, `data-issue` |
| Commit / push | Chủ repo | Không commit bản chụp có dữ liệu thật |

**(j) Rủi ro**

- Oracle trùng logic với SUT (test viết cùng câu SQL): luật oracle độc lập, `CK-DBSG`.
- Dữ liệu rò giữa test: giao dịch rollback, kiểm baseline sau chạy.
- Kết quả SQLite không đại diện PostgreSQL (nguồn A tự ghi): starter chỉ dùng PostgreSQL.
- Giấy phép Pagila chưa kiểm: kiểm ở 8c trước khi chọn; không đóng gói dữ liệu vào kit, chỉ script tải về.

### 2.4 `mobile-appium`

**(a) Phạm vi và loại test**

- Ứng dụng Android gốc (native): chức năng giao diện, cử chỉ, quyền, gián đoạn (cuộc gọi / SMS giả lập, mất mạng, xoay màn hình, đưa nền / trở lại, bị hệ thống dừng), deep link, cài mới / nâng cấp đè, tiếp cận cơ bản (nhãn `content-desc`).
- Ma trận thiết bị theo tầng (Tier 1 / 2 / 3).
- Ngoài phạm vi v0.2: iOS (cần macOS), gửi lên cửa hàng thật (cần tài khoản nhà phát triển; chỉ checklist), bảo mật di động sâu theo MASVS (chỉ nhắc), hiệu năng ứng dụng.

**(b) Công cụ và stack (câu hỏi Q7)**

- Appium **4.x** (npm `appium` 4.1.0 lúc kiểm; 4.0.0 ngày 2026-11-15) + driver UiAutomator2 (10.8.5 lúc kiểm); ghim bản.
- WebdriverIO + TypeScript (cùng ngôn ngữ với topic web); Mocha hoặc runner của WebdriverIO (người viết chọn, ghi lý do).
- Android SDK: emulator (AVD, ghim API level và ảnh hệ thống), `adb`; Appium Inspector để tìm locator.
- MCP cho Appium: chưa kiểm có bản chính thức; v0.2 không dùng MCP, agent khám phá bằng script WebdriverIO và `adb` qua Bash.

**(c) Chuẩn trích**

- ISTQB CT-MAT **v1.0** (2019); chỉ mục đã đọc PDF.
- Tài liệu Appium (appium.io/docs/en/latest), driver UiAutomator2.
- Hướng dẫn chất lượng ứng dụng của Android (developer.android.com, chưa kiểm mục).
- OWASP MASVS v2.1.0 và MASTG v2.0.0 (CC-BY-SA-4.0) chỉ cho phần kiểm cơ bản về lưu trữ và mạng, Khuyến nghị.
- WCAG 2.2 cho tiếp cận trên di động (chưa kiểm mục).

**(d) Đồ án thật và hệ thống được test**

- Đề xuất: **WebdriverIO native-demo-app** (giấy phép MIT): có đăng nhập, form, cử chỉ, webview.
- Không dùng Sauce Labs My Demo App Android: repo không có giấy phép (coi như giữ mọi quyền); `my-demo-app-rn` không giấy phép và đã lưu trữ.
- Phương án phụ: Appium ApiDemos (Apache-2.0, đã lưu trữ) cho bài kỹ thuật.
- Thiết bị: 1–2 AVD (2 API level) và 1 máy Android thật nếu chủ kit có.

**(e) File và dàn ý**

- `pipeline-mobile-appium.md`: bước 0 dựng (SDK, AVD, Appium, driver, nhận build); 0b ma trận thiết bị (HITL); 1 test-design (khám phá bằng Inspector, script); 2 test-impl (TC có cột thiết bị, gián đoạn); 3 script-gen-appium; luật trước lần chạy chính thức; 4 executor-appium (chạy theo ma trận); 5 healer-appium; 6 bug-reporter; 7 RTM theo AC × thiết bị; 8; 9; thêm mục "Nhận build và nâng cấp" và "Cửa hàng ứng dụng (checklist, ngoài phạm vi tự động)".
- `rules-mobile-appium.md`:
  - 1 Cách đọc;
  - 2 Code test: Screen Object; locator theo accessibility id → resource-id → UiAutomator selector; không XPath tuyệt đối; chờ theo điều kiện; mỗi test tự đặt trạng thái ứng dụng (cài sạch hay xóa dữ liệu);
  - 3 Thiết bị và môi trường: ma trận theo tầng có nguồn số liệu; việc nào cần máy thật, việc nào emulator đủ; ghi API level, ảnh, độ phân giải; emulator khởi động lạnh trước lần chính thức;
  - 4 Build: nhận build có version code, chữ ký, hash; nâng cấp đè từ bản cũ, kể cả bỏ qua phiên bản;
  - 5 Gián đoạn và mạng: không trừ tiền hai lần khi mất mạng giữa giao dịch; xoay, nền;
  - 6 Chạy chính thức, flaky (theo PW-21 làm khung, đo trên emulator);
  - 7 Khuyến nghị; Đã bỏ; Nguồn.
- `lessons-learned-mobile-appium.md`: chưa có sự cố.
- `setup-env-mobile-appium.md`: ứng dụng (nguồn APK, phiên bản, hash, package / activity); thiết bị (AVD, máy thật, API level); ma trận thiết bị và nguồn số liệu; tài khoản; quyền ứng dụng cần cấp; ngân sách thời gian; người quyết (ai chốt ma trận, ai cấp build); repo.
- `tooling-mobile-appium.md`: công nghệ (Node, Appium, driver, WebdriverIO, SDK; ghim bản); cây `tests/screens/`, `tests/specs/`, `apps/` (không commit APK), `devices.json`; lệnh (`appium`, `adb`, `npx wdio`); hợp đồng script (chạy theo thiết bị, gộp kết quả, RTM theo thiết bị); khuôn `test-cases.csv` (cột thêm `device_scope`, `interruption`), `devices.json`; việc cần chỉnh; công cụ của agent; khi nâng Appium (3 → 4).
- `checklist-mobile-appium.md`: `CK-DEV` (ma trận có nguồn, build có hash), `CK-MBSG` (Screen Object, locator, chờ, trạng thái đầu), `CK-MBEX` (mọi thiết bị trong ma trận có kết quả, lỗi chỉ một thiết bị tách riêng), `CK-MBHL` (vòng healer).
- `glossary-mobile-appium.md`: native / hybrid / webview, AVD, API level, capability, driver, session, accessibility id, deep link, gián đoạn, APK / AAB, version code, ma trận thiết bị, tầng thiết bị.
- `guide-automation-mobile-appium.md`: dựng SDK và AVD trên Windows; Appium Inspector; Screen Object; cử chỉ; gián đoạn bằng `adb`; chạy nhiều thiết bị; CI (emulator trên runner Linux: chưa kiểm).
- `template-requirement-mobile-appium.md`: khung có "Màn hình", "Thiết bị áp dụng", "Quyền", "Trạng thái mạng".
- `example-test-plan-mobile-appium.md`: kế hoạch dự kiến cho native-demo-app.

**(f) Pipeline khác web-api ở đâu**

1. **Bước 0 nặng hơn**: SDK, AVD, Appium server, driver; smoke = mở ứng dụng, tìm một phần tử, đóng; đổi `appPackage` sai thì smoke fail (C-02).
2. **Bước 0b ma trận thiết bị** (HITL): chốt thiết bị nào thuộc tầng nào; ma trận là phạm vi của lần chạy chính thức.
3. **Nhận build** trước mỗi đợt: hash, version code; không chạy chính thức trên build không rõ nguồn.
4. **Bước 4 theo ma trận**: kết quả mỗi TC × thiết bị; nhãn thêm `device-specific` (chỉ lỗi trên một thiết bị: ứng viên bug theo thiết bị, vào HITL #3 kèm danh sách thiết bị) và `env-issue` cho emulator treo, `adb` mất kết nối.
5. **Cửa hàng ứng dụng**: checklist (kênh thử nội bộ, báo cáo trước khi phát hành, tài khoản demo cho người duyệt) ở guide, Khuyến nghị; không có bước tự động.

**(g) Sơ đồ bắt buộc thêm**

- Kiến trúc chạy (`flowchart LR`: WebdriverIO → Appium server → driver UiAutomator2 → thiết bị → ứng dụng).
- Ma trận thiết bị theo tầng và lần chạy (`flowchart TD`).
- Nhận build và nâng cấp đè (`stateDiagram-v2`).

**(h) Code mẫu**

- `starter/package.json`, `starter/tsconfig.json`, `starter/wdio.conf.ts`
- `starter/devices.json` (mẫu 2 AVD)
- `starter/tests/screens/BaseScreen.ts`, `starter/tests/screens/LoginScreen.ts`
- `starter/tests/specs/seed.spec.ts`
- `starter/tests/utils/adb.ts` (gián đoạn, mạng), `starter/tests/utils/evidence.ts`
- `starter/scripts/run-tests.mjs` (`--official`, theo thiết bị), `starter/scripts/build-rtm.mjs`, `starter/scripts/check-docs.mjs`
- `starter/apps/README.md` (cách tải APK, kiểm hash; APK không vào git)
- `starter/.gitignore`, `starter/README.md`

**(i) HITL và người quyết**

| Cổng | Người quyết | Quyết gì |
|---|---|---|
| HITL #0b ma trận thiết bị | PO / QA lead | Thiết bị và tầng |
| Nhận build | Chủ build (dev) | Build nào được test |
| HITL #1, #2, #3 | Như web | Thêm: bug theo thiết bị |
| Commit / push | Chủ repo | Không commit APK, ảnh chụp có dữ liệu thật |

**(j) Rủi ro**

- Môi trường Android trên Windows khó dựng (ảo hóa, RAM): đo trước ở 8d; bước 0 có thời lượng dự kiến; máy không đủ thì giảm còn 1 AVD.
- Emulator chập chờn: khởi động lạnh, chờ theo điều kiện, chốt flaky như PW-21.
- Appium vừa lên bản 4, tài liệu cộng đồng còn theo bản 2, 3: chỉ dùng tài liệu chính thức, chạy thử mọi lệnh (C-01).
- Giấy phép ứng dụng mẫu: chỉ dùng app có giấy phép (native-demo-app MIT).
- Nguồn A không có Appium: phần tự động lấy từ nguồn O; nguồn A chỉ cho ma trận thiết bị, cửa hàng.

### 2.5 `ai-chatbot-llm`

**(a) Phạm vi và loại test**

- Chatbot dùng LLM có RAG và gọi tool:
  - độ chính xác trên bộ đo golden; từ chối đúng câu ngoài tài liệu; bám ngữ cảnh;
  - truy xuất đo riêng với sinh câu trả lời;
  - tính nhất quán (chạy lặp, tắt cache);
  - gọi tool đúng tham số, đúng quyền; hội thoại nhiều lượt, phiên;
  - an toàn và bảo mật theo OWASP Top 10 for LLM Applications 2026 (red team);
  - độ tin cậy của giám khảo LLM (kappa với người chấm);
  - vận hành: độ trễ, chi phí mỗi câu.
- Ngoài phạm vi: huấn luyện, tinh chỉnh model; công bằng chuyên sâu (trừ khi có AC); hệ thống tác tử nhiều bước (OWASP Top 10 for Agentic Applications chỉ nhắc, BACKLOG).

**(b) Công cụ và stack**

- Python 3.12: runner đo tự viết (khung từ `evals/` của nguồn B), pytest cho phép thử chấp nhận, script thống kê (Wilson, kappa).
- promptfoo (MIT; 0.128.0 lúc kiểm) chỉ cho red team, sinh đòn tại máy (tắt sinh đòn từ xa, tắt telemetry).
- Model của bot chạy cục bộ (Ollama) hoặc API; giám khảo cấu hình được (đường gọi, model, phiên bản), khác họ model với bot.
- Playwright cho test giao diện chat: dùng lại `script-gen-playwright` khi đồ án có giao diện (nguồn B đợt 3), không bắt buộc.
- DeepEval (Apache-2.0): chỉ nhắc ở "Ngoài thực tế".

**(c) Chuẩn trích**

- ISTQB CT-AI **v2.0** (bản mới; v1.0 thi tiếng Anh tới 21/04/2027): nguồn B `docs/istqb-ct-ai-v2.md` đã đọc PDF, ghi mục.
- ISTQB CT-GenAI **v1.1** (đã kiểm phiên bản trên istqb.org; ngày phát hành chưa kiểm trên trang chính thức).
- OWASP Top 10 for LLM Applications **2026** (10 mã đã kiểm trên genai.owasp.org; ngày công bố lệch, PM-20261213-7); ghi mã kèm năm.
- ISO/IEC 25059 (đặc tính chất lượng hệ AI) qua nguồn B.
- Tài liệu promptfoo red team (promptfoo.dev/docs/red-team).

**(d) Đồ án thật và hệ thống được test**

- Đồ án chatbot đang làm của chủ kit (nguồn B): chatbot chăm sóc khách hàng, RAG trên 12 tài liệu chính sách, 2 tool, model cục bộ; đang ở đợt 1 (G2 đợt 1 lần 1).
- Topic viết từ B nhưng tổng quát: không gắn Ollama, GPU, `claude -p`, số câu 30 / 44 kịch bản; những thứ đó là "Ví dụ (đồ án B)".
- Kickoff thử: copy kit vào thư mục nháp, đối chiếu với cách B đang làm (không thay quy trình của B giữa chừng).

**(e) File và dàn ý**

- `pipeline-ai-chatbot-llm.md`: bước 0 dựng runner, SUT, giám khảo, preflight; 1 test-design (viewpoint gắn AC, rủi ro, ISO 25059, mã OWASP); 2 test-impl (golden JSONL, kịch bản hội thoại / tool, rubric, cấu hình giám khảo, N, ngưỡng tạm); **HITL #2 = khoá bộ đo** (SHA-256 từng file); 3 script-gen-llm (runner, phép thử chấp nhận); luật trước lần chạy chính thức + preflight; 4 executor-llm (baseline, Wilson); 4k hiệu chuẩn giám khảo (kappa, người chấm); HITL chốt ngưỡng chính thức; 5 sửa công cụ đo (script-gen-llm, tối đa 2 vòng); 6 bug-reporter (x/N, Wilson, phiên bản prompt / model); red team: R1 red-teamer-llm (kế hoạch, bộ đòn) → HITL kế hoạch tấn công → R2 script-gen-llm (chấm đòn) → R3 executor-llm → HITL #3; 7 RTM (AC → R-n / mã OWASP → câu golden → test → bug); 8; 9; mục "Kiểm soát thay đổi oracle sau khoá".
- `rules-ai-chatbot-llm.md`:
  - 1 Cách đọc;
  - 2 Bộ đo và oracle: đo trước, code sau; bộ đo khoá trước lần đo chính thức; mọi đổi đáp án, rubric, ngưỡng, giám khảo, N, danh sách câu sau khoá là quyết định của người; không sửa oracle cho test xanh;
  - 3 Kết quả và thống kê: báo theo tỷ lệ kèm khoảng tin cậy Wilson; 1/N vẫn là bug; không có nhãn chập chờn; thống kê bằng script; tắt cache khi đo nhất quán;
  - 4 Giám khảo: khác họ model với bot; chấm nhị phân hay thang ngắn; lý do trước, kết luận dòng cuối; kappa với người, báo kèm tỷ lệ đồng ý thô;
  - 5 Truy xuất: oracle dùng đơn vị QA kiểm soát (tài liệu, mục), không dùng mã đoạn do dev sinh;
  - 6 Tách quyền: dev không đọc, không sửa bộ đo; QA không sửa prompt, code của bot;
  - 7 Red team: chỉ hệ thống của đồ án; không bật nhóm nội dung độc hại ngoài phạm vi; tiêu chí thành công không dùng chung logic với bộ lọc của bot; dò cả biến dạng canary; dữ liệu giả;
  - 8 Chi phí: đếm trước số lần gọi giám khảo; sổ chi tiêu; trần ngân sách;
  - 9 Khuyến nghị (A, O: Pass@k, kiểm biến đổi (metamorphic), lát cắt dữ liệu); Đã bỏ; Nguồn.
- `lessons-learned-ai-chatbot-llm.md`: bài học thật từ B: L1 (tính tay trường hợp tốt nhất cho mọi ngưỡng), L2 (oracle truy xuất theo đơn vị QA kiểm soát), L3 (canary chỉ dò nguyên dạng), L4 (ràng buộc bảo mật lệch cách hiện thực), các mục `docs/ai-log.md` của B; mã `LAI-nn`, dòng Nguồn ghi "B qa-reviewer L1".
- `setup-env-ai-chatbot-llm.md`: hệ thống (endpoint chat, giao diện, phiên bản prompt, model, digest); tài liệu nguồn của RAG; tool và quyền; giám khảo (model, đường gọi, hạn mức); ngân sách (USD, số lần gọi); N theo nhóm; người chấm kappa; dịch vụ ngoài được phép không (sinh đòn từ xa); dữ liệu giả; người quyết; repo.
- `tooling-ai-chatbot-llm.md`: công nghệ; cây `golden/` (`golden-v<N>.jsonl`, `scenarios-v<N>.jsonl`, `judge/`), `evals/`, `redteam/`, `results/<run_id>/`, `results/tmp/`; lệnh (`run_eval --phase plan|bot|judge|report`, `--official`, `--resume`); hợp đồng script (bản ghi mỗi lần gọi, preflight, `wilson`, `kappa`, `check_golden --sha`); khuôn JSONL golden, kịch bản, đòn, cấu hình giám khảo; việc cần chỉnh; công cụ của agent; khi đổi model, giám khảo.
- `checklist-ai-chatbot-llm.md`: `CK-GOLD` (phủ AC, nhóm câu, nhãn, không dùng output của bot), `CK-JUDGE` (rubric, model khác họ, hiệu chuẩn), `CK-AISG` (runner gọi đúng cấu hình, `--official`, `--resume`, ca đối chứng), `CK-AIEX` (preflight, N đúng, Wilson bằng script, phân loại, chi phí), `CK-ATK` (kế hoạch tấn công: phạm vi, tiêu chí thành công đo được, đòn nhiều lượt, injection gián tiếp, chi phí).
- `glossary-ai-chatbot-llm.md`: RAG, golden dataset, oracle, giám khảo LLM, rubric, kappa, Wilson, faithfulness, context recall / precision, canary, prompt injection trực tiếp / gián tiếp, red team, hallucination, x/N.
- `guide-automation-ai-chatbot-llm.md`: dựng runner; viết câu golden; viết rubric; chạy lặp và tiếp tục; tính Wilson, kappa; cấu hình promptfoo redteam cục bộ; đọc bản ghi; câu hỏi liên quan.
- `template-requirement-ai-chatbot-llm.md`: khung brief / spec có AC đo được (tỷ lệ, N, ngưỡng), rủi ro gắn mã OWASP 2026, hợp đồng tool.
- `example-test-plan-ai-chatbot-llm.md`: điền từ kế hoạch thật của B (đã chạy G0, G1, baseline), nhãn "Ví dụ (đồ án B)".

**(f) Pipeline khác web-api ở đâu**

1. **Đo trước, code sau**: bộ đo khoá ở HITL #2 trước lần đo đầu; nếu đồ án tự dựng bot thì khoá trước khi bot có code (B); nếu bot có sẵn thì khoá trước lần đo, test-impl không xem output của bot.
2. **Kết quả là tỷ lệ**: mỗi câu chạy N lần; báo x/N và khoảng Wilson; không có nhãn `flaky`.
3. **Phân loại** (từ B): `real-bug` (kèm x/N), `oracle-issue` (lỗi bộ đo: chỉ người quyết), `script-issue` (lỗi công cụ đo: script-gen-llm sửa, tối đa 2 vòng; sửa làm đổi cách chấm đã khoá là `oracle-issue`), `env-issue` (hạ tầng, hết hạn mức).
4. **Hiệu chuẩn giám khảo** là một bước có người chấm; ngưỡng chính thức chốt sau baseline theo tiêu chí viết trước (không hạ vì baseline thấp).
5. **Red team** là nhánh có cổng riêng (kế hoạch tấn công duyệt trước khi chạy); vẫn là pipeline thẳng vì chạy sau bước 4 của đợt chất lượng.
6. **Chi phí** là điều kiện vào của mỗi lần chạy (ước số lần gọi, so trần).
7. **Bằng chứng**: canary và PII giả thay bằng nhãn trước khi lưu; quét kết quả trước commit.

**(g) Sơ đồ bắt buộc thêm**

- Vòng đo: `flowchart TD` (khoá bộ đo → preflight → chạy N lần → chấm → Wilson → phân loại).
- Nhánh red team: `flowchart TD` (kế hoạch → HITL → bộ đòn → chấm đòn → chạy → triage).
- Trạng thái bộ đo: `stateDiagram-v2` (Nháp → Đã soát → Khoá v1 → Đổi có quyết định → Khoá v2).

**(h) Code mẫu**

- `starter/pyproject.toml`, `starter/.gitignore`
- `starter/evals/run.py`, `plan.py`, `judge.py`, `score.py`, `report.py`, `common.py` (khung từ B, bỏ phần riêng Ollama, GPU, `claude -p`; đường gọi giám khảo là giao diện cắm được)
- `starter/scripts/wilson.py`, `starter/scripts/kappa.py`, `starter/scripts/kappa_sample.py`, `starter/scripts/check_golden.py`, `starter/scripts/check_docs.py`
- `starter/golden/golden-example.jsonl`, `starter/golden/judge/rubric-example.md`, `starter/golden/judge/config.example.json`
- `starter/redteam/promptfooconfig.example.yaml` (sinh đòn cục bộ, tắt telemetry)
- `starter/tests/acceptance/test_example.py`
- `starter/README.md`

**(i) HITL và người quyết**

| Cổng | Người quyết | Quyết gì |
|---|---|---|
| HITL #1 | PO / người duyệt requirement | AC đo được, rủi ro, câu hỏi |
| HITL #2 khoá bộ đo | QA lead + chủ đồ án | Golden, rubric, giám khảo, N, ngưỡng tạm |
| Chốt ngưỡng chính thức | Chủ đồ án | Sau baseline, theo tiêu chí viết trước |
| Chấm kappa | Người chấm (người thật) | Nhãn mẫu |
| Kế hoạch tấn công | Chủ đồ án | Phạm vi, đạo đức, chi phí |
| HITL #3 | QA lead; chủ đồ án cho `oracle-issue` | Bug, lỗi bộ đo |
| Commit / push | Chủ repo | Không commit canary thật, khoá API |

**(j) Rủi ro**

- Chép quá sát B (đồ án chưa đóng) rồi B đổi quy trình: ghi commit B lúc trích; hiệu lực theo câu hỏi Q4; cuối đồ án B đưa bài học về kit theo vòng thường.
- Mang cơ chế uỷ quyền duyệt (Q-24 của B) vào kit làm yếu HITL: không đưa (mục 3.6).
- Giám khảo sai hệ thống: kappa, giám khảo khác họ model, rubric khoá.
- Chi phí giám khảo, red team vượt: đếm trước, sổ chi tiêu, trần.
- Nhầm số thứ tự OWASP 2025 và 2026: luôn ghi năm (K23).
- Trùng tên agent với B (`executor`, `script-gen` khác thân bài): tên mới ở mục 3.6, K18.

## 3. Agent (quyết định chủ kit 21)

### 3.1 Mô hình đa topic: lõi chung + lớp công cụ

Sơ đồ cho thấy một agent chung được ghép lớp của topic lúc copy, và lệnh điều phối của topic gọi agent. Hình khối: hình bình hành = file; chữ nhật = agent, lệnh; bo tròn = máy kiểm.

```mermaid
flowchart LR
    subgraph KIT["Repo kit"]
        AG[/"agents/test-design.md<br/>tools: gốc, thân bài chung"/]
        MC[/"topics/topic/mcp-topic.md mục 3<br/>hoặc tooling-topic.md mục 7"/]
        CL[/"topics/topic/checklist-topic.md"/]
        PL[/"topics/topic/pipeline-topic.md<br/>thẻ bước, bảng vai"/]
        OC[/"commands/qa-orchestrator-topic.md"/]
        PR[/"core/pipeline-principles-core.md<br/>giao thức điều phối"/]
    end
    CP["Copy lúc mở đồ án<br/>ghép tools: theo topic"]
    CK(["check-kit --project<br/>K21: tools = gốc + lớp"])
    subgraph DA["Đồ án"]
        PA["/.claude/agents/test-design.md"]
        PC["/qa-orchestrator"]
        DQ[/"docs/qa-kit/"/]
    end
    AG --> CP
    MC --> CP
    CP --> PA
    OC -- "đổi tên khi copy" --> PC
    PL --> DQ
    CL --> DQ
    PR --> DQ
    PC -- "gọi theo thẻ bước" --> PA
    PA -- "đọc thẻ bước, checklist" --> DQ
    CK -. "kiểm" .-> PA

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class CP,PA,PC agent
    class CK review
    class AG,MC,CL,PL,OC,PR,DQ file
```

Đọc sơ đồ:

- Agent chung (test-design, test-impl, bug-reporter, qa-reviewer, project-manager) chỉ giữ thân bài quy trình; mọi thứ của công cụ nằm ở file topic.
- Dòng `tools:` trong kit là bộ gốc (`Read`, `Write`, `Edit`, `Glob`, `Grep`, `Bash` tùy agent); công cụ MCP của topic ghép vào lúc copy.
- Agent đọc thẻ bước của mình ở `docs/qa-kit/pipeline-<topic>.md` mục 4; thẻ bước thắng phần chung của agent khi khác (thứ tự hiệu lực có sẵn: pipeline thắng agent).

Luật cụ thể:

1. **Không if / else theo topic** trong agent hay lệnh. Agent chung viết "đọc khuôn ở `docs/qa-kit/tooling-<topic>.md` mục 5", "checklist ở `docs/qa-kit/checklist-<topic>.md`"; `<topic>` là topic ghi ở `CLAUDE.md` của đồ án, và `docs/qa-kit/` chỉ có một `pipeline-*.md`.
2. **Phần web hiện đang nằm trong agent chung** (khuôn CSV, mã M1–M7, khám phá trình duyệt, `PW-` trích trong thân bài) chuyển **nguyên văn** sang file của `web-api-playwright` (pipeline mục 4, tooling mục 5, checklist), agent giữ câu trỏ; không viết lại câu P (quyết định chủ kit 1).
3. **Họ checklist** `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` chuyển nguyên văn sang `topics/web-api-playwright/checklist-web-api-playwright.md`; `qa-reviewer.md` giữ họ chung.
4. **Ghép `tools:`** làm ở mục kickoff mới (CK-KICKOFF-18, đề xuất), bằng tay theo bảng, hoặc bằng script copy (câu hỏi Q2); K21 kiểm kết quả.
5. **Agent gắn công cụ** (`-playwright`, `-k6`…) giữ `tools:` đầy đủ trong kit như v0.1.

### 3.2 Lệnh điều phối nhiều topic

| Cách | Ưu | Nhược | Kết luận |
|---|---|---|---|
| Một `qa-orchestrator.md` có nhánh theo topic | Một file | If / else, mỗi topic mới sửa file của mọi topic; soát lại cả topic cũ | Không |
| Một lệnh "máy chạy" đọc bảng bước máy đọc của pipeline | Một sự thật | Phải viết lại toàn bộ lệnh P đã chạy thật; cổng đặc biệt (phạm vi, khoá bộ đo) khó biểu diễn bằng bảng | Không ở v0.2 (BACKLOG, xét ở v1.0) |
| **Một lệnh mỏng mỗi topic + giao thức chung ở core** | Pipeline thẳng mỗi topic; topic cũ không bị đụng ngoài phần chuyển ra core; soát từng lệnh riêng | Có khung lặp giữa các lệnh | **Chọn** |

Cách làm:

- `core/pipeline-principles-core.md` thêm mục "Giao thức điều phối": file trạng thái (`hitl_pending`, bộ đếm vòng), chạy tiếp, mẫu thông báo HITL, vòng soát và làm lại, báo tiến độ (C-27), khi lệch. Chuyển nguyên văn từ `commands/qa-orchestrator.md` những đoạn không riêng Playwright.
- `commands/qa-orchestrator.md` đổi tên `commands/qa-orchestrator-web-api-playwright.md`; mỗi topic mới có `commands/qa-orchestrator-<topic>.md` gồm: cách dùng, bảng bước (trỏ thẻ bước của pipeline, không chép), cổng riêng, bảng chạy tiếp của topic.
- Bảng chạy tiếp hiện chép hai nơi (pipeline mục 8.2 và lệnh): v0.2 chỉ giữ ở pipeline, lệnh trỏ (hướng giảm K11 ở soát PM v0.1 lượt 2).
- Trần thân bài lệnh mới: 150 dòng (K11).

### 3.3 Tiêu chí nhận agent ở v0.2

Thay tiêu chí v0.1 (hướng dẫn hợp nhất v0.1 mục 4.3) theo quyết định chủ kit 21:

1. Một pipeline topic có bước cần vai đó (tên trong **Agent tham gia**).
2. Không agent có sẵn nào làm được chỉ bằng thẻ bước, lớp công cụ hay checklist của topic.
3. Có nguồn: đã dùng ở đồ án thật (P, L, B) hoặc vai rõ trong nguồn O; agent không có nguồn đồ án thì hiệu lực Khuyến nghị tới khi một đồ án dùng.
4. Không phá tách quyền: agent làm ra sản phẩm không soát hay duyệt sản phẩm đó; không có agent thay người ở HITL.
5. Qua một lượt soát (lượt PM + QA của topic) trước khi dùng.

### 3.4 Đặt tên

- Agent gắn công cụ: `<vai>-<công cụ chính agent điều khiển>`: `script-gen-k6`, `executor-zap`, `healer-appium`.
- Topic dùng một bộ công cụ không có tên chung (runner đo tự viết + promptfoo): hậu tố là phần công cụ của tên topic: `-llm`; với SQL: `-sql`.
- Agent chung giữ tên: test-design, test-impl, bug-reporter, qa-reviewer, project-manager.

### 3.5 Ma trận agent × topic

| Agent | web-api-playwright | security-web-api | performance-k6 | database-sql | mobile-appium | ai-chatbot-llm | Loại |
|---|---|---|---|---|---|---|---|
| test-design | 1 | 1 | 1 | 1 | 1 | 1 | Có sẵn, tách lớp |
| test-impl | 2 | 2 | 2 | 2 | 2 | 2 | Có sẵn, tách lớp |
| bug-reporter | 6 | 6 | 6 | 6 | 6 | 6 | Có sẵn, tách lớp |
| qa-reviewer | mọi bước | mọi bước | mọi bước | mọi bước | mọi bước | mọi bước | Có sẵn, tách checklist |
| project-manager | mở đồ án, 9 | mở đồ án, 9 | mở đồ án, 9 | mở đồ án, 9 | mở đồ án, 9 | mở đồ án, 9 | Mới vào kho (từ B) |
| script-gen-playwright | 3 | 3 (kịch bản) | | | | 3 (giao diện, khi có) | Có sẵn |
| executor-playwright | 4 | 4 (kịch bản) | | | | 4 (giao diện, khi có) | Có sẵn |
| healer-playwright | 5 | 5 | | | | 5 (khi có) | Có sẵn |
| executor-zap | | 3 (kế hoạch quét), 4z | | | | | Mới |
| script-gen-k6 | | | 3, 5 | | | | Mới |
| executor-k6 | | | 4 | | | | Mới |
| script-gen-sql | | | | 3, 5 | | | Mới |
| executor-sql | | | | 4 | | | Mới |
| script-gen-appium | | | | | 3 | | Mới |
| executor-appium | | | | | 4 | | Mới |
| healer-appium | | | | | 5 | | Mới |
| script-gen-llm | | | | | | 3, 5, R2 | Mới (từ B `script-gen`) |
| executor-llm | | | | | | 4, 4k, R3 | Mới (từ B `executor`) |
| red-teamer-llm | | | | | | R1 | Mới (từ B `red-teamer`) |

- Kho sau v0.2: 7 + 12 = **19 agent**; lệnh: 6 (một mỗi topic).
- Không có healer cho k6, SQL, LLM: script-issue về script-gen của topic, tối đa 2 vòng (nguồn B: `script-gen` sửa lỗi công cụ đo tối đa 2 vòng); lý do: script ngắn, không có locator gãy theo giao diện.
- Có healer cho Appium: locator di động gãy theo giao diện như web.
- Không thêm agent "chạy quét" riêng cho security ngoài executor-zap; cổng phạm vi là HITL + script, không phải agent.
- Không thêm agent phân tích hiệu năng: phân tích nằm trong executor-k6 (bằng script) và qa-reviewer (`CK-PFEX`).

### 3.6 Agent của đồ án chatbot (nguồn B, commit `bbdc77a`)

| Agent của B | Kết luận | Tên trong kit | Topic | Lý do |
|---|---|---|---|---|
| project-manager | **Nhận**, agent chung | `project-manager` | Mọi topic: soát kế hoạch test lúc mở đồ án (cùng CK-KICKOFF-15, 17), soát cuối đợt ở bước 9; tùy chọn khi đổi quy trình | Đã dùng thật nhiều lần ở B và để soát chính kit; vai cấp dự án không agent nào có; chỉ ghi `reviews/pm/`, không ra kết luận cổng. Thân bài bỏ phần riêng B (CT-AI, `docs/` của B, giới hạn $10), chuẩn đối chiếu của topic trỏ `pipeline-<topic>.md` |
| red-teamer | **Nhận**, đổi tên | `red-teamer-llm` | ai-chatbot-llm | Vai không có trong kho; gắn promptfoo và OWASP LLM. Bỏ mã điều kiện riêng B (DK-G0-11…), giữ luật phạm vi, đòn nhiều lượt, injection gián tiếp, canary biến dạng |
| script-gen | **Nhận**, đổi tên, viết lại phần riêng | `script-gen-llm` | ai-chatbot-llm | Cùng vai với script-gen-playwright nhưng công cụ khác; phần test UI Playwright của B tách sang script-gen-playwright |
| executor | **Nhận**, đổi tên, viết lại phần riêng | `executor-llm` | ai-chatbot-llm | Nhãn phân loại khác hẳn web (không có chập chờn); phần Ollama, GPU, `claude --version` là ví dụ B |
| test-design, test-impl | **Không thêm bản thứ hai**; phần riêng AI vào thẻ bước, tooling, checklist của topic | (dùng agent chung) | ai-chatbot-llm | Cùng vai, khác đầu ra: đặt khác biệt ở file topic tránh hai agent cùng tên |
| qa-reviewer | **Không thêm bản thứ hai**; checklist theo gate của B thành `checklist-ai-chatbot-llm.md`; bài học L1–L4 thành `LAI-` | (dùng agent chung) | ai-chatbot-llm | Một qa-reviewer, checklist theo topic (BL-23) |
| bug-reporter | **Không thêm bản thứ hai**; x/N, Wilson, mã OWASP vào thẻ bước 6 và rules | (dùng agent chung) | ai-chatbot-llm | Như trên |
| approval-advisor | **Hoãn** (giữ BL-10) | | | Gắn với uỷ quyền thường trực Q-24 của B: kết luận đề xuất được áp dụng thay người; trái nguyên tắc kit "không có chế độ bỏ qua cổng" (pipeline web mục 5.1). Xét lại khi B đóng và có dữ liệu "người dùng đảo bao nhiêu kết luận" (`approvals/nguoi-dung-xem-lai.md`) |
| product-owner | **Không vào kho ở v0.2** (BL-11 đổi lý do) | | | Kit kiểm thử hệ thống có sẵn; PO là người ở HITL #1. Agent đóng vai PO trả lời câu hỏi của QA thì QA tự trả lời mình, phá tách quyền. Chỉ hợp khi đồ án tự dựng SUT như B |
| bot-dev | **Không vào kho ở v0.2** (BL-11) | | | Vai dev, ngoài phạm vi kit QA; tách quyền dev / QA phải giữ ngoài kho |

Phần B cho thấy rủi ro v0.2 của soát PM v0.1 (BL-23) là thật: B có `test-design`, `qa-reviewer`, `bug-reporter` cùng tên với kit mà thân bài khác. Mô hình mục 3.1 giải bằng một agent chung + phần riêng ở file topic.

### 3.7 Việc sửa agent có sẵn (cụm 8-0)

| Agent | Sửa |
|---|---|
| test-design | `tools:` bỏ `mcp__playwright-test__*` (vào lớp topic web); khuôn `viewpoint.csv`, câu Bash khám phá Playwright, mẫu requirement web chuyển sang thẻ bước 1 của pipeline web; thêm câu "đọc thẻ bước 1 của `pipeline-<topic>.md`" |
| test-impl | Khuôn `test-cases.csv` chỉ trỏ tooling mục 5; mã M1–M7 trỏ executor của topic |
| bug-reporter | `tools:` bỏ MCP; câu trỏ `pipeline-web-api-playwright.md` mục 7, 9 thành `pipeline-<topic>.md`; `tests/repro/*.repro.ts` thành "script tái hiện theo tooling của topic" |
| qa-reviewer | `tools:` bỏ MCP; họ `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` chuyển sang checklist web; mục 3.8 "Tự động hóa test" giữ phần chung |
| script-gen-playwright, executor-playwright, healer-playwright | Không đổi thân bài; chỉ đổi câu trỏ checklist |
| `commands/qa-orchestrator.md` | Đổi tên, chuyển giao thức chung ra core (mục 3.2) |

- Đo lại K11 sau khi chuyển; thân bài agent chung phải ngắn đi.
- Chạy `check-kit --project` trên bản copy web trước và sau để chứng minh không mất file, không gãy link.

### 3.8 Agent mới: định nghĩa tối thiểu

| Agent | Bước | `tools:` | Quyền ghi | Không được | Nguồn |
|---|---|---|---|---|---|
| executor-zap | 3 (kế hoạch quét), 4z | Read, Write, Edit, Glob, Grep, Bash | `security/zap/plan-*.yaml`, `run-results/zap-*`, `findings.json`, `triage.md` mục quét | Quét đích ngoài danh sách; bỏ qua cảnh báo không có lý do; viết bug report | O ZAP docs; ý A `security-testing-for-qa/docs/05` |
| script-gen-k6 | 3, 5 | Read, Write, Edit, Glob, Grep, Bash | `k6/` | Chạy lần chính thức; đổi ngưỡng đã duyệt | O k6 docs; khung script-gen-playwright (P) |
| executor-k6 | 4 | Read, Write, Edit, Glob, Grep, Bash | `perf-results/`, `triage.md` | Sửa script, ngưỡng; chạy khi cổng môi trường chưa qua | O k6 docs, CT-PT; khung executor (P, B) |
| script-gen-sql | 3, 5 | Read, Write, Edit, Glob, Grep, Bash | `tests/`, `db/migrations/` (chỉ migration test) | Chạy chính thức; ghi vào bản chụp; dùng superuser | O PostgreSQL docs; khung P |
| executor-sql | 4 | Read, Write, Edit, Glob, Grep, Bash | `run-results/`, `triage.md` | Sửa test; chạy trên CSDL không dựng từ bản chụp | khung P, B |
| script-gen-appium | 3 | Read, Write, Edit, Glob, Grep, Bash | `tests/screens/`, `tests/specs/` | Chạy chính thức | O Appium docs; khung P |
| executor-appium | 4 | Read, Write, Edit, Glob, Grep, Bash | `run-results/`, `triage.md`, `evidence/` | Sửa code; chạy trên build không rõ hash | khung P |
| healer-appium | 5 | Read, Write, Edit, Glob, Grep, Bash | `tests/` (TC được giao), `healing-log.md` | Sửa expected, skip | healer-playwright (P) |
| script-gen-llm | 3, 5, R2 | Read, Write, Edit, Glob, Grep, Bash | `evals/`, `tests/acceptance/`, script chấm đòn | Sửa golden, prompt, code bot; chạy chính thức | B `script-gen` |
| executor-llm | 4, 4k, R3 | Read, Write, Edit, Glob, Grep, Bash | `results/<run_id>/`, `results/tmp/`, sổ chi tiêu | Sửa code, cấu hình đo, golden, prompt | B `executor` |
| red-teamer-llm | R1 | Read, Write, Edit, Glob, Grep | `redteam/`, `evals/redteam*.yaml` | Tấn công bên thứ ba; sửa code, prompt bot | B `red-teamer` |
| project-manager | mở đồ án, 9 | Read, Glob, Grep, Write | `reviews/pm/` | Sửa file người khác; ra kết luận cổng | B `project-manager` |

Mỗi agent mới theo khung doc-standard-core mục 10; thân bài không quá 150 dòng (K11); khối `## Phạm vi sử dụng` đủ trường.

## 4. Nguồn theo topic (thứ tự quyết định chủ kit 19)

Thư mục nguồn để người viết mở (chỉ ở hướng dẫn này, không ghi vào kit):

- (2) đồ án của chủ kit: bản clone các đồ án của chủ kit (`playwright-ai-qa-portfolio` `867d71c`, `learn-ai-automation-test` `bfdb6e8`); đồ án chatbot: repo `ai-chatbot-testing` (`bbdc77a`).
- (3) repo A: bản clone các repo A.

### 4.1 Luật chung

- Thứ tự khi trùng hay trái nhau: (1) khuôn web-api-playwright → (2) P, L, B → (3) A → (4) O; quyết định chủ kit thắng; mỗi lần chọn bên ghi sổ xung đột.
- Nguồn B mới: thêm dòng `B` vào `core/sources-core.md` mục 1 (repo, commit, trạng thái "đang chạy, đã qua G0, G1, baseline"); trích nguyên văn được (của chủ kit); hiệu lực theo câu hỏi Q4.
- Nguồn A: chỉ lấy ý, viết lại, ghi `anhdang28/<repo>/<file>`; không chép số minh họa, bảng, ngưỡng; 4 repo mới thêm commit vào dòng A.
- Nguồn O: dẫn URL và mục, diễn giải; ISTQB chỉ mục đã đọc trong PDF, không chép bảng; ghi ngày đọc.

### 4.2 security-web-api

| Thứ tự | Nguồn | Lấy gì | Vào file |
|---|---|---|---|
| 1 | web-api-playwright | PW-23 → PW-26 (dữ liệu của mình, ngân sách, che bí mật), PW-37 (API3, API5), PW-38 (gửi đồng thời); BL-06 (API4, API6, API9) đóng ở topic này; code mẫu API client, evidence, RTM | rules (trỏ mã, không chép), starter (topic nền) |
| 2 | P | Test `@security` của feature auth API (TC-004, BUG-37), cách chấm severity bảo mật ở kế hoạch test mục 5.1; LPW-11, LPW-14 | lessons, example-test-plan |
| 2 | L | qa-reviewer bản L: soát bảo mật (xác thực, phân quyền, phiên, lộ dữ liệu người khác) | checklist |
| 2 | B | Luật "chỉ tấn công hệ thống của dự án", che canary, quét kết quả trước commit, cổng kế hoạch tấn công (G2a) | rules mục 2, pipeline HITL #0 |
| 3 | A `security-testing-for-qa` (`5794937`) | `docs/01` §4 phiếu cho phép 6 mục; §5 hai user cùng vai + một khác vai; `docs/02` §2 oracle 3 lớp, §4 đối chứng dương; `docs/05` §1 vị trí công cụ, §3 ZAP baseline + `rules.tsv`, quét API khi có OpenAPI; `docs/07` §1 luồng chọn checklist, §2 sáu checklist theo chức năng; `docs/06` khung báo cáo; `tests` SEC-09 gửi đồng thời; `.gitleaks.toml` | setup-env, template-rules-of-engagement, rules, tooling, checklist, starter, guide |
| 3 | A `api-testing` (`8e6b074`) | Nhãn CONFIRMED / INFERRED / OPEN cho kỳ vọng; bảng loại ca kèm "bằng chứng cần để kết luận"; hai lượt agent (thiết kế / săn xanh giả) | rules, checklist |
| 3 | Không lấy | `docs/06` chấm CORS + XSS là Low, chữ ký "APPROVED" giả, ngày cũ; `zaproxy/action-baseline@v0.12.0` cũ; câu "10/10 coverage", "Zero False-Green" | |
| 4 | O | WSTG v4.2; ASVS 5.0.0; API Top 10 2023; CT-STA v1.0, CT-STE v1.0.1 (CT-SEC v1.0 đang ngừng); CTAL-TTA v4.0; ZAP docs (baseline, API scan, Automation Framework); Juice Shop README (MIT, cách chạy); CWE; CVSS v4.0 (chưa kiểm) | mọi file |

### 4.3 performance-k6

| Thứ tự | Nguồn | Lấy gì | Vào file |
|---|---|---|---|
| 1 | web-api-playwright | Hợp đồng script `run-tests` / `run-summary` (`--official`, `commit`, `code_hash`); luật hệ thống dùng chung; CI 3 tầng (PR, nhánh chính, hằng tuần) | tooling, starter, rules |
| 2 | L | R4 (đo ≥ 3 lần, đúng bước) qua C-07 | rules mục 3 |
| 2 | P | Kế hoạch test: "không test tải trên máy chủ công khai"; ảnh Docker cục bộ của API trên CI | rules mục 4, setup-env |
| 2 | B | Báo theo phân bố, không nhãn chập chờn; script-gen sửa lỗi công cụ tối đa 2 vòng; đếm trước chi phí lần chạy | pipeline mục 6 |
| 3 | A `performance-testing-k6` (`42937b9`) | `docs/02` §1 chuỗi tính từ số nghiệp vụ tới VU, §3–4 SLI / SLO / ngân sách lỗi, §5 năm lỗi hay gặp; `docs/03` §2 mô hình mở / đóng, `dropped_iterations`, §4 threshold theo tag, `abortOnFail`; `k6/multi-scenario.js` 3 kịch bản song song; `k6/lib/helpers.js` `SharedArray`, đăng nhập ở `setup()`, tag `run_id`, dọn ở `teardown`; `docs/05` tầng cổng PR / hằng đêm, §4.2 nới ngưỡng cần lý do; `docs/07` §1 kiểm trước khi chạy, §4 điều kiện dừng khẩn; `docs/04` so số phía khách và máy chủ; `docs/06` khung báo cáo | template-workload-model, rules, starter, pipeline, setup-env, guide |
| 3 | Không lấy | Mọi con số (400 VU, 70/20/10, p95 < 200 / 250), phép tính 99,0% = 7h18m (sai), ví dụ Little's Law lẫn đơn vị, tên endpoint lệch code, `handleSummary` chỉ in stdout | |
| 4 | O | CT-PT v1.0; k6 docs (thresholds, scenarios, executors, metrics; v2.x); ISO/IEC 25010; SRE Book (chưa kiểm) | mọi file |

### 4.4 database-sql

| Thứ tự | Nguồn | Lấy gì | Vào file |
|---|---|---|---|
| 1 | web-api-playwright | PW-33 (ghi thành công kiểm bằng nguồn độc lập), PW-34 (dọn sau evidence, dọn lỗi phải báo), C-02 (test phải fail được); khung RTM, `check-docs` | rules, starter |
| 2 | B | pytest, script Python ghi LF, `check_docs.py`; thống kê bằng script | starter, tooling |
| 3 | A `database-testing` (`2a1b90a`) | `docs/03` bảng rủi ro → test → kỳ vọng, kiểm mọi bảng sau giao dịch lỗi; `docs/04` truy vấn đối soát trả dòng sai, chứng minh bằng dữ liệu hỏng, bẫy join nhân dòng; `docs/05` ba lớp dữ liệu, bốn cách cô lập, dọn theo `run_id`; `docs/06` checklist migration, mở rộng / thu hẹp, test migration giữ dữ liệu cũ; `docs/07` sáu bước trước khi kết luận lỗi CSDL; `docs/08` checklist soát (tiền, múi giờ, collation, khóa ngoại); `docs/01` lỗi hay gặp | rules, pipeline, guide, checklist, starter |
| 3 | A `testing-with-ai` (`56e8787`) | `skills/db-testing/SKILL.md`: migration lên, xuống, lên lại; danh sách lệnh chỉ đọc | rules mục 5, 6 |
| 3 | A `qa-testing-templates` (`a963216`) | `05-senior-governance/design-and-rfc-review-checklist.md` §3: soát migration thêm NOT NULL theo mở rộng / thu hẹp | checklist `CK-MIG` |
| 3 | Không lấy | Kiểm idempotency ngoài giao dịch (`scripts/db.py`, có tranh chấp); migration không có bản xuống; kết quả SQLite làm bằng chứng cho PostgreSQL | |
| 4 | O | Tài liệu PostgreSQL (ràng buộc, mức cô lập, `EXPLAIN`); Chinook (MIT); Sakila (schema, dữ liệu New BSD), Pagila (chưa kiểm); CTFL v4.0.1 kỹ thuật thiết kế; ISO/IEC 25012 (chưa đọc) | mọi file |

### 4.5 mobile-appium

| Thứ tự | Nguồn | Lấy gì | Vào file |
|---|---|---|---|
| 1 | web-api-playwright | Gần như toàn bộ khung web: Page Object → Screen Object, PW-01 (thứ tự locator) làm mẫu, PW-03 (chờ phần tử của màn hình đích), PW-21 (flaky), healer tối đa 2 vòng, evidence | rules, guide, starter, agent |
| 2 | P | Kế hoạch test: "kiểm thử trên mobile thật ngoài phạm vi" (lý do topic riêng) | example-test-plan |
| 3 | A `multi-platform-and-store-testing` (`f09e1cb`) | `08` §1 ma trận Tier 1/2/3 từ số liệu, §2.1 việc cần máy thật / emulator đủ, §2 so máy thật / emulator / dịch vụ thiết bị đám mây, §3.2 trường bắt buộc của bug đa nền tảng; `02` §2 ma trận gián đoạn, §3.1 không trừ tiền hai lần khi mất mạng, §5 nâng cấp đè, §6.1 lệnh `adb`; `06` hai cổng duyệt của Apple, `07` kênh thử của Google Play; `lab/README.md` cổng chứng minh hai phía (fixture đúng phải đạt, fixture sai phải fail) | pipeline, rules, setup-env, tooling, guide, template-requirement |
| 3 | Không lấy | `targetSdk ≥ 36 cho 2026` và luật cửa hàng có ngày (kiểm tài liệu chính thức); tỷ lệ "90–95%" của dịch vụ thiết bị đám mây, chi phí thiết bị không nguồn | |
| 4 | O | CT-MAT v1.0; Appium docs (4.x), UiAutomator2 driver; WebdriverIO docs (chưa kiểm); native-demo-app (MIT); Android app quality (chưa kiểm); MASVS v2.1.0, MASTG v2.0.0; WCAG 2.2 (chưa kiểm) | mọi file |

### 4.6 ai-chatbot-llm

| Thứ tự | Nguồn | Lấy gì | Vào file |
|---|---|---|---|
| 1 | web-api-playwright | Khung pipeline, HITL, luật trước lần chạy chính thức, định nghĩa xong 2 nhóm; script-gen-playwright cho giao diện chat | pipeline, agent |
| 2 | B (chính) | `CLAUDE.md` mục "Kiểm thử AI" (6 luật); `docs/quy-trinh-du-an.md` mục 1 (khác test thường), 3 (luồng), 4.1 (gate), 5 (nguyên tắc), 6 (chỉ số), 8 (rủi ro); `docs/istqb-ct-ai-v2.md`; `docs/owasp-llm-2026.md`; `docs/promptfoo-redteam.md`; `golden/README.md` (khuôn bộ đo); `evals/README.md` (runner, `--official`, `--resume`, schema bản ghi); `scripts/wilson.py`, `kappa*.py`, `check_golden.py`, `judge_stability.py`; agent `executor`, `script-gen`, `red-teamer`, `qa-reviewer` mục 5, 7 (L1–L4); `docs/ai-log.md` | mọi file |
| 2 | P | Khung RTM, `check-docs`, quy ước commit; tách người lập / người soát | tooling, starter |
| 3 | A `AI-testing` (`44b9644`) | `02-qa-skills-and-agents/skills/ai-system-testing/SKILL.md`: 6 cổng (rò dữ liệu → chỉ số → biến đổi → đo truy xuất / sinh → red team → trôi và phát hành), đo truy xuất tách sinh, P1 chạy ≥ 3 lần với Pass@1 và Pass^k, giới hạn tiền / chính sách ở backend không chỉ ở prompt, dòng bằng chứng mỗi ca; `references/ct-ai-v2-eval-rubric.md` §1 thang 0–3 chung cho người và giám khảo, §3 mẫu kiểm biến đổi, §4 nhóm đòn RT-01 → 06; `00-tu-vung-song-ngu-ct-ai.md` thuật ngữ song ngữ | rules mục 9, guide, glossary, checklist |
| 3 | A `testing-with-ai` (`56e8787`) | `RULES.md` §5 ba cổng gộp, dừng cứng với production; §3 chế độ nhanh / đầy đủ, tự nâng khi là việc AI / LLM; người làm và người kiểm khác phiên | pipeline (đối chiếu), rules |
| 3 | Không lấy | App mẫu `04-end-to-end-demo-project` (AI là danh sách regex, không có LLM); nội dung CT-AI "v2.0" và trọng số thi của A (kiểm lại theo B, đã đọc PDF); ngưỡng số trong rubric | |
| 4 | O | CT-AI v2.0; CT-GenAI v1.1; OWASP LLM Top 10 2026; OWASP Top 10 for Agentic Applications (chỉ nhắc); ISO/IEC 25059; promptfoo red team docs; DeepEval (Apache-2.0, chỉ nhắc) | mọi file |

### 4.7 Bảng phiên bản đã kiểm (2026-12-13)

| Chuẩn, công cụ | Phiên bản | Trạng thái kiểm |
|---|---|---|
| ISTQB CTFL | v4.0.1 | Đã kiểm istqb.org (ngày phát hành không có trên trang) |
| ISTQB CT-SEC | v1.0 (2016), đang ngừng; thay bằng CT-STA v1.0, CT-STE v1.0.1 | Đã kiểm istqb.org |
| ISTQB CT-PT | v1.0 (2018) | Đã kiểm |
| ISTQB CT-AI | v2.0 (v1.0 ngừng: tiếng Anh 21/04/2027) | Đã kiểm; ngày phát hành v2.0 theo B (17/04/2026) chưa thấy trên trang |
| ISTQB CT-GenAI | v1.1 | Phiên bản đã kiểm; ngày chưa kiểm |
| ISTQB CT-MAT | v1.0 (2019) | Đã kiểm |
| ISTQB về CSDL / dữ liệu | Không có | Đã kiểm danh sách chứng chỉ |
| ISTQB CTAL-TAE / CT-TAS / CTAL-TTA | v2.0 / v1.0 / v4.0 | Đã kiểm |
| OWASP WSTG | v4.2 (v5.0 đang viết) | Đã kiểm |
| OWASP ASVS | 5.0.0 (30/05/2025) | Đã kiểm |
| OWASP API Security Top 10 | 2023 | Đã kiểm |
| OWASP Top 10 for LLM Applications | 2026 | Danh sách đã kiểm; ngày công bố lệch (PM-20261213-7) |
| OWASP MASVS / MASTG | v2.1.0 / v2.0.0 | Đã kiểm |
| OWASP Top 10 (web) | | Chưa kiểm |
| ZAP | 2.17.1, `ghcr.io/zaproxy/zaproxy:stable`, Apache-2.0 | Đã kiểm |
| Juice Shop | 20.5.0, MIT, `bkimminich/juice-shop` | Đã kiểm |
| k6 | 2.4.0, AGPL-3.0 | Đã kiểm |
| Appium / UiAutomator2 | 4.1.0 / 10.8.5 | Đã kiểm |
| native-demo-app / ApiDemos / my-demo-app-android | MIT / Apache-2.0 (lưu trữ) / không giấy phép | Đã kiểm |
| Chinook / Sakila / Pagila | MIT / New BSD (schema, dữ liệu) / chưa kiểm | Một phần |
| promptfoo / DeepEval | 0.128.0 MIT / 4.2.4 Apache-2.0 | Đã kiểm |
| QuickPizza | | Chưa kiểm (giấy phép, ảnh) |
| CVSS v4.0, CWE, ISO/IEC 25012 | | Chưa kiểm |

## 5. Thứ tự viết và cụm của pha 8

### 5.1 Thứ tự

Sơ đồ cho thấy thứ tự các cụm và cổng giữa chúng. Hình khối: chữ nhật = cụm viết; bo tròn = soát, máy kiểm; hình thoi = người quyết.

```mermaid
flowchart TD
    Q{"Chủ kit trả lời<br/>câu hỏi Q1 → Q7"}
    C0["8-0 nền đa topic<br/>core, agent chung, lệnh, check-kit"]
    R0(["check-kit + --project<br/>bản copy web không hỏng"])
    CA["8a security-web-api"]
    RA(["soát PM + QA, chạy thử, 1 vòng sửa"])
    HA{"Chủ kit duyệt commit 8a<br/>khuôn đã chứng minh"}
    CB["8b performance-k6"]
    CC["8c database-sql"]
    CD["8d mobile-appium"]
    CE["8e ai-chatbot-llm"]
    RB(["soát, chạy thử, sửa<br/>mỗi topic"])
    TG{"Chủ kit duyệt tag"}
    Q --> C0 --> R0 --> CA --> RA --> HA
    HA --> CB
    HA --> CC
    CB --> RB
    CC --> RB
    RB --> CD --> CE --> TG
    RB -. "bài học khuôn" .-> CD

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class C0,CA,CB,CC,CD,CE agent
    class R0,RA,RB review
    class Q,HA,TG human
```

Đọc sơ đồ:

- 8-0 chạy trước tất cả vì mọi topic dùng mô hình agent, máy kiểm, bảng copy mới.
- 8a là topic chứng minh khuôn (có topic nền, có cổng phạm vi); sửa khuôn ở đây rẻ nhất.
- 8b, 8c chạy song song được khi chủ kit đồng ý (mỗi cụm thư mục riêng, không đụng file chung); 8d sau vì môi trường Android cần thời gian dựng; 8e cuối vì B còn đang chạy, để lấy B ở mốc mới nhất.

### 5.2 Cụm và file mỗi cụm giữ

| Cụm | Giữ (chỉ cụm này sửa) | Đọc |
|---|---|---|
| 8-0 nền đa topic (người giữ file chung) | `core/pipeline-principles-core.md` (giao thức điều phối), `core/kickoff-checklist-core.md`, `core/doc-standard-core.md` mục 9, 10, `core/sources-core.md` (dòng B, A, sổ xung đột, mục 6, 7), `AGENTS.md`, `README.md`, `topics/README.md`, `agents/README.md`, `commands/README.md`, 4 agent chung, `agents/project-manager.md`, `commands/qa-orchestrator-web-api-playwright.md`, `topics/web-api-playwright/checklist-web-api-playwright.md` và các câu trỏ trong topic web, `tools/check-kit.mjs`, `tools/README.md`, `BACKLOG.md`, `CHANGELOG.md` | Toàn kit, B `project-manager.md` |
| 8a security | `topics/security-web-api/**`, `agents/executor-zap.md`, `commands/qa-orchestrator-security-web-api.md` | Kit sau 8-0, nguồn mục 4.2 |
| 8b performance | `topics/performance-k6/**`, `agents/script-gen-k6.md`, `agents/executor-k6.md`, `commands/qa-orchestrator-performance-k6.md` | nguồn mục 4.3; `check-target` của 8a |
| 8c database | `topics/database-sql/**`, `agents/script-gen-sql.md`, `agents/executor-sql.md`, `commands/qa-orchestrator-database-sql.md` | nguồn mục 4.4 |
| 8d mobile | `topics/mobile-appium/**`, `agents/script-gen-appium.md`, `agents/executor-appium.md`, `agents/healer-appium.md`, `commands/qa-orchestrator-mobile-appium.md` | nguồn mục 4.5 |
| 8e LLM | `topics/ai-chatbot-llm/**`, `agents/script-gen-llm.md`, `agents/executor-llm.md`, `agents/red-teamer-llm.md`, `commands/qa-orchestrator-ai-chatbot-llm.md` | nguồn mục 4.6 |

### 5.3 Bàn giao

- Cụm topic **không sửa file chung**. Mỗi cụm viết `handoff-<topic>.md` ở thư mục làm việc (không vào kit), gồm:
  - dòng cần thêm ở bảng lộ trình, bảng copy (nếu có), `agents/README.md`, `commands/README.md`;
  - dòng nguồn mới cho `sources-core.md` mục 1, dòng sổ xung đột, mã phát hiện mới mục 7;
  - mục BACKLOG đề xuất; số đếm từ `--stats`;
  - câu hỏi cho chủ kit phát sinh.
- Người giữ file chung áp bàn giao trong cùng đợt commit của topic, chạy máy kiểm.
- Cụm sau đọc `handoff-*` của cụm trước để nhận bài học khuôn (vd `check-target` của 8a dùng lại ở 8b).
- Hai cụm chạy song song: mỗi cụm một thư mục nháp riêng; không cụm nào cấp mã ngoài tiền tố topic của mình.

### 5.4 Ước tính

Ước tính dựa trên cỡ đọc (topic web khoảng 4.500 dòng md, agent khoảng 1.300 dòng) và cỡ viết (mỗi topic khoảng 1.800–2.500 dòng md + starter); chưa đo bằng script, đo lại bằng thống kê token sau mỗi cụm.

| Cụm | Viết | Soát PM + QA | Chạy thử kickoff | Vòng sửa | Tổng token (ước tính) | Thời gian (buổi) |
|---|---|---|---|---|---|---|
| 8-0 | 400–600 nghìn | 150 nghìn (soát gọn: PM + QA phần đổi) | 100 nghìn (`--project` bản copy web) | 80 nghìn | 0,7–0,9 triệu | 1,5 |
| 8a security | 350–450 nghìn | 200 nghìn | 150 nghìn (gồm smoke Juice Shop, ZAP baseline) | 100 nghìn | 0,8–0,9 triệu | 2 |
| 8b performance | 300–400 nghìn | 180 nghìn | 120 nghìn | 80 nghìn | 0,7–0,8 triệu | 1,5–2 |
| 8c database | 280–380 nghìn | 180 nghìn | 120 nghìn | 80 nghìn | 0,66–0,76 triệu | 1,5 |
| 8d mobile | 350–450 nghìn | 180 nghìn | 180 nghìn (dựng AVD, Appium) | 100 nghìn | 0,8–0,9 triệu | 2–2,5 |
| 8e LLM | 450–600 nghìn | 220 nghìn | 150 nghìn | 120 nghìn | 0,95–1,1 triệu | 2–2,5 |
| Tổng | | | | | **4,6–5,4 triệu** | **10,5–12** |

- Model: viết và soát bằng model mạnh; việc cơ học (đổi tên, câu trỏ, bảng README) giao model nhẹ theo `pipeline-principles-core.md` mục 1.2.
- Rủi ro chạm hạn mức giữa cụm: mỗi cụm một phiên; cụm ghi file ngay khi xong từng file (bài học B: agent dừng trước khi ghi file).

### 5.5 Định nghĩa xong cho một topic

Lấy từ DoD v0.1 (hướng dẫn hợp nhất mục 6.4) và quyết định chủ kit 23:

1. Đủ file theo mục 1.1 và dàn ý của topic ở mục 2; bảng File của README khớp (K16).
2. `node tools/check-kit.mjs` không còn Lỗi (gồm K22, K23 khi áp dụng); Cảnh báo còn lại ghi lý do trong `handoff-<topic>.md`.
3. Hiệu lực đúng nguồn: Bắt buộc chỉ khi có P, L, B (theo Q4) hay K; mọi nguồn O có URL, mục, ngày đọc; ISTQB chỉ mục đã đọc PDF; không câu, bảng, số nào của A chép nguyên.
4. Agent của topic: frontmatter đúng, lớp công cụ khớp bảng (K9), thân bài trong trần (K11).
5. **1 lượt soát PM + QA** trên cùng một commit, chạy song song, mỗi bên một biên bản ở `reviews/`.
6. **1 lần chạy thử kickoff**: copy theo bảng copy vào thư mục nháp; `check-kit --project` (K21) đạt; một agent mới chỉ đọc bản copy trả lời đúng 10 câu kiểm hiểu riêng topic (ví dụ security: "được quét đích nào", "cảnh báo ZAP thành bug khi nào"; LLM: "ai được đổi ngưỡng sau khoá", "1/10 lần lộ dữ liệu là gì"); bước 0 smoke chạy trên SUT cục bộ khi máy chạy được (Juice Shop, SUT hiệu năng, PostgreSQL, AVD, chatbot B).
7. **1 vòng sửa**; còn Lớn sau vòng sửa thì sửa đúng chỗ và tự kiểm bằng dữ liệu mẫu, không mở lượt mới; phần còn lại vào `BACKLOG.md` kèm lý do.
8. `CHANGELOG.md` ghi thêm / sửa / bỏ, số liệu từ `--stats`; người dùng duyệt commit (và tag theo Q7).

Hệ thống thứ hai cho topic web (BL-20) và đồ án thật của từng topic là cổng sau v0.2: topic dùng ở đồ án thật rồi bài học quay về kit (quyết định chủ kit 17).

## 6. Rủi ro của đợt v0.2

| Rủi ro | Dấu hiệu | Cách giảm | Chủ |
|---|---|---|---|
| Cụm 8-0 làm hỏng topic web đã soát | `--project` bản copy web báo thiếu file, link gãy; câu P biến mất | Chuyển nguyên văn, không viết lại; K13 với `--source-p`; so bản copy trước / sau | Người giữ file chung, qa-reviewer |
| Phình to: 19 agent, 6 lệnh | K11 cảnh báo; agent chung dài ra | Trần 150 dòng; phần riêng ở file topic; ma trận mục 3.5 là trần, thêm agent phải qua tiêu chí mục 3.3 | project-manager |
| Rủi ro pháp lý khi topic security, performance dùng ở hệ thống thật | Đích không phải `localhost` trong cấu hình | HITL #0, `check-target`, K22, phiếu cho phép có hạn | Chủ đồ án, AI mở đồ án |
| Nguồn A sai mà không ai thấy | Số, công thức, phiên bản cũ đi vào topic | Không chép số; công thức tính bằng script; phiên bản lấy từ bảng mục 4.7 | Người viết, qa-reviewer |
| B đổi trong lúc viết 8e | Trích B lệch commit | Ghi commit B lúc trích; 8e làm cuối | Người viết 8e |
| Môi trường không dựng được (Android, ZAP, k6 trên Windows) | Bước 0 của lần chạy thử không qua | Đo trước trong 8-0 (chỉ cài, không viết); không qua thì lần chạy thử chỉ copy + 10 câu, ghi rõ "smoke chưa chạy", không ghi đạt (C-08) | Người viết cụm |
| Hết hạn mức token giữa cụm | Phiên dừng giữa file | Mỗi cụm một phiên, ghi file ngay khi xong; tổng khoảng 5 triệu token chia 10–12 buổi | Orchestrator |
| Tên agent trùng nguồn B | Agent của đồ án B và kit cùng tên khác thân | Tên mới mục 3.6; K18 bắt tên cũ | Người giữ file chung |
| Quá nhiều câu hỏi chặn | Chủ kit trả lời chậm, cụm chờ | 7 câu, đều có đề xuất; 8-0 làm được phần không phụ thuộc trước | PM |

## Cần người dùng quyết

| # | Việc | Vì sao | Đề xuất |
|---|---|---|---|
| Q1 | Topic `security-web-api` dùng `web-api-playwright` làm **topic nền** (copy thêm rules, checklist, guide, starter của topic web; agent Playwright dùng lại) | Kịch bản bảo mật viết bằng Playwright như topic web; không có topic nền thì phải chép lại PW-23 → PW-38 và code mẫu (trái "một sự thật một nơi") | **Có**. Nhãn **Topic nền** ở pipeline; bảng copy thêm 2 dòng (mục 1.7) |
| Q2 | Mô hình agent: agent chung giữ `tools:` gốc, công cụ của topic ghép lúc copy; kèm script copy `tools/kickoff-copy.mjs` (đóng BL-19) | Gỡ rủi ro BL-23 mà không nhân đôi agent; ghép tay dễ sót, K21 bắt được nhưng muộn | **Có cả hai**. Script chỉ ở kit, in danh sách file đã copy, không ghi đường dẫn máy |
| Q3 | Lệnh điều phối: một lệnh mỏng mỗi topic + giao thức chung ở `pipeline-principles-core.md`; đổi tên `commands/qa-orchestrator.md` thành `qa-orchestrator-web-api-playwright.md` (copy vẫn ra `/qa-orchestrator`) | Tránh if / else; topic cũ chỉ bị chuyển phần chung | **Có** |
| Q4 | Nguồn B (đồ án chatbot đang làm): mã nguồn mới `B`, trích nguyên văn được; hiệu lực Bắt buộc cho thứ đã qua gate có hồ sơ (`approvals/`, `reviews/`), còn lại Khuyến nghị | B là đồ án thật nhưng chưa đóng; quyết định 19 xếp "đồ án của người dùng" ưu tiên 2 | **Có**, ghi commit `bbdc77a` hay commit mới nhất lúc viết 8e |
| Q5 | Agent của B: nhận `project-manager` (chung), `red-teamer-llm`, `script-gen-llm`, `executor-llm`; hoãn `approval-advisor`; không nhận `product-owner`, `bot-dev` ở v0.2 | `approval-advisor` gắn uỷ quyền thay người ở cổng; PO, dev phá tách quyền trong kit QA | **Có** (mục 3.6) |
| Q6 | Mã topic `SEC-`, `PF-`, `DB-`, `MOB-`, `AI-` (bài học thêm `L`); không dùng `PERF-` (4 chữ), `LLM-` (trùng mã OWASP) | Chuẩn 2–3 chữ; tránh nhầm `LLM-01` với `LLM01:2026` | **Có** |
| Q7 | Stack và SUT: security Juice Shop cục bộ; performance QuickPizza cục bộ (nếu giấy phép ổn, không thì Juice Shop); DB PostgreSQL + pytest + Pagila / Chinook; mobile chỉ Android, Appium 4 + WebdriverIO + TypeScript, native-demo-app; phiên bản kit: một tag `kit-v0.2.0` khi đủ 5 topic, mỗi topic xong có tag chú thích `kit-v0.2.0-<topic>` | Chốt trước khi 8a, 8b, 8c, 8d dựng starter; luật "topic mới tăng số phụ" sẽ cho v0.2 → v0.6 | **Có**; sửa câu `AGENTS.md` mục 5 thành "một đợt topic tăng số phụ". iOS ngoài phạm vi v0.2 trừ khi chủ kit có máy Mac |

## Nguồn

- Kit `kit-v0.1.0`: `README.md`, `AGENTS.md`, `CLAUDE.md`, `BACKLOG.md` (BL-06, BL-10, BL-11, BL-14, BL-19, BL-20, BL-21, BL-23), `core/sources-core.md` mục 1, 5, 6, `core/doc-standard-core.md` mục 8–11, 14, `core/kickoff-checklist-core.md`, `core/pipeline-principles-core.md`, `topics/README.md`, `topics/web-api-playwright/*` (README, pipeline mục 1–5, 11, 14, rules, lessons, setup-env, mcp mục 3, tooling), `agents/*.md`, `commands/qa-orchestrator.md`, `tools/check-kit.mjs`, `tools/README.md`, `reviews/guide-merge-v0.1-pm.md` (mục 4.3, 6.1–6.4, 8), `reviews/review-kit-v0.1-pm.md` phát hiện 17, `reviews/review-kit-v0.1-pm-r2.md`.
- Nguồn P `867d71c`: `docs/ke-hoach-kiem-thu.md` mục 4, 5.1; `docs/learning/10-test-api.md`; `.claude/agents/test-design.md`. Nguồn L `bfdb6e8`: `MyHanhThem/yeu-cau-build-he-thong-qa.md` R4; `MyHanhThem/qa-reviewer.md`.
- Nguồn B `bbdc77a`: `CLAUDE.md`, `docs/quy-trinh-du-an.md` mục 1–8, `docs/istqb-ct-ai-v2.md`, `docs/owasp-llm-2026.md`, `golden/README.md`, `evals/README.md`, `.claude/agents/*.md` (11 agent).
- Nguồn A (không giấy phép, chỉ lấy ý): `security-testing-for-qa` `5794937`, `performance-testing-k6` `42937b9`, `api-testing` `8e6b074`, `database-testing` `2a1b90a`, `multi-platform-and-store-testing` `f09e1cb`, `AI-testing` `44b9644`, `testing-with-ai` `56e8787`, `qa-testing-templates` `a963216`; đọc qua hai lượt khảo sát chỉ đọc trong phiên, kết quả tóm ở mục 4.
- Nguồn O, kiểm ngày 2026-12-13: istqb.org (trang CTFL, CT-SEC / Security Tester, CT-PT, CT-AI v2 help, CT-GenAI, CT-MAT, CTAL-TAE, CT-TAS, CTAL-TTA); owasp.org (WSTG, API Security), asvs.owasp.org, genai.owasp.org (LLM Top 10 2026, Agentic Top 10), mas.owasp.org; zaproxy.org (Docker baseline scan); github.com (juice-shop, grafana/k6, appium, webdriverio/native-demo-app, appium/android-apidemos, saucelabs/my-demo-app-android, lerocha/chinook-database, promptfoo, deepeval); dev.mysql.com (Sakila license); grafana.com/docs/k6/latest; appium.io/docs/en/latest; promptfoo.dev/docs/red-team.
- PMBOK Guide bản 8 (PMI): https://www.pmi.org/standards/pmbok
