# Các topic của kit (topics)

Mỗi thư mục con là một topic: tài liệu và code mẫu riêng của một kiểu test với một công cụ, đọc cùng tài liệu core.

- **Topic có sẵn**: 6 (`web-api-playwright`, `security-web-api`, `performance-k6`, `database-sql`, `api-contract-pact`, `api-fuzzing-schemathesis`)
- **Chatbot**: không làm topic, xem bảng mục tiêu
- **Topic tương lai**: `mobile-appium`
- **Quy ước tên**: `<đối tượng>-<công cụ>`; tên file `<loại>-<topic>.<đuôi>`
- **Chỉ ở kit**: README này không copy sang đồ án; README của từng topic thì có (`readme-<topic>.md`)

## Mục tiêu

- Tách phần riêng của từng kiểu test khỏi core: pipeline cụ thể, quy tắc và bài học gắn công cụ, phiếu môi trường, công cụ và code mẫu.
- Mỗi kiểu test một pipeline thẳng, không rẽ nhánh theo loại test; kiểu test chưa có topic thì viết topic trước, không tự chế pipeline (CK-KICKOFF-01).

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `web-api-playwright/` | Topic test web (màn hình, luồng người dùng) và REST API bằng Playwright + TypeScript; pipeline [0] → [9], quy tắc `PW-nn`, bài học `LPW-nn`, code mẫu | Người dùng cần test web hay API bằng Playwright | AI mở đồ án; agent sau khi copy | Người giữ kit |
| `api-contract-pact/` | Topic nhóm API nâng cao: kiểm thử hợp đồng do phía gọi API (consumer) dẫn dắt, bằng Pact JS, Pact Broker, kèm phần chịu lỗi bằng Toxiproxy, trên microservice chạy cục bộ, tự đủ (không có topic nền); quy tắc `CDC-nn`, bài học `LCDC-nn`, khung kế hoạch hợp đồng, đối chứng âm NC, kịch bản RS, code mẫu | Người dùng cần kiểm thử tương tác HTTP giữa các dịch vụ (consumer → provider), tương thích phiên bản, chịu lỗi của một đường gọi | AI mở đồ án; agent sau khi copy | Người giữ kit |
| `api-fuzzing-schemathesis/` | Topic nhóm API nâng cao: fuzz API theo đặc tả OpenAPI bằng Schemathesis, kèm thuộc tính bằng Hypothesis, trên hệ thống cục bộ, tự đủ (không có topic nền); quy tắc `FZ-nn`, bài học `LFZ-nn`, khung kế hoạch fuzz, triage theo chữ ký, NC, code mẫu Python | Người dùng cần fuzz REST API theo đặc tả OpenAPI hay kiểm thuộc tính nghiệp vụ của API bằng dữ liệu sinh tự động | AI mở đồ án; agent sau khi copy | Người giữ kit |
| `security-web-api/` | Topic kiểm thử bảo mật động web và REST API chạy cục bộ, Playwright + ZAP trong Docker, topic nền `web-api-playwright`; pipeline có `[4z]`, quy tắc `SEC-nn`, bài học `LSEC-nn`, khung RoE, code mẫu | Người dùng cần kiểm thử bảo mật web hay API | AI mở đồ án; agent sau khi copy | Người giữ kit |
| `performance-k6/` | Topic kiểm thử hiệu năng phía máy chủ qua HTTP bằng k6 trong Docker, tự đủ (không có topic nền); pipeline có cổng pre-flight, quy tắc `PF-nn`, bài học `LPF-nn`, khung mô hình tải, code mẫu | Người dùng cần đo hiệu năng API hay trang web trên hệ thống cục bộ | AI mở đồ án; agent sau khi copy | Người giữ kit |
| `database-sql/` | Topic kiểm thử cơ sở dữ liệu quan hệ bằng SQL, pytest, psycopg trên PostgreSQL cục bộ, tự đủ (không có topic nền); pipeline có bản chụp ghim checksum và kiểm "không để lại dấu", quy tắc `DB-nn`, bài học `LDB-nn`, khung sổ truy vấn đối soát, code mẫu | Người dùng cần kiểm thử schema, ràng buộc, logic trong CSDL, giao dịch, migration hay đối soát dữ liệu | AI mở đồ án; agent sau khi copy | Người giữ kit |

## Lộ trình

| Nhóm | Topic | Đối tượng, công cụ | Phiên bản dự kiến |
|---|---|---|---|
| Web và API | `web-api-playwright` | Web và REST API, Playwright + TypeScript | v0.1 (có sẵn) |
| API nâng cao | `api-contract-pact` | Kiểm thử hợp đồng giữa dịch vụ, Pact JS + Pact Broker; chịu lỗi bằng Toxiproxy | v0.3 (đang làm) |
| API nâng cao | `api-fuzzing-schemathesis` | Fuzz API theo đặc tả, kiểm thử dựa trên thuộc tính, Schemathesis + Hypothesis | v0.3 (đang làm) |
| Bảo mật | `security-web-api` | Bảo mật web và API (OWASP), Playwright + ZAP | v0.2 (có sẵn) |
| Hiệu năng | `performance-k6` | Hiệu năng phía máy chủ qua HTTP, k6 | v0.2 (có sẵn) |
| Cơ sở dữ liệu | `database-sql` | Cơ sở dữ liệu quan hệ, SQL, pytest + psycopg | v0.2 (có sẵn) |
| Di động | `mobile-appium` | Ứng dụng di động, Appium | Tương lai |
| Chatbot | `ai-chatbot-llm` | Chatbot dùng LLM | Không làm; xem [ai-chatbot-testing](https://github.com/MyHanhYuuki/ai-chatbot-testing) |

- Thứ tự nguồn khi viết topic mới (quyết định chủ kit 19): topic `web-api-playwright` đã soát (khuôn, cấu trúc file) → đồ án của chủ kit → tài liệu tham khảo cùng chủ đề (chỉ lấy ý, viết lại bằng lời của kit, không trích dẫn) → nguồn uy tín (OWASP, tài liệu chính thức của công cụ, ISTQB đã kiểm).
- Topic viết như bình thường, không gắn nhãn nháp; hiệu lực của từng quy tắc vẫn theo nguồn (Bắt buộc / Khuyến nghị).
- Nhóm API nâng cao (v0.3, quyết định chủ kit 46) gồm kỹ thuật áp lên API: contract testing là kỹ thuật kiểm thử tích hợp, fuzzing và kiểm thử dựa trên thuộc tính là sinh dữ liệu test tự động; không phải kiểu test ngang hàng bảo mật, hiệu năng. Tên topic của nhóm bắt đầu bằng `api-`.
- Mã của topic: tiền tố đã chốt cho v0.2 (`SEC-`, `PF-`, `DB-`, `MOB-`, `AI-`) và v0.3 (`CDC-`, `FZ-`; bài học thêm `L`) và luật đặt tên họ checklist ở [doc-standard-core.md](../core/doc-standard-core.md) mục 9; ghi ở nhãn **Mã topic** của pipeline (`XX-nn` quy tắc, `LXX-nn` bài học).
- Topic tấn công hay tạo tải ghi nhãn `- **Tác động lên đích**: có` ở pipeline: URL đích mặc định trong code mẫu và phiếu setup-env là `localhost`, `127.0.0.1` hay tên dịch vụ Docker, code mẫu có script `check-target` (C-47; K22 của `tools/check-kit.mjs`).

## Khuôn file của một topic

Theo topic có sẵn; README và sáu file kế tiếp là bắt buộc, các file còn lại khi topic cần.

| File trong `topics/<topic>/` | Nội dung | Bắt buộc |
|---|---|---|
| `README.md` | Mục "Cách dùng" (mở đồ án mới, thêm feature vào đồ án đã có, cấu trúc đồ án sau khi copy); hai mục sơ đồ `## Agent của topic`, `## Cấu trúc vận hành` (ý dưới bảng); thứ tự đọc, bảng file, sơ đồ file nào dẫn tới file nào (copy thành `readme-<topic>.md`) | Có |
| `pipeline-<topic>.md` | Nhãn **Agent tham gia** (danh sách copy), **Mã topic**, **Topic nền** (khi có); thẻ bước theo khung `[0]` → `[9]`; bảng cổng mục 5.1; nhãn kết quả theo nhóm chung mục 6.1; bảng chạy tiếp mục 8.2 (nơi duy nhất); định nghĩa xong (luật chung: `pipeline-principles-core.md` mục 3, 10 → 12) | Có |
| `rules-<topic>.md` | Quy tắc riêng có mã, khối Quy tắc / Vì sao / Kiểm bằng / Hiệu lực / Nguồn | Có |
| `lessons-learned-<topic>.md` | Bài học riêng có mã, theo quy ước của `lessons-learned-core.md` | Có |
| `setup-env-<topic>.md` | Phiếu người dùng điền trước bước 0 | Có |
| `tooling-<topic>.md` | Công nghệ, cấu trúc thư mục (nhãn **Thư mục bỏ qua** ở mục 2), lệnh, hợp đồng script, khuôn file mà script đọc (khối code ở mục 5); bảng công cụ của agent khi topic không có `mcp-<topic>.md` | Có |
| `checklist-<topic>.md` | Họ checklist riêng của topic mà qa-reviewer đọc sau họ chung | Có |
| `glossary-<topic>.md` | Thuật ngữ riêng của topic | Khi có thuật ngữ riêng |
| `guide-automation-<topic>.md` | Cách dựng, chạy, mở rộng bộ test | Khi có code test |
| `mcp-<topic>.md` | MCP server, công cụ được cấp cho từng agent | Khi agent dùng MCP |
| `template-requirement-<topic>.md` | Khung đầu vào của bước 1 | Khi đầu vào có dạng máy đọc |
| `template-<loại>-<topic>.md` | Khung riêng của topic (vd quy tắc tham gia RoE, mô hình tải) | Khi topic cần |
| `example-test-plan-<topic>.md` | Kế hoạch kiểm thử đã điền | Khi có đồ án mẫu |
| `starter/` | Code mẫu copy vào gốc repo đồ án, có `README.md` | Khi có code mẫu |

Hai mục sơ đồ của `README.md`, đặt sau "Cách dùng", trước "File", theo [doc-standard-core.md](../core/doc-standard-core.md) mục 11:

- `## Agent của topic`: agent theo bước, khớp đúng bảng vai ở `pipeline-<topic>.md` mục 3 (tên agent, bước, đầu ra), file chính mỗi agent đọc hay ghi (tên ngắn), cổng của người, vòng soát của qa-reviewer, orchestrator; tối đa khoảng 24 nút, chi tiết để ở pipeline.
- `## Cấu trúc vận hành`: những gì chạy trên máy khi chạy thật: phiên AI, script npm, công cụ chạy test, hệ thống được test, chặn đích theo `qa-targets.json`, nơi ghi kết quả, CI (không gửi request tới đích); subgraph cho máy, Docker, repo, CI; chỉ ghi điều có trong tooling và code mẫu của topic.

Ngoài thư mục topic, mỗi topic có: lệnh `commands/qa-orchestrator-<topic>.md` (copy thành `.claude/commands/qa-orchestrator.md`; giao thức chung ở `pipeline-principles-core.md` mục 12); agent mới của topic trong `agents/`; một dòng ở bảng lộ trình của file này, `AGENTS.md` mục 2 và `README.md` của kit. Topic có nhãn **Topic nền** nhận thêm file và code mẫu của topic nền lúc copy (bảng copy ở [kickoff-checklist-core.md](../core/kickoff-checklist-core.md) mục 2).

## Liên hệ với thư mục khác

- `core/`: mỗi file `<loại>-<topic>.md` đọc sau file `<loại>-core.md` cùng loại ([core/README.md](../core/README.md)).
- `agents/`: bảng "Agent tham gia" của `pipeline-<topic>.md` quyết định agent nào được copy (agent `intake` luôn copy); agent gắn công cụ mang hậu tố công cụ; agent chung nhận công cụ của topic lúc copy.
- `commands/`: một lệnh điều phối mỗi topic.
- `tools/check-kit.mjs`: kiểm mỗi topic có pipeline, README; bảng công cụ MCP khớp agent; đích copy không trùng.

## Nguồn

- Tên và lộ trình topic: quyết định chủ kit 17, 18, 19 (nguồn K); khuôn file: bản gom `AGENTS.md` mục 2 (pipeline, rules, lessons, setup-env, tooling) và các file của topic `web-api-playwright`.
- v0.3 (cụm 9a): topic `api-contract-pact`, nhóm API nâng cao (quyết định chủ kit 45, 46).
- v0.3 (cụm 9b): topic `api-fuzzing-schemathesis`, nhóm API nâng cao (quyết định chủ kit 46, 47).
- v0.2 (cụm 8-0): `checklist-<topic>.md`, lệnh theo topic, topic nền, `template-<loại>-<topic>.md` theo hướng dẫn PM v0.2 mục 1.1, 1.5, 3.2 và quyết định chủ kit 24; tiền tố và họ checklist theo G-01, G-13.
