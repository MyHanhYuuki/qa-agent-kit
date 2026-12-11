# qa-agent-kit

Bộ kiến thức cho đội AI agent làm kiểm thử: quy tắc, chuẩn, định nghĩa agent, pipeline và bài học rút từ đồ án thật, để đồ án mới chỉ cần cung cấp môi trường test.

- **Phiên bản**: v0.1 (xem `CHANGELOG.md`)
- **Topic**: `e2e-api-playwright` (web E2E và API bằng Playwright + TypeScript)
- **Nguồn**: đồ án Playwright đã hoàn tất: 5 feature, 231 test case, 57 bug, 24 mục nhật ký AI
- **Dùng với**: Claude Code (agent trong `.claude/agents/`, lệnh trong `.claude/commands/`)

## Cấu trúc

```
AGENTS.md                cửa vào cho AI: chọn topic, copy gì, đọc theo thứ tự nào
agents/                  kho agent chung; mỗi agent ghi dùng khi nào, kỹ thuật nào
commands/                qa-orchestrator.md (điều phối theo pipeline của topic)
core/                    đúng với mọi kiểu test
  rules-core.md              12 lời dặn + quy tắc R1–R31 (nguyên văn)
  pipeline-principles-core.md
  lessons-learned-core.md    nhật ký AI, mục đúng với mọi kiểu test
  doc-standard-core.md, glossary-core.md
topics/<topic>/          riêng từng kiểu test
  pipeline-<topic>.md        các bước + agent tham gia
  rules-<topic>.md
  lessons-learned-<topic>.md
  guide-automation-, build-spec-, mcp-, example-test-plan-, diagram-…-<topic>   tài liệu nguyên văn bổ trợ
  setup-env-<topic>.md       phiếu người dùng điền
  tooling-<topic>.md         cấu trúc, lệnh, hợp đồng script
  starter/                   code mẫu
```

## Cách dùng

1. Mở đồ án mới, đưa cho AI: "Đọc `AGENTS.md` của qa-agent-kit và mở đồ án theo topic `<topic>`".
2. Điền phiếu `setup-env-<topic>.md`.
3. Chạy `/qa-orchestrator <feature>`.
4. Cuối đồ án, đưa bài học về kit theo `AGENTS.md` mục 5.

## Nguyên tắc thiết kế

- **Đồ án tự chứa đủ**: file của kit được copy vào đồ án, đồ án không phụ thuộc kit.
- **Một kho agent**: agent gắn với công cụ có tên công cụ (`script-gen-playwright`), agent không gắn công cụ dùng cho mọi topic.
- **Pipeline theo topic**: mỗi kiểu test một pipeline thẳng, không rẽ nhánh theo loại test.
- **Hai tầng quy tắc và bài học**: core cho mọi kiểu test, topic cho phần riêng.
- **Rút từ việc đã làm**: chỉ đưa vào kit thứ đã dùng thật ở một đồ án.
