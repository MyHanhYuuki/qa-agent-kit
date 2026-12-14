# Quyết định đợt v0.2 (bản lưu)

Bản lưu các quyết định 24 trở đi của đợt v0.2, do chủ kit uỷ quyền project-manager quyết.

- **Ngày**: 2026-12-13
- **Đổi khi lưu**: tên file, đường dẫn máy thành mô tả, tên thiết bị riêng thành mô tả
- **Chỉ ở kit**: không copy sang đồ án
- **Người viết bản gốc**: project-manager

## Bản gốc: Quyết định v0.2 do project-manager chốt (decisions-v0.2-pm)

Chốt 6 việc mở của bản gộp hướng dẫn v0.2 (`guide-merge-v0.2.md` mục 4) để bắt đầu cụm 8-0; đánh số tiếp quyết định chủ kit 1–23.

- **Uỷ quyền**: Chủ kit uỷ quyền project-manager quyết, 2026-12-13 ("cả 6 ý đưa PM quyết")
- **Số quyết định**: 24 → 29
- **Đích ghi**: `core/sources-core.md` mục 6 và `kit-decisions.md`, do cụm 8-0 chép vào
- **Đảo được**: chủ kit đảo được mọi dòng; đảo thì ghi quyết định mới, không sửa dòng cũ

## Quyết định

| Quyết định | Việc | Chọn | Vì sao | Hệ quả |
|---|---|---|---|---|
| 24 | D-1: phạm vi cụm nền 8-0 | Cả gói: phần PM (tách Playwright khỏi agent chung, ghép công cụ topic lúc copy bằng `tools/kickoff-copy.mjs`, đóng BL-19, mỗi topic một lệnh điều phối mỏng, `security-web-api` dùng topic nền `web-api-playwright`) và QA K-01 → K-12 | Cả 5 topic cần nền này, và sửa một lần trước 8a rẻ hơn sửa dần ở từng topic | 8-0 giữ mọi file chung (bản gộp mục 3), khoảng 0,9–1,2 triệu token, 2 phiên (ước tính). Đổi tên `commands/qa-orchestrator.md` thành `qa-orchestrator-web-api-playwright.md`. Thêm `checklist-web-api-playwright.md`. PW-07 giữ khối và trỏ mã C mới. Sửa C-05, C-42. Sửa `check-kit.mjs` theo hướng dẫn PM mục 1.8 (thêm K22, K23). Cuối 8-0 chạy `--project` trên bản copy web, trước và sau khi sửa. 8a bắt đầu sau khi 8-0 qua máy kiểm |
| 25 | D-2: hiệu lực của quy tắc lấy từ nguồn B | (a): Bắt buộc khi dòng **Nguồn** trỏ được hồ sơ cổng của B, còn lại Khuyến nghị; không thêm nhãn thứ ba. Ba luật an toàn chốt Bắt buộc ngay (nguồn K): RoE viết và duyệt trước mọi request bảo mật; payload chỉ từ nguồn chính thức, lành tính, ghi nguồn; chỉ tác động hệ thống được phép, không bao giờ bên thứ ba | Hai mức hiệu lực đủ dùng, và máy kiểm đã kiểm được hai mức này; luật an toàn không nên chờ một đồ án thứ hai | 8-0 thêm mã nguồn `B` vào `sources-core.md` mục 1 (commit lúc trích). `doc-standard-core.md` mục 8 thêm câu: "B: Bắt buộc khi trỏ hồ sơ cổng". Ba luật an toàn vào `rules-core.md` (K-02) và quy tắc của 8a, dòng Nguồn ghi "quyết định chủ kit 25". Khi B đóng đợt thì nâng mức, ghi CHANGELOG. K6 không đổi |
| 26 | D-3: agent lấy từ đồ án chatbot | (a): nhận `project-manager` (agent chung), `red-teamer-llm`, `script-gen-llm`, `executor-llm`; hoãn `approval-advisor` (BL-10); không nhận `product-owner`, `bot-dev` ở v0.2. Agent `red-teamer` cho web vào BACKLOG | `project-manager` đã dùng thật nhiều lần; security lập kế hoạch tấn công bằng agent có sẵn, nên không phải kéo việc của 8e lên 8a | 8-0 viết `agents/project-manager.md` (thân bài tối đa 150 dòng) và sửa BL-10, BL-11, thêm mục BACKLOG cho red-teamer web. 8a: kế hoạch tấn công nằm ở test-design, test-impl, `executor-zap`, duyệt ở HITL #2. 8e viết 3 agent `-llm`. Kho sau v0.2 có 19 agent |
| 27 | D-4: stack và hệ thống được test | Như đề xuất của bản gộp. Security: Juice Shop cục bộ, Playwright + ZAP chạy Docker. Performance: k6 v2 trên QuickPizza cục bộ nếu 8b kiểm được giấy phép, không thì Juice Shop. Database: PostgreSQL + pytest + Chinook, thêm Pagila nếu 8c kiểm được giấy phép. Mobile: chỉ Android, Appium 4 + WebdriverIO + TypeScript, native-demo-app; lần chạy chính thức tham chiếu chạy trên emulator, máy thật là tầng thêm. Chatbot: runner Python của B, promptfoo chỉ chạy tại máy | Mọi hệ thống chạy cục bộ và có giấy phép rõ hoặc được kiểm trước khi dùng; emulator dựng lại được ở máy khác | 8a ghim digest ảnh Juice Shop và ZAP; mặc định đích là `127.0.0.1` (K22). Việc đầu của 8b, 8c là kiểm giấy phép QuickPizza, Pagila. Việc đầu của 8d là kiểm API level tối thiểu của driver UiAutomator2. Tên model máy thật chỉ ghi ở phiếu setup-env của đồ án, không vào kit |
| 28 | D-5: đánh số phiên bản | Một tag `kit-v0.2.0` khi đủ 5 topic; mỗi topic xong có tag chú thích `kit-v0.2.0-<topic>`; `AGENTS.md` mục 5 sửa thành "một đợt topic tăng số phụ" | Giữ đúng lộ trình "5 topic ở v0.2" mà vẫn có mốc lùi cho từng topic | 8-0 sửa `AGENTS.md` mục 5 và `CHANGELOG.md` (mục v0.2.0 đang làm). Tag chỉ thêm, chủ kit duyệt từng tag. Sau 8a: tag `kit-v0.2.0-security-web-api` |
| 29 | Đọc giáo trình ISTQB (trước là D-6) | Đọc PDF bằng `pypdf` như đợt v0.1; không cài thêm gì; chỉ hỏi chủ kit khi cần cài thêm (C-44) | Cách này đã dùng thật để đọc CTFL v4.0.1, và không cần cài thêm | Từng cụm đọc PDF giáo trình của topic mình (8a CT-STA và CT-STE, 8b CT-PT, 8d CT-MAT, 8e CT-AI v2.0, CT-GenAI v1.1), ghi số mục đã đọc và ngày đọc rồi bỏ nhãn Nghi ngờ. Không tốn thêm token đáng kể ngoài ước tính của từng cụm |

## Ghi chú

- Ước tính tổng v0.2 sau các quyết định trên: khoảng 4,8–5,7 triệu token, 11–12,5 phiên (chưa đo, theo bản gộp mục 3).
- Thứ tự cụm giữ nguyên: 8-0 → 8a → 8b song song với 8c → 8d → 8e.

## Quyết định chủ kit thêm ngày 2026-12-14

Chủ kit chốt 3 câu ở mục 8 của đề xuất tiếp nhận của PM (`proposal-intake-v0.2-pm.md`); chép nguyên từ `core/sources-core.md` mục 6. Khác đề xuất ở câu 2 (chỉ chạy tới HITL #1) và câu 3 (đề xuất cài MCP khi người dùng đồng ý).

| # | Nội dung | Tác động lên kit | File chịu ảnh hưởng |
|---|---|---|---|
| 30 | Cổng HITL #0 "Tiếp nhận và cho phép" ở core cho mọi topic, luôn trước request đầu tiên tới hệ thống được test; agent `intake` chung cho mọi topic đọc tài liệu và yêu cầu, ghi `intake.md` | RoE của security, cho phép tải của performance là mục của phiếu này, không thêm cổng riêng | `pipeline-principles-core.md`; `agents/intake.md`; `kickoff-checklist-core.md` |
| 31 | Lần chạy thật trong điều kiện xong của 8-0 chỉ tới HITL #1 (tiếp nhận, bước 0, thiết kế test); chạy trọn tới báo cáo bug để ở lần chạy thử của topic security | Giảm token của 8-0 | Biên bản chạy thử của 8-0 |
| 32 | Nguồn spec: AI hỏi người dùng spec ở đâu, định dạng hay hệ thống nào; tùy nguồn, AI đề xuất cài MCP liên quan hoặc cách khác để đọc được toàn bộ spec; cài thêm vẫn phải được người dùng đồng ý (C-44) | Không đòi người dùng tự export; không tự cài | `agents/intake.md`; `template-intake-core.md` |
