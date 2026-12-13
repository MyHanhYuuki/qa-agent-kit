# Các topic của kit (topics)

Mỗi thư mục con là một topic: tài liệu và code mẫu riêng của một kiểu test với một công cụ, đọc cùng tài liệu core.

- **Topic có sẵn**: 1 (`web-api-playwright`)
- **Topic dự kiến v0.2**: `security-web-api`, `performance-k6`, `database-sql`, `mobile-appium`, `ai-chatbot-llm`
- **Quy ước tên**: `<đối tượng>-<công cụ>`; tên file `<loại>-<topic>.<đuôi>`
- **Chỉ ở kit**: README này không copy sang đồ án; README của từng topic thì có (`readme-<topic>.md`)

## Mục tiêu

- Tách phần riêng của từng kiểu test khỏi core: pipeline cụ thể, quy tắc và bài học gắn công cụ, phiếu môi trường, công cụ và code mẫu.
- Mỗi kiểu test một pipeline thẳng, không rẽ nhánh theo loại test; kiểu test chưa có topic thì viết topic trước, không tự chế pipeline (CK-KICKOFF-01).

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `web-api-playwright/` | Topic test web (màn hình, luồng người dùng) và REST API bằng Playwright + TypeScript; pipeline [0] → [9], quy tắc `PW-nn`, bài học `LPW-nn`, code mẫu | Người dùng cần test web hay API bằng Playwright | AI mở đồ án; agent sau khi copy | Người giữ kit |

## Lộ trình

| Topic | Đối tượng, công cụ | Phiên bản dự kiến |
|---|---|---|
| `web-api-playwright` | Web và REST API, Playwright + TypeScript | v0.1 (có sẵn) |
| `security-web-api` | Bảo mật web và API (OWASP) | v0.2 |
| `performance-k6` | Hiệu năng, k6 | v0.2 |
| `database-sql` | Cơ sở dữ liệu, SQL | v0.2 |
| `mobile-appium` | Ứng dụng di động, Appium | v0.2 |
| `ai-chatbot-llm` | Chatbot dùng LLM | v0.2 |

- Thứ tự nguồn khi viết topic mới (quyết định chủ kit 19): topic `web-api-playwright` đã soát (khuôn, cấu trúc file) → đồ án của chủ kit → repo cùng chủ đề của nguồn A (chỉ lấy ý, viết lại) → nguồn uy tín (OWASP, tài liệu chính thức của công cụ, ISTQB đã kiểm).
- Topic viết như bình thường, không gắn nhãn nháp; hiệu lực của từng quy tắc vẫn theo nguồn (Bắt buộc / Khuyến nghị).
- Mã của topic mới: 2–3 chữ ghi trong pipeline của topic (vd `SEC-nn`, `LSEC-nn`), theo [doc-standard-core.md](../core/doc-standard-core.md) mục 9.

## Khuôn file của một topic

Theo topic có sẵn; năm file đầu và README là bắt buộc, các file còn lại khi topic cần.

| File trong `topics/<topic>/` | Nội dung | Bắt buộc |
|---|---|---|
| `README.md` | Thứ tự đọc, bảng file, sơ đồ file nào dẫn tới file nào (copy thành `readme-<topic>.md`) | Có |
| `pipeline-<topic>.md` | Bước, agent tham gia (danh sách copy), HITL, phân loại kết quả, chạy tiếp, định nghĩa xong | Có |
| `rules-<topic>.md` | Quy tắc riêng có mã, khối Quy tắc / Vì sao / Kiểm bằng / Hiệu lực / Nguồn | Có |
| `lessons-learned-<topic>.md` | Bài học riêng có mã, theo quy ước của `lessons-learned-core.md` | Có |
| `setup-env-<topic>.md` | Phiếu người dùng điền trước bước 0 | Có |
| `tooling-<topic>.md` | Công nghệ, cấu trúc thư mục, lệnh, hợp đồng script, khuôn file mà script đọc | Có |
| `glossary-<topic>.md` | Thuật ngữ riêng của topic | Khi có thuật ngữ riêng |
| `guide-automation-<topic>.md` | Cách dựng, chạy, mở rộng bộ test | Khi có code test |
| `mcp-<topic>.md` | MCP server, công cụ được cấp cho từng agent | Khi agent dùng MCP |
| `template-requirement-<topic>.md` | Khung đầu vào của bước 1 | Khi đầu vào có dạng máy đọc |
| `example-test-plan-<topic>.md` | Kế hoạch kiểm thử đã điền | Khi có đồ án mẫu |
| `starter/` | Code mẫu copy vào gốc repo đồ án, có `README.md` | Khi có code mẫu |

## Liên hệ với thư mục khác

- `core/`: mỗi file `<loại>-<topic>.md` đọc sau file `<loại>-core.md` cùng loại ([core/README.md](../core/README.md)).
- `agents/`: bảng "Agent tham gia" của `pipeline-<topic>.md` quyết định agent nào được copy; agent gắn công cụ mang hậu tố công cụ.
- `tools/check-kit.mjs`: kiểm mỗi topic có pipeline, README; bảng công cụ MCP khớp agent; đích copy không trùng.

## Nguồn

- Tên và lộ trình topic: quyết định chủ kit 17, 18, 19 (nguồn K); khuôn file: bản gom `AGENTS.md` mục 2 (pipeline, rules, lessons, setup-env, tooling) và các file của topic `web-api-playwright`.
