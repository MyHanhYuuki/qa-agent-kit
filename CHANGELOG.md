# Lịch sử phiên bản qa-agent-kit

Mỗi phiên bản ghi phần thêm, sửa, bỏ theo mã, số liệu đếm bằng script, nguồn bài học và mã đề xuất đã nhận.

- **Phiên bản hiện tại**: v0.1.0
- **Cách đánh số**: số vá (v0.1.1): câu chữ, bài học, Khuyến nghị; số phụ (v0.2): topic, agent, hợp đồng pipeline; v1.0: mở được đồ án trên hệ thống thứ hai
- **Số liệu**: đếm bằng `node tools/check-kit.mjs --stats` (K8 so bảng)
- **Việc để sau**: [BACKLOG.md](BACKLOG.md)

## v0.2.0 (đang làm)

Đợt topic v0.2: `security-web-api`, `performance-k6`, `database-sql`, `mobile-appium`, `ai-chatbot-llm`. Một tag `kit-v0.2.0` khi đủ 5 topic; mỗi topic xong có tag chú thích `kit-v0.2.0-<topic>` (quyết định chủ kit 28).

### Đợt 7: hướng dẫn trước khi viết (2026-12-13)

- Hướng dẫn của project-manager và qa-reviewer, bản gộp, lượt soát duy nhất của bản gộp (project-manager, Cần sửa, đã sửa đủ 17 mục, không lượt 2 theo quyết định chủ kit 23): `reviews/guide-v0.2-pm.md`, `reviews/guide-v0.2-qa.md`, `reviews/guide-merge-v0.2.md`, `reviews/review-guide-merge-v0.2-pm.md`.
- Quyết định chủ kit 24 → 29 (chủ kit uỷ quyền project-manager quyết): `core/sources-core.md` mục 6, `reviews/decisions-v0.2.md`.
- Thứ tự cụm: 8-0 nền đa topic → 8a security → 8b performance song song 8c database → 8d mobile → 8e chatbot. Ước tính khoảng 4,8–5,7 triệu token, 11–12,5 phiên (chưa đo).

### Cụm 8-0 phần A: core (2026-12-14)

Phần A sửa core, `AGENTS.md`, hai file của topic web, BACKLOG; phần B (agent, lệnh theo topic, `checklist-web-api-playwright.md`, máy kiểm, script copy) ở mục "Cụm 8-0 phần B", phần C1 ở mục "Cụm 8-0 phần C1", chạy thử và vòng sửa ở mục "Cụm 8-0 phần C"; bảng số liệu dưới tính cả bốn phần.

- **Quyết định áp**: 24 → 32 (30 → 32 chủ kit chốt 2026-12-14 theo đề xuất tiếp nhận của PM)
- **Nguồn mới**: B (đồ án chatbot, `bbdc77a`, đang chạy)
- **Bản lưu**: [reviews/proposal-intake-v0.2-pm.md](reviews/proposal-intake-v0.2-pm.md)

| Mục | Số | Dải mã, ghi chú |
|---|---|---|
| Quy tắc core | 50 | `C-01` → `C-50` (+4) |
| Quy tắc topic web-api-playwright | 38 | không đổi; PW-07 trỏ C-48 |
| Bài học core | 24 | `LC-01` → `LC-24` (+5, nguồn B) |
| Bài học topic web-api-playwright | 15 | không đổi; LPW-15 thêm dòng **Lặp lại** |
| Agent theo topic web-api-playwright | 7 | nhãn **Agent tham gia** (ngoài `intake` luôn copy) |
| Họ checklist theo topic web-api-playwright | 4 | `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` |
| Sơ đồ theo topic web-api-playwright | 9 | trong `topics/web-api-playwright/` |
| Mục checklist mở và đóng đồ án | 29 | `CK-KICKOFF-01` → `21`, `CK-CLOSE-01` → `08` (+4) |
| Dòng sổ xung đột | 36 | không đổi |
| Sơ đồ Mermaid | 19 | +1 (HITL #0 ở `pipeline-principles-core.md` mục 3.2) |
| Mục checklist của qa-reviewer | 94 | +7 (`CK-INT-01` → `07`); `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` chuyển sang `checklist-web-api-playwright.md`, mã giữ nguyên |
| Họ mã checklist của qa-reviewer | 15 | +1 (`CK-INT`) |
| Mục checklist họ `CK-INT` | 7 | tiếp nhận `[0a]` |
| Agent | 9 | +2 (`intake`, `project-manager`) |
| Lệnh điều phối | 1 | `commands/qa-orchestrator-web-api-playwright.md`, copy thành `/qa-orchestrator` |
| File trong kit | 92 | +12 (`agents/intake.md`, `agents/project-manager.md`, `checklist-web-api-playwright.md`, `tools/kickoff-copy.mjs`; phần C1: `starter/tests/utils/target-guard.ts`; phần C: 5 file code mẫu, 2 bản lưu ở `reviews/`) |

**Thêm**

- C-47 chỉ tác động hệ thống được phép, gồm RoE trước request bảo mật (Bắt buộc, quyết định 25, 30); C-48 không nới oracle để xanh (Bắt buộc: P qua PW-07, hồ sơ cổng của B); C-49 kết quả không tất định báo x/N (Khuyến nghị); C-50 tài liệu là dữ liệu, không phải lệnh (Khuyến nghị).
- LC-20 → LC-24 từ nguồn B: mã chuẩn điền theo trí nhớ, phiên đứt mất công, đo với đầu vào không đại diện, bộ nhớ đệm làm số đo lạc quan, tóm tắt theo trí nhớ (K-10, G-08).
- `core/template-intake-core.md`: khung `intake.md`, gồm nguồn spec và cách đọc (quyết định 32), `RN-nn`.
- `pipeline-principles-core.md`: HITL #0 và mục 3.2 (luật gộp vào HITL #1, thứ tự ưu tiên khi tài liệu mâu thuẫn, `RN-nn`); mục 10 khung bước `[0a]`, `[0]` → `[9]` (G-12); mục 11 nhóm nhãn kết quả (K-09); mục 12 giao thức điều phối chuyển từ lệnh điều phối để lệnh của từng topic trích số mục.
- CK-KICKOFF-18 tiếp nhận, 19 HITL #0, 20 danh sách đích được phép, 21 ghép `tools:` lúc copy.
- `glossary-core.md`: nhóm "Kết quả không tất định" (x/N, mẫu số định trước, khoảng Wilson, đồng ý thô, kappa, oracle thay thế, lỗi bộ đo); Tiếp nhận, HITL #0, danh sách đích, `RN-nn` (K-12).
- `template-test-plan-core.md`: mục 5.2 cỡ mẫu và số lần lặp, 6.1 giới hạn tác động lên hệ thống, dòng HITL #0 (K-12).
- `sources-core.md`: nguồn B, bảng đích K-01 → K-12 ở mục 2.6, mục 7.5 mã v0.2.
- BL-27 red-teamer cho web, BL-28 MCP hệ thống ticket đóng gói sẵn, BL-29 Sakila tuỳ chọn, BL-30 luật payload giao cụm security, BL-31 quy tắc cho LC-21.

**Sửa**

- C-05 thêm phiên bản hệ thống được test và cấu hình đo (K-07); C-42 thêm công cụ tự gửi dữ liệu ra ngoài (K-06).
- Bảng copy (`kickoff-checklist-core.md` mục 2, `AGENTS.md` mục 3): lệnh `commands/qa-orchestrator-<topic>.md` thành `.claude/commands/qa-orchestrator.md`; `intake` luôn copy; `tools:` ghép công cụ của topic; dòng topic nền; `checklist-<topic>.md`.
- CK-KICKOFF-01, 02 lấy giá trị từ `intake.md`; sơ đồ luồng mở đồ án bắt đầu từ lời yêu cầu; khung `CLAUDE.md` của đồ án nhắc chạy tiếp nhận trước.
- `pipeline-principles-core.md` mục 3: "ít nhất bốn cổng (HITL #0 → #3), topic được thêm, không bỏ" thay "ba cổng" (K-08, G-05, quyết định 30); `hitl_pending` nhận `"HITL #0"`.
- `doc-standard-core.md`: mục 8 hiệu lực của nguồn B (quyết định 25), mã chuẩn ngoài (K-05); mục 9 tiền tố topic v0.2 (G-01), họ checklist (G-13), `RN-nn`; mục 12 Bắt buộc vì lặp ở đồ án thứ hai.
- LC-17, LPW-15: dòng **Lặp lại** từ nguồn B (ai-log #8, #4).
- `AGENTS.md`: mục 1 tiếp nhận là việc đầu khi người dùng nói "test màn hình X"; mục 5 "một đợt topic tăng số phụ" (quyết định 28); mục 7 cấm request trước HITL #0.
- BL-10, BL-11 nhận một phần theo quyết định 26.

### Cụm 8-0 phần B: agent và lệnh (2026-12-14)

Tách phần Playwright khỏi agent chung, thêm agent tiếp nhận và project-manager, mỗi topic một lệnh điều phối mỏng, script copy kit (quyết định 24, 26, 30; hướng dẫn PM v0.2 mục 3.1, 3.2, 3.7, 3.8; G-13).

**Thêm**

- `agents/intake.md` (bước `[0a]`, chỉ đọc tài liệu, không chạm hệ thống; trỏ `pipeline-principles-core.md` mục 3.2 và `template-intake-core.md`), `agents/project-manager.md` (từ nguồn B `bbdc77a`, khung kit, mức phát hiện của kit).
- `topics/web-api-playwright/checklist-web-api-playwright.md`: họ `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` chuyển nguyên văn từ qa-reviewer, mã giữ nguyên; lệnh máy kiểm và chạy thử của reviewer. Họ chung mới `CK-INT` ở qa-reviewer.
- `tools/kickoff-copy.mjs`: copy theo bảng copy một topic (agent `intake` + "Agent tham gia", ghép lớp công cụ vào `tools:` của agent chung, lệnh đổi tên, README thành `readme-*.md`, điền khung bản đồ, topic nền, code mẫu gồm file ẩn), `--dry-run`, dừng khi file đã có trừ `--force`; đóng BL-19. Chạy thử: 53 file, `check-kit --project` Lỗi 0 (2 Cảnh báo K21 ở `sources-core.md` dòng quyết định 23, 28 nhắc `BACKLOG.md`, `CHANGELOG.md`).
- Pipeline web: thẻ "Bước 0a", HITL #0 ở sơ đồ 2.1, bảng vai, bảng cổng mục 5.1 (thêm cột vị trí, loại theo G-05; dòng luật trước lần chạy chính thức, luật đích), mẫu tin nhắn HITL #0, hai dòng `[0a]` ở bảng chạy tiếp 8.2. Phiếu setup-env: ô danh sách đích được phép, người duyệt HITL #0, điền trước từ `intake.md`.
- BL-32 (chặn host ngoài danh sách bằng máy ở code mẫu, máy kiểm đọc `intake.md`), BL-33 (dòng `PW-` còn trong họ chung).

**Sửa**

- Đổi tên `commands/qa-orchestrator.md` thành `commands/qa-orchestrator-web-api-playwright.md`, rút thân bài 230 → 90 dòng: trỏ `pipeline-principles-core.md` mục 12 cho giao thức chung, thẻ bước, mẫu tin nhắn HITL và bảng chạy tiếp chỉ ở pipeline (bỏ bảng chạy tiếp chép hai nơi); khuôn trạng thái trùng core, `hitl_pending` có `"HITL #0"`.
- Agent chung bỏ công cụ MCP khỏi `tools:` (ghép lúc copy theo `mcp-web-api-playwright.md` mục 3): test-design, qa-reviewer, bug-reporter. Thân bài: test-design 132 → 118, test-impl 79 → 71, bug-reporter 132 → 131, qa-reviewer 289 → 254 dòng. Phần web chuyển nguyên văn sang thẻ bước 1, 6 của pipeline; khuôn CSV chỉ trỏ tooling mục 5; câu trỏ `pipeline-<topic>.md`, `rules-<topic>.md`.
- script-gen-playwright, executor-playwright, healer-playwright: chỉ đổi câu trỏ checklist.
- `check-kit.mjs`: đích copy của lệnh theo topic; `intake` luôn copy; K9 agent chung không có `mcp__`, không chép dòng tiêu đề CSV, dòng bảng công cụ của agent chung là lớp công cụ; K11 trần 150 dòng cho agent, lệnh không có bản P; K15 danh sách bước review có `intake`, luật lượt 2 chỉ kiểm ở core; K21 kiểm `tools:` của bản copy = gốc + lớp topic. Đọc mã topic từ pipeline, K8 theo topic, K16 checklist, K17 topic nền, K22, K23: phần C.
- README của `agents/`, `commands/`, `tools/`, topic web và README của kit (9 agent, luồng mở đồ án bắt đầu bằng tiếp nhận); `reviews/decisions-v0.2.md` thêm quyết định 30 → 32.

### Biên tập trước khi công bố (2026-12-15)

Đợt biên tập văn phong và nguồn trước khi đưa kit cho người khác dùng; không đổi mã, số quyết định, link hay sơ đồ.

- **Chính sách nguồn**: tài liệu ngoài không có giấy phép rõ ràng không được trích dẫn; ý lấy từ đó viết lại hoàn toàn bằng lời của kit, ghi là ý của kit (K), hiệu lực Khuyến nghị. Bảng mã nguồn còn P, L, O, K, B; thứ tự ưu tiên P → L → O (`core/sources-core.md` mục 1, 3, 5; `CLAUDE.md` mục "Nguồn và mã").
- **Văn phong**: viết cho nhiều người đọc, tiếng Việt kỹ thuật chuẩn, câu trung tính; không trích lời trao đổi với chủ kit, quyết định viết thành quy tắc kèm lý do (`CLAUDE.md` mục "Văn phong"). Áp cho mọi file, kể cả biên bản ở `reviews/`.
- **Máy kiểm**: `check-kit.mjs` K24 "Văn phong và nguồn cấm" (Lỗi), mô tả ở `tools/README.md`.

### Cụm 8-0 phần C1: máy kiểm đa topic và dọn (2026-12-15)

Máy kiểm đọc mọi việc riêng của topic từ nhãn và mục của topic, thêm topic không sửa script; đóng BL-32, BL-33 (hướng dẫn PM v0.2 mục 1.5, 1.8).

**Thêm**

- `check-kit.mjs` K22: topic có nhãn `- **Tác động lên đích**: có …` thì URL đích mặc định trong code mẫu và phiếu setup-env phải cục bộ (`localhost`, `127.0.0.1`, tên dịch vụ Docker), code mẫu có script `check-target`; host công khai là Lỗi.
- `check-kit.mjs` K23: tiền tố của kit trùng mã chuẩn ngoài (`LLM-`, `API-`…) là Lỗi; `LLM0n`, `ASI0n` thiếu năm là Cảnh báo.
- Code mẫu web (BL-32): `tests/utils/target-guard.ts` đọc `QA_ALLOWED_HOSTS` (danh sách đích của phiếu setup-env, chép từ `intake.md`); `playwright.config.ts` dừng khi base URL ngoài danh sách hay danh sách trống; fixture `page` chặn chuyển trang và request ghi tới host khác. `check-docs.mjs` kiểm 12: `intake.md` có mặt, mốc `Chốt HITL #0` điền khi đã có bước sau, mục "Đích được phép" có host, ô `<…>` còn sót (Cảnh báo).
- `checklist-web-api-playwright.md` mục 6 "Quy tắc topic cho họ chung"; nhãn **Thư mục bỏ qua** ở `tooling-web-api-playwright.md` mục 2.

**Sửa**

- `check-kit.mjs`: K6 đọc tiền tố từ nhãn **Mã topic**, báo Lỗi khi hai topic cùng tiền tố, tiền tố trùng họ core hay mã sản phẩm, khối không mang tiền tố đã khai, một họ `CK-` nằm hai file; K8, `--stats` một nhóm dòng cho mỗi topic (quy tắc, bài học, agent, họ checklist, sơ đồ); K9 khuôn máy đọc lấy từ mục 5 tooling của mọi topic, bảng công cụ từ `mcp-` mục 3 hoặc tooling mục 7; K11 bảng nguồn B; K15 bước `healer` chỉ khi có topic dùng `healer-*`; K16 mỗi topic có `checklist-<topic>.md`; K17 giả lập topic nền, chép đè phải ghi ở tooling mục 6, mỗi topic có lệnh đổi tên; K18 tên cũ theo nguồn P, B; K21 thư mục bỏ qua theo tooling mục 2.
- BL-33: CK-TD-09, CK-TI-07, CK-DEF-08, CK-CI-01 (họ chung) và thân bài test-impl không trích `PW-`, ghi "quy tắc topic"; mã `PW-`, `LPW-` sang `checklist-web-api-playwright.md` mục 6 và thẻ bước 2 của pipeline web; mã checklist không đổi.
- `pipeline-principles-core.md` mục 7: bảng "có file nào thì bước nào xong" gọi là "Chạy tiếp" như mục 8.2 của pipeline web, bỏ tên "Resume".
- `tools/README.md` (bảng mã kiểm, bảng nhãn máy đọc), `topics/README.md` (nhãn **Tác động lên đích**, dạng **Mã topic**), README code mẫu, tooling mục 2, 6, phiếu setup-env (biến `QA_ALLOWED_HOSTS`).

### Cụm 8-0 phần C: chạy thử và sửa (2026-12-15)

Một lần chạy thử kickoff thật trên Toolshop cục bộ tới HITL #1, một lượt soát hai vai (project-manager và qa-reviewer), một vòng sửa (quyết định chủ kit 23, 31).

- **Bản lưu**: [reviews/review-kit-v0.2-8-0.md](reviews/review-kit-v0.2-8-0.md) (R8-01 → R8-23, bảng "Xử lý sau review"), [reviews/trial-kickoff-v0.2-8-0.md](reviews/trial-kickoff-v0.2-8-0.md)
- **Kết quả soát**: Cần sửa; Nghiêm trọng 1, Lớn 12, Nhỏ 8, Nghi ngờ 2; 22 / 23 đã sửa hoặc giải quyết, R8-23 vào BL-34; chạy thử lại vào BL-35
- **Tự kiểm**: bản copy mới chạy `npm ci`, typecheck, lint, 15 test đơn vị của chặn đích, `playwright test --list` không cần file giữ chỗ; smoke trên Toolshop cục bộ xanh

**Thêm**

- Chặn đích theo `scheme://host:cổng` (cổng mặc định điền sẵn), bí danh loopback `localhost` / `127.0.0.1` / `::1` chỉ khi cùng scheme và cổng; chặn mọi phương thức, tài nguyên bên thứ ba, WebSocket; fixture `context`, `request`, `newContext`; bộ đếm request (R8-01, R8-03, R8-07).
- Code mẫu: `qa-targets.json` (danh sách đích có commit, ngân sách khám phá, email demo được phép; `QA_ALLOWED_TARGETS` chỉ ghi đè ở CI), `package-lock.json`, `tests/data/bugs.ts` rỗng, seed trung tính, `tests/unit/target-guard.unit.ts` và lệnh `npm run test:unit` (project `unit`, không mở trình duyệt) (R8-04 → R8-06).
- `pipeline-principles-core.md` mục 3.2: đích phụ phát hiện khi khám phá (HITL #0 bổ sung), ngân sách khám phá và định nghĩa request, duyệt một phần ở HITL #0, bí mật lộ trong tài liệu; mục 4.1: tự soát khi không gọi được qa-reviewer (R8-02, R8-07, R8-11, R8-17, R8-18).
- `template-intake-core.md` mục "Khung q-and-a.md": một khuôn cho mục Tiếp nhận và bước 1 (R8-12).
- `check-kit.mjs` K25: code mẫu có lockfile, import tương đối trỏ tới file có thật, không còn tên hệ thống cũ (nhãn **Tên hệ thống cũ** ở tooling mục 6).
- BL-34 (kiểm chứng chặn đích khi khám phá qua MCP), BL-35 (chạy thử lại kịch bản Toolshop).

**Sửa**

- C-47: đơn vị đích, bên thứ ba với mọi phương thức, danh sách trong file có commit, HITL #0 bổ sung (R8-01 → R8-03, R8-06).
- Duyệt kế hoạch test là mục bắt buộc của phiếu HITL #1 ở feature đầu, không thêm cổng: `pipeline-principles-core.md` mục 3, CK-KICKOFF-17 và sơ đồ mở đồ án, pipeline web mục 5.1, lệnh điều phối `[0a]` theo đúng thứ tự CK-KICKOFF-02 → 17, `AGENTS.md` mục 4, setup-env mục 7 (R8-10).
- `AGENTS.md` mục 1 (trước HITL #0 chỉ có `qa-runs/<feature>/`; tự soát ở kit), mục 3 (copy bằng `kickoff-copy.mjs`); CK-KICKOFF-03 (`.env` không bắt buộc), 07, 20 (R8-06, R8-11, R8-13, R8-14).
- Pipeline web: thẻ `[0a]`, bước 0 (`npm ci`, `test:unit`), bước 1 (máy kiểm theo bước, khám phá trong ngân sách, đọc trước khi đoán URL), mục 5.1 (khuôn HITL #0, HITL #0 bổ sung, HITL #1 có dòng tiếp nhận, khám phá, kế hoạch), mục 7 (nguồn tên web) (R8-08, R8-15, R8-20).
- `check-docs.mjs`: suy bước từ file đang có, `--step=<n>`; kiểm riêng tư cho qua domain dành riêng, domain của đích, `allowedEmails`; kiểm 12 so tiêu đề bảng `q-and-a.md`, chuyển xuống sau kiểm 11 (R8-08, R8-09, R8-12, R8-21).
- Code mẫu: bỏ Page Object, tài khoản, URL, biến `RB_*` và mã ticket của hệ thống cũ khỏi fixture, cấu hình, chú thích script; `testIdAttribute` mặc định `data-testid`; ESLint chặn `browser.newContext()` trực tiếp; repro-kit gắn chặn đích (R8-03, R8-05).
- Agent: `intake` (đích, tên feature, che nguyên văn, bí mật lộ, khuôn câu hỏi), `test-design` (khuôn `q-and-a.md` trỏ core), `project-manager` ("Dùng khi" ở đồ án chỉ khi topic liệt kê, R8-22).
- Phiếu setup-env: đích `scheme://host:cổng`, bí danh loopback, ngân sách khám phá, email demo, thiếu tác giả commit (R8-19); tooling mục 2, 3, 6; README code mẫu (câu "khám phá qua MCP" ghi chưa kiểm chứng, R8-23); `tools/README.md` (K25); `reviews/README.md`.

## v0.1.0 (2026-12-13)

Hợp nhất bản gom nguyên văn (commit mốc `ccf6531`) thành kit có mã, nguồn, hiệu lực từng quy tắc, README từng thư mục và máy kiểm; sửa theo soát QA, PM và thử copy ở mục "Sửa sau soát", rồi theo lượt 2 của cả ba ở mục "Sửa sau soát lượt 2". Tag `kit-v0.1.0` đặt sau khi người dùng duyệt.

- Biên bản soát: [reviews/review-kit-v0.1-qa.md](reviews/review-kit-v0.1-qa.md), [reviews/review-kit-v0.1-pm.md](reviews/review-kit-v0.1-pm.md), [reviews/trial-kickoff-v0.1.md](reviews/trial-kickoff-v0.1.md); lượt 2: [reviews/review-kit-v0.1-qa-r2.md](reviews/review-kit-v0.1-qa-r2.md), [reviews/review-kit-v0.1-pm-r2.md](reviews/review-kit-v0.1-pm-r2.md), [reviews/trial-kickoff-v0.1-r2.md](reviews/trial-kickoff-v0.1-r2.md); bảng xử lý từng phát hiện: [reviews/response-kit-v0.1.md](reviews/response-kit-v0.1.md).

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
- **Quản trị**: `tools/check-kit.mjs` (K1 → K21), `BACKLOG.md`, thư mục `reviews/`; `core/sources-core.md` mục 6 (quyết định chủ kit 1–23), mục 7 (mã soát và đề xuất).
- **Đề xuất bổ sung đã nhận** (theo soát QA, quyết định chủ kit 6; hiệu lực Khuyến nghị): ADD-02 → ADD-08, ADD-10 → ADD-23 (ADD-13 gộp vào ADD-21, ADD-17 một phần), ADD-24 (nhận sau soát, mục "Sửa sau soát"), ADD-25 → ADD-35, TPL-01 → TPL-03, AGT-01 (không thêm agent). Đích từng mã: `sources-core.md` mục 2.6.

### Sửa

- **Hệ mã**: `C-`, `PW-`, `LC-`, `LPW-`, `CK-<bước>-`; mã gốc (R1–R31, lời dặn, ai-log #n, L1–L21) ghi ở dòng **Nguồn** của từng khối; bảng đối chiếu ở `sources-core.md` mục 2.
- **Tên**: topic đổi tên theo quy ước `<đối tượng>-<công cụ>` (tên cũ ghi ở `sources-core.md` sổ xung đột dòng 36); agent gắn công cụ đổi thành `script-gen-playwright`, `executor-playwright`, `healer-playwright` (quyết định chủ kit 7, 18).
- **Mức phát hiện** viết bằng chữ: Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ; kết luận review: Đạt, Cần sửa, Phải làm lại (quyết định chủ kit 8).
- **Luật**: lượt review 2 chỉ khi còn Nghiêm trọng hoặc Lớn; luật trước lần chạy chính thức; bug bị bác ở HITL #3 vì expected sai đi qua test-impl và HITL #2 thu nhỏ (quyết định chủ kit 9, 10, 11).
- **Hiệu lực**: mỗi quy tắc ghi Bắt buộc (nguồn P, L, K) hoặc Khuyến nghị (nguồn O, ý của kit, đề xuất chưa chốt).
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
- **Định nghĩa xong (hướng dẫn PM mục 6.4)** sau đợt này: mục 4 chưa đạt (10 câu kiểm hiểu trả lời trên bản `9345509`, chưa hỏi lại trên bản sửa); mục 5 chờ lượt 2; trạng thái sau lượt 2 ở mục "Sửa sau soát lượt 2".

### Sửa sau soát lượt 2

Theo `reviews/response-kit-v0.1.md` mục "Lượt 2" (một dòng mỗi phát hiện); mã ở `core/sources-core.md` mục 7.4. Số liệu ở bảng "Số liệu" không đổi (`--stats`: 72 file).

- **RTM và code mẫu** (QA lượt 2, Lớn): kết quả còn hiệu lực theo code test dùng chung (`code_hash`) và file spec của từng TC (`spec_hashes` mới), đổi spec chỉ cần chạy lại TC của spec đó, gộp theo từng TC, `tests/data/bugs.ts` không làm kết quả cũ hết hiệu lực (R2-01); nhãn của `labels.json` thắng dấu hiệu lỗi môi trường tự nhận (R2-02); nhãn flaky giữ tới `flaky_closed` của bước "Chốt flaky" (R2-03); kết quả làm tay `needs_human_confirm` ghi "Chờ xác nhận" tới khi có `confirmed_by` (R2-04); lần chạy gốc `env-issue` là Lỗi (R2-15); trạng thái bug so cả ô với 10 giá trị của vòng đời (R2-12); `run-evidence.mjs` giữ trace (R2-10). Chạy thử trên bộ dữ liệu giả lập 13 tình huống.
- **Luật giữa các file** (PM lượt 2, Lớn): một câu về file thua ở `rules-core.md` mục 1, chép vào `AGENTS.md`, bản đồ, orchestrator, `lessons-learned-core.md`, bỏ trích C-31 sai; ngoại lệ tooling chốt định dạng dữ liệu và file; nhãn "Ưu tiên nguồn" (SP-20, R2-07, ST-33, ST-34).
- **Quy trình, tài liệu**: sơ đồ 2.1, 2.2 (R2-05); câu cũ ở orchestrator, pipeline, PW-21 (R2-06, SP-24); cổng của luồng test lại trong bảng chạy tiếp, `hitl_pending = "Test lại"` (R2-08); người ghi `labels.json` (R2-09); file làm tay theo giờ UTC có giây (R2-11); CK-PLAN trỏ từ khung kế hoạch và CK-KICKOFF-17 (R2-13); ghi chú ở mục 7 của ví dụ kế hoạch (R2-14); biến thể ở trang khác cùng luật ở bug-reporter và pipeline mục 7 (ST-07, ST-27); nguyên tắc pipeline trích quyết định bằng số (ST-28 → ST-30); đường dẫn trong dòng nguồn ghi "nguồn P:", "nguồn L:" (ST-32).
- **Điều hướng**: "Tra nhanh" thêm 6 dòng (SP-25, ST-31); khung bản đồ nói rõ ô giữ chỗ, `<br/>`, file chưa có sau khi copy (ST-21 → ST-23); bảng copy nói rõ code mẫu copy cả thư mục con và file ẩn (ST-26); `starter/.gitignore` mới (ST-24; `.env.example` vẫn tự tạo ở bước 0).
- **Máy kiểm**: K11 so thân bài với thân bài P, trần đã duyệt cho executor-playwright (191) và qa-orchestrator (230) (SP-23); K13 bỏ `[ ]` hai phía (SP-16); K21 và kiểm 2 của `check-docs.mjs` báo link ra ngoài đồ án (SP-21); `--source-p`, `--project` thiếu giá trị báo lỗi (SP-22); `--project` chỉ in K21 (ST-25); K19 nhận họ mã `R2-nn`; `check-docs.mjs` kiểm 7 báo trạng thái bug ngoài vòng đời (R2-12).
- **Riêng tư**: URL repo P, L có tên tài khoản chủ kit chuyển từ `sources-core.md` mục 1 (đi theo copy) sang mục "Nguồn bài học" dưới; tên thư mục bổ sung của repo L giữ ở v0.1.0 (BL-25).
- **Định nghĩa xong (hướng dẫn PM mục 6.4)**: mục 4 đạt nhờ lần thử lượt 2 (`reviews/trial-kickoff-v0.1-r2.md`, trên `fa0adb6`): bản copy 49 file, `check-kit --project` và máy kiểm tài liệu của đồ án 0/0; 10 câu: 6 sạch, 3 lệch nhỏ và 1 thiếu ở bản đồ, đều sửa ở đợt này (ST-21 → ST-34). Ba câu PM hỏi thêm ở lượt 1 (test bug đã biết có phần đúng, ngân sách request của hệ thống dùng chung, quy tắc mới giữa đồ án) có dòng "Tra nhanh" riêng. Mục 5 chờ qa-reviewer, PM kiểm lại phần sửa lượt 2; mục 7 chờ người dùng.

### Sửa sau soát lượt 3

Lượt cuối của v0.1 theo quyết định chủ kit 23 (tối đa 2 lượt mỗi phiên bản; lượt 3 đã chạy trước khi có luật). QA lượt 3 (`reviews/review-kit-v0.1-qa-r3.md`): R2-03, R2-04 đã sửa; R2-01, R2-02 sửa chưa đủ, còn 2 Lớn mới. Orchestrator sửa tại chỗ và tự kiểm bằng bộ dữ liệu mẫu của QA lượt 3 (21 tình huống, đều đúng mong đợi), không mở lượt mới.

- **R3-01** (Lớn): `tests/repro/` ra khỏi phần băm code (`run-summary.mjs` `NOT_RESULT_CODE`), tooling mục 4, pipeline bước 6.
- **R3-02** (Lớn): test `test.fail()` fail đúng mong đợi ghi "Failed (bug đã biết)", không bị mẫu lỗi môi trường đổi thành Blocked (`build-rtm.mjs`).
- **R3-03, R3-04** (Nhỏ): hoãn ở BL-26.
- **Quản trị**: quyết định chủ kit 23 (trần số lượt soát) ở `CLAUDE.md`, `core/sources-core.md` mục 6; K11 thêm trần đã duyệt cho healer-playwright (63) và qa-reviewer (289).

### Bỏ

- File `build-spec-<topic>.md` của bản gom (trùng nội dung 5 file; bảng "mục nguồn → file đích" chuyển sang `sources-core.md` mục 2).
- File HTML của sơ đồ pipeline (quyết định chủ kit 12); Mermaid trong md là nguồn chuẩn duy nhất.
- Bảng L1–L21 trong qa-reviewer (thành mã `LC-` / `LPW-`); tiêu đề khung chia theo nguồn (kiểu "Nguồn X1"); emoji trang trí.

### Nguồn bài học

- Đồ án mẫu Playwright + TypeScript (nguồn P, commit `867d71c`, https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio): 5 feature, 231 test case, 57 bug, nhật ký AI #1–#24, bảng L1–L21 của qa-reviewer.
- Bản yêu cầu dựng hệ thống QA của đồ án học trước đó (nguồn L, commit `bfdb6e8`, https://github.com/MyHanhYuuki/learn-ai-automation-test): R1–R31.
- URL đầy đủ của hai repo chỉ ghi ở đây (file chỉ ở kit); `core/sources-core.md` mục 1 đi theo bản copy nên chỉ ghi tên repo (soát PM v0.1 lượt 2, câu hỏi mở).

### Để sau

- Đề xuất hoãn, bác và việc còn lại của v0.1 (ADD-01, ADD-09, TPL-04, AGT-02, agent project-manager / approval-advisor, sinh HTML từ Mermaid, RTM loại test `@mock`, chuẩn bị đa topic…): [BACKLOG.md](BACKLOG.md).
