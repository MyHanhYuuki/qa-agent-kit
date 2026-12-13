# Lệnh điều phối (commands)

Lệnh slash của Claude Code điều phối pipeline QA: gọi agent theo bước, gọi qa-reviewer sau mỗi bước, dừng ở cổng của người và chạy tiếp từ file kết quả.

- **Lệnh**: 1 (`/qa-orchestrator`)
- **Đích khi copy**: `.claude/commands/qa-orchestrator.md`; README này thành `docs/qa-kit/readme-commands.md`
- **Pipeline thực thi**: `pipeline-web-api-playwright.md`, bước [1] → [9]
- **Luật chung**: `pipeline-principles-core.md`; orchestrator là nơi thực thi, lệch thì sửa cả hai cùng commit (C-31)

## Mục tiêu

- Một chỗ thực thi luật vận hành: thứ tự bước, luật lượt 2, luật trước lần chạy chính thức, vòng healer, cổng HITL và cổng commit / push, trạng thái `.qa-state.json`, chạy tiếp (Resume).
- Quy ước link: README này được copy sang `docs/qa-kit/`, còn file lệnh nằm ở `.claude/commands/`, nên tên file ghi trong dấu `…`, không làm link.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `qa-orchestrator.md` | Lệnh `/qa-orchestrator <feature> [--from=<bước>]`: pipeline, review sau mỗi bước, HITL #1 → #3, vòng healer, bước 6 → 9, test lại, Resume | Bắt đầu hay chạy tiếp một feature; test lại sau khi bug được sửa | Claude Code (phiên chính) khi người dùng gõ lệnh | Người giữ kit; đổi thì cập nhật `pipeline-<topic>.md` cùng commit (C-31) |

## Liên hệ với thư mục khác

- Sau khi copy: lệnh này nằm ở `.claude/commands/qa-orchestrator.md`, README này là `docs/qa-kit/readme-commands.md`. Orchestrator là lệnh, không phải file agent.
- Gọi các agent ở `agents/` (sau khi copy: `.claude/agents/`) theo bảng vai ở `pipeline-<topic>.md` mục 3.
- Đọc `docs/qa-kit/pipeline-<topic>.md` (bước, bảng chạy tiếp mục 8.2, test lại mục 9, hoàn tất mục 10) và `docs/qa-kit/pipeline-principles-core.md` (luật soát, tạm dừng).
- Ghi `qa-runs/<feature>/.qa-state.json` (không commit), câu trả lời HITL và mốc `Chốt HITL #1` vào `q-and-a.md`, mục "Quyết định HITL #3" vào `triage.md`, `session-notes.md` trước khi nén ngữ cảnh, RTM bằng script của topic; trình danh sách commit cho người dùng (C-35).
- Khi lệch với `pipeline-<topic>.md` hay `rules-*`: file đó thắng, sửa lệnh này cùng commit (thứ tự hiệu lực ở `rules-core.md` mục 1).
- Sơ đồ bước và agent: `readme-agents.md` (README của `agents/`); sơ đồ đầy đủ: `pipeline-<topic>.md` mục 2.

## Nguồn

- Bảng file: phần mở đầu và các mục của `qa-orchestrator.md` (kit v0.1).
- Quy ước README và tên khi copy: quyết định chủ kit 22.
