# Hướng dẫn cho AI agent: dùng qa-agent-kit để mở một đồ án test

Cửa vào cho AI: đọc file này trước, chọn topic, copy đúng file sang đồ án mới, rồi làm theo pipeline của topic.

- **Kit gồm**: kho agent chung, lệnh điều phối, tài liệu core (đúng với mọi kiểu test), tài liệu topic (riêng từng kiểu test)
- **Topic có sẵn**: `e2e-api-playwright` (web E2E và API bằng Playwright)
- **Người dùng cần cung cấp**: môi trường test và phiếu `setup-env-<topic>.md`
- **Phiên bản**: xem `CHANGELOG.md`

## 1. Đọc theo thứ tự

1. `core/rules-core.md`: quy tắc bắt buộc (mã `C-xx`).
2. `core/pipeline-principles-core.md`: vai trò, cổng HITL, vòng review, đánh số.
3. `topics/<topic>/pipeline-<topic>.md`: các bước và agent tham gia.
4. `topics/<topic>/rules-<topic>.md`: quy tắc riêng của topic.
5. `core/lessons-learned-core.md` và `topics/<topic>/lessons-learned-<topic>.md`: chuyện đã xảy ra, để không lặp lại.
6. `topics/<topic>/setup-env-<topic>.md` và `tooling-<topic>.md`: cần gì để dựng đồ án.

## 2. Chọn topic

| Người dùng muốn test | Topic |
|---|---|
| Web (màn hình, luồng người dùng), REST API | `e2e-api-playwright` |
| Kiểu test chưa có topic | Không tự chế pipeline: báo người dùng, đề xuất viết topic mới trước (pipeline, rules, lessons, setup-env, tooling theo mẫu topic có sẵn) |

## 3. Copy sang đồ án mới

Đồ án phải **tự chứa đủ**: sau khi copy, đồ án không trỏ ngược về kit (kit có thể private).

| Từ kit | Tới đồ án |
|---|---|
| `agents/<tên>.md` (chỉ agent có trong bảng "Agent tham gia" của pipeline topic) | `.claude/agents/<tên>.md` |
| `commands/qa-orchestrator.md` | `.claude/commands/qa-orchestrator.md` |
| `core/*.md` | `docs/qa-kit/` (giữ nguyên tên file) |
| `topics/<topic>/*.md` | `docs/qa-kit/` (giữ nguyên tên file) |
| `topics/<topic>/starter/` | gốc repo đồ án, chỉnh theo `starter/README.md` |

Tên file đã ghi rõ phạm vi (`rules-core.md` khác `rules-e2e-api-playwright.md`), nên để chung một thư mục `docs/qa-kit/` không nhầm.

## 4. Sau khi copy

1. Nhờ người dùng điền `docs/qa-kit/setup-env-<topic>.md` (hoặc hỏi từng ô còn trống, gom một lần theo R14 trong `rules-core.md`).
2. Làm bước 0 của pipeline: dựng dự án, smoke test fail được, CI xanh.
3. Viết `CLAUDE.md` của đồ án: trỏ tới `docs/qa-kit/`, ghi lệnh, quy ước đặt tên, số bug trống tiếp theo, quy tắc git.
4. Ghi mục đầu tiên vào `docs/ai-log.md`: phiên bản kit đã dùng, topic, ngày.
5. Chạy `/qa-orchestrator <feature>` cho feature đầu tiên.

## 5. Cuối đồ án: đưa bài học về kit

1. Đọc `docs/ai-log.md` của đồ án, phân loại từng bài học: chung → `core/lessons-learned-core.md`, riêng → `topics/<topic>/lessons-learned-<topic>.md` (giữ nguyên văn, ghi nguồn đồ án).
2. Quy tắc mới → `rules-core.md` hoặc `rules-<topic>.md`; agent cần đổi → `agents/`.
3. Giữ nguyên văn và số mục gốc; chi tiết riêng của đồ án (tên hệ thống, mã bug) giữ làm ví dụ.
4. Ghi phiên bản mới vào `CHANGELOG.md`; hỏi người dùng trước khi commit.

## 6. Không được

- Không copy cả kho agent vào đồ án (agent không liên quan có thể bị gọi nhầm).
- Không sửa tài liệu trong kit khi đang làm đồ án; ghi vào đồ án trước, cuối đồ án mới đưa về kit.
- Không để đồ án link tới kit.
