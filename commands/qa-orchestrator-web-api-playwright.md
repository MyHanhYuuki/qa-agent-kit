# qa-orchestrator

Lệnh điều phối pipeline QA của một feature web / API: gọi agent theo thẻ bước và qa-reviewer, dừng ở cổng của người.

- **Dùng khi**: `/qa-orchestrator <feature>`, feature web / API của topic web-api-playwright
- **Pipeline**: `docs/qa-kit/pipeline-web-api-playwright.md`, `[0a]` → `[9]`; giao thức: `pipeline-principles-core.md` mục 12
- **Khi lệch**: `rules-*` → `pipeline-*` → file này → agent; file thua: `rules-core.md` mục 1
- **Nguồn**: đồ án mẫu, dùng thật ở 5 feature

## Tóm tắt

Chạy pipeline QA cho một chức năng: `intake` tiếp nhận ở `[0a]`, 6 agent theo bước (test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter) chạy tuần tự, **qa-reviewer soát lại sau mỗi bước**, dừng ở 4 cổng HITL (#0 → #3) và cổng commit / push.

Lệnh này chỉ giữ phần riêng của topic (`pipeline-principles-core.md` mục 12.7). Luật chung đọc ở core, không chép lại:

| Việc | Ở đâu |
|---|---|
| Gọi lệnh, tiếp nhận trước mọi request | `pipeline-principles-core.md` mục 12.1, 3.2 |
| Một bước: gọi agent, kiểm đầu ra, máy kiểm, qa-reviewer, cổng | mục 12.2; vòng soát, làm lại, lượt 2: mục 4, 4.1, 4.2 |
| Luật trước lần chạy chính thức | mục 4.3; topic: `pipeline-web-api-playwright.md` mục 5.2 |
| Soát đủ mà không tốn thừa; chạy thử, chạy song song | mục 4.4, 6 |
| Không tái hiện được một phát hiện của qa-reviewer | mục 5 |
| Phiếu HITL, ghi quyết định, duyệt một phần | mục 12.3; mẫu tin nhắn của topic: `pipeline-web-api-playwright.md` mục 5.1 |
| Vòng sửa testware (2 vòng mỗi TC) | mục 12.4; topic: thẻ "Bước 5" |
| Trạng thái, mốc cổng, ghi chú phiên | mục 7 |
| Báo tiến độ, dừng ngoài cổng | mục 12.6 |

## Cách dùng

```
/qa-orchestrator <feature>                # vd (đồ án mẫu): /qa-orchestrator saucedemo-login-screen
/qa-orchestrator <feature> --from=<bước>  # chạy tiếp từ bước: intake|design|impl|script|execute|report
```

- `<feature>` ứng với thư mục `qa-runs/<feature>/`; tên theo `pipeline-web-api-playwright.md` mục 7.
- Chưa có `qa-runs/<feature>/intake.md` mang mốc `Chốt HITL #0`: chạy `[0a]` trước, chưa mở trình duyệt, chưa gửi request (C-47).
- Không có `--from`: suy việc tiếp theo từ bảng chạy tiếp ở `pipeline-web-api-playwright.md` mục 8.2 (bảng duy nhất; lệnh này không chép).

## State: `qa-runs/<feature>/.qa-state.json`

Chỉ lưu những thứ **không suy ra được từ file kết quả** (file này không commit):

```json
{ "feature": "<feature>", "kit_version": "<vX.Y.Z>", "hitl_pending": null, "heal_counters": {}, "last_run_id": null, "last_error": null }
```

- `hitl_pending`: `"HITL #0"` | `"HITL #1"` | `"HITL #2"` | `"HITL #3"` | `"Test lại"` (cổng của luồng test lại: duyệt bộ hồi quy, chốt `Closed` / `Reopened`; mốc ở mục "Kế hoạch test lại" của `triage.md`) | `null`
- Khuôn này trùng từng chữ với khuôn ở `docs/qa-kit/pipeline-principles-core.md` mục 7; nghĩa từng trường ở đó.
- Mốc cổng có commit của topic: `Chốt HITL #0` ở `intake.md`, `Chốt HITL #1` (và `Chốt HITL #1 (bổ sung n)`) ở `q-and-a.md`, `status = approved` ở `test-cases.csv`, mục "Quyết định HITL #3" ở `triage.md`.

## Bước

Mỗi bước: đọc thẻ bước ở `pipeline-web-api-playwright.md` mục 4 (agent, đầu vào, đầu ra, dòng "Orchestrator kiểm", "Máy kiểm", rẽ nhánh), làm theo mục 12.2 của core. Bảng dưới chỉ ghi cổng và lệnh riêng của topic.

| Bước | Agent / người làm | Tên bước review | Sau bước |
|---|---|---|---|
| `[0a]` tiếp nhận | intake | `intake` | HITL #0, hoặc gộp HITL #1 (core mục 3.2); duyệt: lần đầu copy kit, bước `[0]` |
| `[0]` dựng dự án | orchestrator (một lần cho repo) | không | smoke fail được (C-02) |
| `[1]` phân tích | test-design | `test-design` | HITL #1 |
| `[2]` test case | test-impl | `test-impl` | HITL #2 |
| `[3]` code test | script-gen-playwright | `script-gen` | luật trước lần chạy chính thức (mục 5.2) |
| `[4]` chạy, phân loại | executor-playwright | `executor` | rẽ nhánh của thẻ bước 4 |
| `[5]` sửa code test | healer-playwright | `healer` | executor-playwright chạy lại tập con |
| `[6]` bug report | bug-reporter | `defects` (cùng `[7]`) | soát cùng `[7]` |
| `[7]` RTM | orchestrator (`npm run rtm -- <feature>`) | `defects` | chốt flaky khi còn `flaky`, rồi `[8]` |
| `[8]` review cuối | qa-reviewer | `final` | cổng commit / push (C-35) |
| `[9]` hoàn tất đợt | orchestrator, qa-reviewer | `completion` | người duyệt duyệt báo cáo |

- Test lại sau khi bug được sửa: `pipeline-web-api-playwright.md` mục 9 (cổng `"Test lại"`), không chạy lại cả pipeline.
- **Nguyên tắc**: chỉ orchestrator gọi agent. Agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
- **Đổi file này hoặc `.claude/agents/*.md`**: cập nhật `docs/qa-kit/pipeline-web-api-playwright.md` (và bảng công cụ ở `docs/qa-kit/mcp-web-api-playwright.md` mục 3 khi đổi `tools:`) trong cùng commit (C-31).

## Bước [0a]: tiếp nhận

1. Gọi agent `intake` với lời yêu cầu nguyên văn và nơi để tài liệu; agent ghi `qa-runs/<feature>/intake.md` và mục "Tiếp nhận" của `qa-runs/<feature>/q-and-a.md`.
2. Kiểm: mọi ô của `intake.md` có nguồn hoặc nhãn `Giả định` / `Thiếu`; mục "Đích được phép" có ít nhất một host; không có chuỗi giống mật khẩu, token (C-39).
3. Gọi `qa-reviewer` (intake) → `reviews/review-intake.md`, checklist CK-INT; không gọi được thì tự soát theo core mục 4.1.
4. Đích mới, production, bên thứ ba hoặc có câu blocking: đặt `hitl_pending = "HITL #0"`, gửi phiếu theo core mục 12.3 kèm danh sách đích để xác nhận. Không thì ghi **Trạng thái** "gộp HITL #1" ở `intake.md`, tóm tắt intake đi kèm phiếu HITL #1.
5. Duyệt: ghi mốc `Chốt HITL #0` ở đầu `intake.md`, chép danh sách đích vào phiếu `setup-env-web-api-playwright.md` và `qa-targets.json`, đặt `hitl_pending = null`.
6. Lần đầu, đúng thứ tự của `kickoff-checklist-core.md`: copy kit (CK-KICKOFF-07 → 10, 21), phiếu setup-env (CK-KICKOFF-02 → 06), bước `[0]` (CK-KICKOFF-11), `CLAUDE.md` và `docs/ai-log.md` (CK-KICKOFF-12, 13), kế hoạch test, họp khởi động, requirement (CK-KICKOFF-14 → 16), soát kế hoạch (CK-KICKOFF-17); feature sau: viết `requirement/requirement.md` theo thẻ `[0a]`.
7. Phiếu HITL #1 của feature đầu kèm duyệt kế hoạch test (CK-KICKOFF-17); chưa duyệt thì không sang bước `[2]`.
8. Khám phá hay chạy gặp đích ngoài danh sách: dừng, đặt `hitl_pending = "HITL #0"`, gửi phiếu HITL #0 bổ sung (core mục 3.2).

## Lệnh của topic

| Việc | Lệnh | Ai chạy |
|---|---|---|
| Máy kiểm tài liệu, trước **mỗi** lượt qa-reviewer; còn ❌ thì trả agent của bước sửa trước | `npm run check:docs -- <feature>` | orchestrator |
| Máy kiểm code (bước 3, 5, 6) | `npm run typecheck`, `npm run lint` (0 error) | agent của bước; orchestrator kiểm lại |
| Lần chạy chính thức | `npm run test:run -- <feature> --official` (feature `-api` thêm `--include-full`); tập con: `-g "TC-001\|TC-004" --triggered-by healer-round-N` | chỉ executor-playwright |
| Evidence | `npm run test:evidence -- <feature> --official` | chỉ executor-playwright |
| Chốt flaky | `npm run test:stability -- <feature> --official 10 -g "TC-xxx"` (web thêm `--cpu 4`) | chỉ executor-playwright |
| Tái hiện độc lập | `npm run repro -- <feature>` | bug-reporter |
| RTM | `npm run rtm -- <feature>` (không làm tay) | orchestrator |
| Chạy thử, chạy của reviewer, chạy bằng server giả | `npx playwright test <spec> -g "<TC>" --reporter=json`, kết quả ra thư mục nháp, không ghi vào `qa-runs/` (PW-20, LC-15) | mọi agent khác executor-playwright |

- Nhãn kết quả của topic (`real-bug`, `script-issue`, `env-issue`, `spec-gap`, `flaky`, `needs-manual-fix`): `pipeline-web-api-playwright.md` mục 6.1; nhóm chung ở core mục 11. `needs-manual-fix` do orchestrator gắn khi `heal_counters[tc] >= 2`.
- Phiếu HITL #3 kèm: bug đã biết chưa có report, danh sách TC `flaky`, kết quả test tay M2, M7 cần xác nhận, câu hỏi `spec-gap` (`pipeline-web-api-playwright.md` mục 5.1); bug bị bác đi theo mục 5.3.
- Bước 6: test của bug đã duyệt giữ trạng thái fail theo PW-17, PW-18; giao script-gen-playwright (không phải healer-playwright) đánh dấu, orchestrator ghi `BUG-xx` ở câu đầu cột `notes` của TC, rồi executor-playwright chạy chính thức `-g` các TC đó (thẻ "Bước 6").
- Bước 8: in tóm tắt số TC, Passed / Failed, số bug, % AC đạt; trình danh sách commit, chờ người dùng duyệt (C-35). Feature chỉ hoàn tất sau cổng này.
- Trước khi nén ngữ cảnh hay chuyển phiên: ghi `qa-runs/<feature>/session-notes.md` theo core mục 7.

## Nguồn

- Thân bài: nguồn P: `.claude/commands/qa-orchestrator.md` (`867d71c`); v0.2 (cụm 8-0) đổi tên theo topic và rút gọn: giao thức chung chuyển sang `pipeline-principles-core.md` mục 12, thẻ bước, mẫu tin nhắn HITL và bảng chạy tiếp chỉ ở `pipeline-web-api-playwright.md` mục 4, 5.1, 8.2 (hướng dẫn PM v0.2 mục 3.2; quyết định chủ kit 24).
- Giữ nguyên văn P: khuôn trạng thái, dòng "Nguyên tắc", dòng "Đổi file này", lệnh chạy chính thức, chạy lại tập con, chốt flaky, chạy thử.
- Tên ở kit `commands/qa-orchestrator-web-api-playwright.md`, copy thành `.claude/commands/qa-orchestrator.md` (bảng copy ở `kickoff-checklist-core.md` mục 2).
- Thêm ở v0.2: bước `[0a]`, HITL #0, giá trị `"HITL #0"` của `hitl_pending` (quyết định chủ kit 30; đề xuất tiếp nhận của PM, bản lưu chỉ ở kit).
- `kit_version`: nguồn L: `.claude/commands/qa-orchestrator.md` trường `pipeline_version` (ý); ô phiên bản do `kickoff-copy.mjs` điền lúc copy thay cho số cứng (W bài học 2).
- Không lấy: "approve-all" của L; chế độ bỏ qua HITL #2.
