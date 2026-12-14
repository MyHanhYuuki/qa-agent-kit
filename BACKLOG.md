# Việc hoãn và bác của qa-agent-kit (BACKLOG)

Danh sách đề xuất, agent, script và việc đã cân nhắc nhưng chưa đưa vào kit, mỗi mục ghi lý do, nguồn và điều kiện để nhận.

- **Phiên bản kit**: v0.1.0; v0.2.0 đang làm
- **Số mục**: 31 (`BL-01` → `BL-31`)
- **Trạng thái**: Hoãn (xét lại khi đủ điều kiện) hoặc Bác (không làm, ghi lý do để không đề xuất lại)
- **Chỉ ở kit**: file này không copy sang đồ án

## Quy ước

- Mã `BL-nn` của file này không đổi số, không dùng lại; mục đã nhận vào kit thì giữ dòng, đổi Trạng thái thành "Đã nhận ở vX.Y.Z" và ghi ở `CHANGELOG.md`.
- Cột **Mã gốc**: mã đề xuất bổ sung (`ADD-nn`, `TPL-nn`, `AGT-nn`) của đợt hợp nhất v0.1, mã quy tắc liên quan, hay số quyết định chủ kit, mã kiểm của `tools/check-kit.mjs`.
- Nguồn "PM" là hướng dẫn hợp nhất v0.1 của project-manager, "QA" là bản soát quy trình kiểm thử của qa-reviewer; khi khác nhau, quyết định chủ kit 6 và 16 chọn bên nào.
- Các đề xuất PM hoãn nhưng QA nhận (ADD-06, 08, 10–13, 18, 21, 25, 27–29, 32, 34, TPL-02, TPL-03, AGT-01 phần không thêm agent) đã vào kit theo quyết định chủ kit 6; đích từng mã ở `core/sources-core.md` mục 2.6.

## 1. Đề xuất bổ sung hoãn hoặc bác

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-01 | ADD-01 | Nhãn nguồn `CONFIRMED` / `INFERRED` / `OPEN` cho business rule trong `spec-review.md`; `[PENDING Qn]` cho TC phụ thuộc câu non-blocking; RTM tính TC `PENDING` là "Cần xem lại" | Hoãn | Đổi hợp đồng: `[PENDING Qn]` ở câu đầu `notes` va luật RTM đọc BUG id ở câu đầu; phải sửa `build-rtm.mjs`, `check-docs.mjs` cùng lúc | PM mục 7 (Hoãn); QA mục 7 (Sửa) | Hai script đã sửa và chạy thử ở một đồ án |
| BL-02 | ADD-09 | Đổi agent, prompt hay model thì chạy lại trên bộ feature chuẩn trước khi nhận | Hoãn | Cần bộ feature chuẩn và cách chấm; tốn token; là quản trị thay đổi kit | QA mục 7 (chuyển PM); PM mục 7 (Hoãn, hợp làm cổng v1.0) | Có bộ feature chuẩn và cách chấm; xét cùng cổng v1.0 (BL-20) |
| BL-03 | ADD-24; C-05 | Ghi commit SHA vào mỗi lần chạy; RTM cảnh báo khi lần chạy lệch phiên bản code (máy kiểm cho C-05) | Đã nhận ở v0.1.0 | Cần cho RTM chọn đúng lần chạy (soát QA v0.1 SQ-A01): `run-tests.mjs` ghi `commit`, `code_hash`; `build-rtm.mjs` báo Lỗi khi lệch; đã chạy thử trên bộ dữ liệu giả lập; còn chờ chạy ở một feature thật | PM mục 7 (Hoãn, làm ở v0.1.1 kèm thử); QA mục 7 (Nhận, Cao); soát QA v0.1 | Đã nhận; ghi ở `CHANGELOG.md` mục "Sửa sau soát" |
| BL-04 | ADD-17; PW-30 | Tag `@mock` bắt buộc cho test có mock; RTM không tính test `@mock` là đạt | Hoãn | Đổi script RTM; PW-30 nhận phần nguyên tắc (mock chỉ cho thứ mình không kiểm soát) | PM mục 7 (Giữ một phần); QA mục 7; bàn giao cụm topic | `build-rtm.mjs` đọc tag `@mock`, có test cho luật đó |
| BL-05 | ADD-27 | RTM và máy kiểm tài liệu đọc nhãn `env-issue`, `spec-gap` của `triage.md` | Đã nhận một phần ở v0.1.0 | RTM đọc nhãn qua `run-results/labels.json` (soát QA v0.1 SQ-A06); máy kiểm tài liệu chưa kiểm `labels.json` khớp `triage.md` | QA mục 7 ("cập nhật triage mẫu, RTM, check-docs cùng lúc") | Phần còn lại: một đồ án dùng `labels.json` và thấy cần máy so với `triage.md` |
| BL-06 | ADD-31 | Kiểm OWASP API4 (tiêu thụ tài nguyên), API6 (luồng nghiệp vụ nhạy cảm), API9 (quản lý danh mục API: host, phiên bản, endpoint cũ) | Hoãn | Cần ngân sách request lớn, không hợp máy chủ dùng chung; topic này chỉ giữ API3, API5 (PW-37) | QA mục 7 (ADD-31 Nhận, sửa) | Viết topic `security-web-api` (BL-21) |
| BL-07 | ADD-15; PW-28 | `.gitignore` của code mẫu có sẵn dòng cho file trạng thái đăng nhập (`storageState`) | Hoãn | Code mẫu chưa có `.gitignore` (đồ án tự tạo); PW-28 đã ghi file trạng thái không vào git | PM mục 7 (ADD-15) | Code mẫu có `.gitignore` riêng |
| BL-08 | TPL-04 | Bảng `quarantine.md` (test cách ly) và cột hạn dùng cho `knowledge-base/` | Hoãn | Đi cùng ADD-10, ADD-18 (đã nhận bản QA sửa, không đặt hạn cố định); quyết định chủ kit 15 không thêm mẫu ngoài danh sách | PM mục 7 (Hoãn); QA mục 7 (Sửa: chỉ thêm khi ADD-10, ADD-18 được nhận theo bản sửa) | Một đồ án dùng cách ly test (PW-31) và cần bảng theo dõi |
| BL-09 | AGT-02 | Agent `pr-qa-reviewer` soát PR từ góc nhìn QA | Bác | Topic không có PR của dev; chưa nguồn nào dùng thật; ưu tiên Thấp | PM mục 7 (Bỏ); QA mục 7 (Bác, để backlog) | Xét lại khi có topic cần soát PR của dev |

## 2. Agent

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-10 | quyết định 14, 21, 26 | Agent `project-manager`, `approval-advisor` vào kho | Nhận một phần ở v0.2: `project-manager` nhận làm agent chung; `approval-advisor` vẫn hoãn | Đang dùng ở đồ án chưa đóng, gắn với cổng và ủy quyền riêng của đồ án đó; pipeline `web-api-playwright` không có bước cần; kit vẫn dùng project-manager để soát chính kit (ngoài kho) | PM mục 4.3; quyết định chủ kit 14 | `approval-advisor`: đồ án nguồn đóng và có đồ án thứ hai cần uỷ quyền duyệt (quyết định chủ kit 26) |
| BL-11 | quyết định 21, 26 | Agent `product-owner`, `bot-dev`, `red-teamer` | Nhận một phần ở v0.2: `red-teamer-llm` (cùng `script-gen-llm`, `executor-llm`) viết ở cụm topic chatbot; `product-owner`, `bot-dev` không nhận ở v0.2 | Hai agent sau chỉ cần khi đồ án tự xây bot; red-teamer cho web ở BL-27 | PM mục 4.3; hướng dẫn PM v0.2 mục 3.6; quyết định chủ kit 21, 26 | `product-owner`, `bot-dev`: một đồ án test bot do chính đồ án xây |
| BL-27 | quyết định 26 | Agent `red-teamer` cho topic `security-web-api` (kế hoạch tấn công nhiều bước) | Hoãn | v0.2 lập kế hoạch tấn công bằng test-design, test-impl, `executor-zap`, duyệt ở HITL #2 | Bản gộp hướng dẫn v0.2 mục 4; quyết định chủ kit 26 | Đồ án security thật cho thấy test-design và test-impl không đủ để lập kế hoạch tấn công nhiều bước |
| BL-12 | AGT-01 | Agent `completion-reporter` soạn báo cáo hoàn tất | Hoãn | Chưa cần agent mới: số liệu sinh bằng script, orchestrator điền khung, qa-reviewer soát | PM mục 7 (Hoãn); QA mục 7 (Sửa) | Đồ án thứ hai cho thấy báo cáo hoàn tất tốn ngữ cảnh của orchestrator |
| BL-13 | | Agent `qa-chief`, `qa-verifier`, `qa-reporter`, `qa-reviewer-debugger` của nguồn A | Bác | Chưa chạy ở đồ án nào; vai đã có: orchestrator, qa-reviewer, tái hiện độc lập của bug-reporter | PM mục 4.3 | |
| BL-14 | check-kit K11 | Ngân sách độ dài agent: không dài hơn bản P quá 20% | Đã nhận ở v0.1.0: đổi cách đo, không cắt | PM soát v0.1 (SP-15): phần vượt gần như toàn bộ là khối đầu bắt buộc; K11 đo thân bài (từ `## Vai trò` tới trước `## Nguồn`), khối đầu kiểm riêng ~30 dòng; không cắt thân bài (quyết định chủ kit 1) | PM mục 4.1; soát PM v0.1 | Theo dõi: executor-playwright và qa-orchestrator vượt sau đợt sửa sau soát (lý do ở `reviews/response-kit-v0.1.md`); lượt 2: so thân với thân, có trần đã duyệt (SP-23); tách checklist riêng topic của qa-reviewer khi có topic thứ hai (BL-23) |

## 3. Script và máy kiểm

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-15 | quyết định 12 | Sinh HTML tương tác từ khối Mermaid của md bằng script | Hoãn | Bản HTML song song đã lệch bản md ở đồ án nguồn; Mermaid trong md là nguồn chuẩn duy nhất | Quyết định chủ kit 12; PM mục 5.4, "Quyết định file sơ đồ HTML" | Có script sinh; màu và hình khối lấy từ 4 `classDef` của md; `check-kit` báo lỗi khi HTML cũ hơn md |
| BL-16 | | Gỡ chi tiết đồ án mẫu khỏi code mẫu: URL mặc định của hệ thống cũ, biến `RB_*`, nhóm tag `@bad-login` / `@full`, mã TC / BUG trong chú thích, thành tùy chọn cấu hình (v0.1.0 đã gỡ mã review cũ và tên file của đồ án mẫu trong chú thích; soát v0.1 ST-10) | Hoãn | Không chỉ là chú thích: chạm giá trị mặc định và tên biến mà cấu hình, script dùng; cần chạy thử lại cả bộ | Bản gom `CHANGELOG.md` "Để sau"; PM mục 1.1; bàn giao cụm topic | Có một hệ thống thứ hai để chạy thử code mẫu sau khi gỡ |
| BL-17 | check-kit K12, K13 | Máy kiểm phủ tiêu đề mục của từng file nguồn P, L (K12 đầy đủ) và so câu nguyên văn của P (K13) chạy mặc định; mở rộng K13 sang P `docs/learning/02`–`11`, kế hoạch, báo cáo và nguồn L (soát PM v0.1 SP-19, mức Nghi ngờ: soát tay mẫu khoảng 20 dòng mỗi file, thấy mất ý thì xếp lại thành Lớn) | Hoãn | Cần repo nguồn trên máy; K12 hiện chỉ kiểm mã gốc, K13 chỉ chạy với `--source-p` (v0.1.0 đã bỏ tiền tố nhãn, mã CK, tên agent mới khi so) | PM mục 6.3; soát PM v0.1 | Có cách tham chiếu repo nguồn không ghi đường dẫn máy vào kit |
| BL-18 | | Khung trống cho `q-and-a.md`, `defects.md`, `triage.md`, `test-cases.csv` thành file mẫu riêng | Bác | Khuôn của các file này giữ trong agent tương ứng (một sự thật một nơi) | Bản gom `CHANGELOG.md` "Để sau"; quyết định chủ kit 15; PM mục 1.2 | |
| BL-19 | | Script sinh `docs/qa-kit/README.md` và copy kit theo bảng copy | Hoãn | v0.1 copy và điền bản đồ bằng tay theo CK-KICKOFF-07; `check-kit` đã giả lập bảng copy (K4, K17) | Quyết định chủ kit 22 (bản đồ sinh lúc kickoff) | Mở đồ án thứ hai từ kit và thấy copy tay dễ sót |
| BL-24 | soát QA v0.1 (đối chiếu hướng dẫn QA mục 4.3) | Máy kiểm sơ đồ khớp bảng bước: mọi bước, cổng trong thẻ bước của `pipeline-<topic>.md` có nút trong sơ đồ mục 2 và ngược lại; mọi vòng lặp có nhãn số lần | Hoãn | Cần quy ước mã nút gắn với mã bước; v0.1 soát tay (qa-reviewer, PM) và `--mermaid` chỉ kiểm cú pháp | Hướng dẫn QA mục 4.3; soát QA v0.1 | Có topic thứ hai hoặc lần sửa sơ đồ thứ hai bị lệch thẻ bước |

## 4. Kiểm chứng và topic

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-20 | | Kiểm chứng kit: một AI mới chỉ đọc kit, mở đồ án trên hệ thống thứ hai không cần hỏi thêm ngoài phiếu setup-env | Hoãn | Là cổng của v0.2 / v1.0, không phải v0.1 | Bản gom `CHANGELOG.md` "Để sau"; PM mục 1.5, 6.4 | Có hệ thống thứ hai để thử |
| BL-21 | quyết định 18, 19 | Topic `security-web-api`, `performance-k6`, `database-sql`, `mobile-appium`, `ai-chatbot-llm` | Hoãn (v0.2) | PM, QA hướng dẫn khuôn và dàn ý trước khi viết; nguồn theo thứ tự ở quyết định chủ kit 19 | Quyết định chủ kit 18, 19, 20 | Hướng dẫn của PM, QA cho từng topic đã có |
| BL-22 | quyết định 22 | Thứ tự đọc trong khung `CLAUDE.md` của đồ án nhắc bản đồ `docs/qa-kit/README.md` và các `readme-*.md` | Đã nhận ở v0.1.0 | PM soát v0.1 (SP-04, ý (b)): ý 6 của "Đọc trước" và mục "Cấu trúc" của khung nhắc bản đồ; `AGENTS.md` mục 1 cùng câu | Bàn giao cụm điều hướng; soát PM v0.1 | Đã nhận |
| BL-23 | soát PM v0.1 SP-17; quyết định 7, 20 | Chuẩn bị đa topic: lệnh điều phối theo topic, checklist riêng topic của qa-reviewer, dòng `tools:` theo topic cho agent không gắn công cụ (test-design, bug-reporter, qa-reviewer đang mang công cụ MCP và checklist Playwright) | Hoãn (v0.2) | Giữ ở v0.1 theo quyết định chủ kit 7; rủi ro khi viết topic thứ hai | Soát PM v0.1 mục E | Đưa vào hướng dẫn PM, QA của v0.2 (quyết định chủ kit 20) trước khi viết topic thứ hai |
| BL-25 | soát PM v0.1 lượt 2 (câu hỏi mở về URL repo P, L) | Tên thư mục bổ sung của repo L (tên có chứa tên chủ kit) được trích khoảng 50 lần trong file đi theo copy (rules, pipeline, tooling, sources, agent): thay bằng một bí danh định nghĩa ở `sources-core.md` mục 1; kèm máy kiểm "tên tài khoản của chủ kit không có trong file đi theo copy" (K5 hay K21) | Hoãn | v0.1.0 chỉ bỏ tên tài khoản khỏi URL repo P, L của `sources-core.md` mục 1 (URL đầy đủ ở `CHANGELOG.md` mục "Nguồn bài học"); đổi tên thư mục chạm dòng **Nguồn** của nhiều khối, cần soát lại K12, K13 | Soát PM v0.1 lượt 2 mục "Câu hỏi mở"; quyết định của orchestrator đợt sửa lượt 2 | Đồ án đầu tiên ở repo công ty, hoặc người dùng muốn bản copy không có tên này |
| BL-26 | soát QA v0.1 lượt 3 R3-03, R3-04 | Kiểm `tests/data/bugs.ts` chỉ chứa `BUG_TICKETS` (điều kiện để file ra khỏi phần băm); `flaky_closed.at` sai định dạng thì cảnh báo; sửa câu cảnh báo khi `confirmed_by` thiếu ngày | Hoãn | Lỗi Nhỏ, không làm sai số liệu RTM; quyết định chủ kit 23 (không mở lượt soát mới) | `reviews/review-kit-v0.1-qa-r3.md` | v0.1.1, hoặc khi đồ án thật gặp |
| BL-28 | quyết định 32 | Đóng gói sẵn MCP kết nối hệ thống ticket, wiki (tracker, trang tài liệu nội bộ) cho agent `intake` | Hoãn | v0.2: AI hỏi spec ở đâu, đề xuất cài MCP theo từng đồ án, chỉ cài khi người dùng đồng ý (C-44); chưa đồ án nào dùng thật | Đề xuất tiếp nhận của PM mục 8 câu 3; quyết định chủ kit 32 | Hai đồ án dùng cùng một hệ thống ticket và đã chạy MCP đó qua HITL #0 |
| BL-29 | G-11 | Sakila trên MySQL làm cấu hình tuỳ chọn của topic `database-sql` (function, trigger, view) | Hoãn | Kéo thêm engine thứ hai; Pagila (bản PostgreSQL của Sakila) dùng được nếu cụm database kiểm được giấy phép | Bản gộp hướng dẫn v0.2 G-11 | Cụm database không dùng được Pagila và topic cần function, trigger |
| BL-30 | quyết định 25; K-02 | Luật "payload chỉ từ nguồn chính thức, lành tính, ghi nguồn từng payload" (Bắt buộc, nguồn K) | Hoãn (giao cụm topic security) | Chỉ đúng với topic có tấn công (security, chatbot), không phải core; cụm 8-0 chỉ đưa luật đích và RoE vào core (C-47) | Quyết định chủ kit 25; hướng dẫn QA v0.2 SEC-03 | Cụm topic security viết thành quy tắc `SEC-` Bắt buộc; topic chatbot trỏ quy tắc đó |
| BL-31 | LC-21 | Quy tắc core "agent ghi từng file ngay khi xong, không dồn tới cuối" | Hoãn | Bài học mới có ở một đồ án (nguồn B); quy tắc từ một đồ án vào với hiệu lực Khuyến nghị, chưa cần ngay | Đề xuất QA v0.2 K-10 ("chưa có quy tắc core tương ứng") | Lặp ở đồ án thứ hai, hoặc khi viết agent `intake`, `project-manager` thấy cần ghi vào khuôn giao việc |

## Nguồn

- Mục 1: `kit-additions.md` (41 đề xuất của đợt hợp nhất v0.1), kết luận ở PM mục 7 và QA mục 7; quyết định chủ kit 6.
- Mục 2: PM mục 4.1, 4.3; quyết định chủ kit 14, 21; số dòng agent đếm bằng `tools/check-kit.mjs` (K11).
- Mục 1–4 sau soát v0.1: trạng thái BL-03, BL-05, BL-14, BL-22 và mục BL-23 theo `reviews/response-kit-v0.1.md`; BL-25 và ghi chú K11 của BL-14 theo mục "Lượt 2" của file đó.
- Mục 3, 4: quyết định chủ kit 12, 15, 18–22; bản gom `CHANGELOG.md` mục "Để sau" (commit mốc `ccf6531`); bàn giao giữa các cụm viết v0.1.
- v0.2 (cụm 8-0): BL-10, BL-11 theo quyết định chủ kit 26; BL-27 → BL-31 theo quyết định chủ kit 25, 26, 32, bản gộp hướng dẫn v0.2 (G-11) và đề xuất tiếp nhận của PM.
