# qa-orchestrator

Lệnh điều phối pipeline kiểm thử hợp đồng bằng Pact của một feature: gọi agent theo thẻ bước và qa-reviewer, dừng ở cổng của người.

- **Dùng khi**: `/qa-orchestrator <feature>`, feature của topic api-contract-pact
- **Pipeline**: `docs/qa-kit/pipeline-api-contract-pact.md`, `[0a]` → `[9]`; giao thức: `pipeline-principles-core.md` mục 12
- **Khi lệch**: `rules-*` → `pipeline-*` → file này → agent; file thua: `rules-core.md` mục 1
- **Nguồn**: K (viết ở v0.3, khung theo lệnh của topic database-sql)

## Tóm tắt

Chạy pipeline kiểm thử hợp đồng cho một luồng giữa các cặp consumer → provider: `intake` ở `[0a]`, 5 agent theo bước (test-design, test-impl, script-gen-pact, executor-pact, bug-reporter), **qa-reviewer soát sau mỗi bước**, project-manager soát lúc mở đồ án và cuối đợt, dừng ở HITL #0 → #3 và cổng commit / push.

Lệnh này chỉ giữ phần riêng của topic (`pipeline-principles-core.md` mục 12.7). Luật chung đọc ở core:

| Việc | Ở đâu |
|---|---|
| Gọi lệnh, tiếp nhận trước mọi request | `pipeline-principles-core.md` mục 12.1, 3.2 |
| Một bước: gọi agent, kiểm đầu ra, máy kiểm, qa-reviewer, cổng | mục 12.2; vòng soát, làm lại, lượt 2: mục 4, 4.1, 4.2 |
| Luật trước lần chạy chính thức | mục 4.3; topic: `pipeline-api-contract-pact.md` mục 5.2 |
| Phiếu HITL, ghi quyết định | mục 12.3; phần thêm của phiếu HITL #0: `pipeline-api-contract-pact.md` mục 5.1 |
| Vòng sửa testware (không có healer, về script-gen-pact) | mục 12.4 |
| Trạng thái, mốc cổng, ghi chú phiên | mục 7 |
| Báo tiến độ, dừng ngoài cổng, tạm dừng | mục 12.6, 8 |

## Cách dùng

```
/qa-orchestrator <feature>                # vd: /qa-orchestrator petclinic-owner-details
/qa-orchestrator <feature> --from=<bước>  # intake|design|impl|script|execute|report
```

- Chưa có `qa-runs/<feature>/intake.md` mang mốc `Chốt HITL #0`: chạy `[0a]` / HITL #0 trước, không request tới hệ thống (C-47).
- Không có `--from`: suy việc tiếp theo từ bảng chạy tiếp ở `pipeline-api-contract-pact.md` mục 8.2 (bảng duy nhất; lệnh này không chép).

## State: `qa-runs/<feature>/.qa-state.json`

Chỉ lưu những thứ **không suy ra được từ file kết quả** (file này không commit):

```json
{ "feature": "<feature>", "kit_version": "<vX.Y.Z>", "hitl_pending": null, "heal_counters": {}, "last_run_id": null, "last_error": null }
```

- `hitl_pending`: `"HITL #0"` | `"HITL #1"` | `"HITL #2"` | `"HITL #3"` | `"Test lại"` | `null`.
- `heal_counters`: đếm vòng sửa code test theo `TC-xxx` (tối đa 2).
- Khuôn này trùng từng chữ với khuôn ở `docs/qa-kit/pipeline-principles-core.md` mục 7; nghĩa từng trường ở đó.
- Mốc cổng có commit: `Chốt HITL #0` ở `intake.md`; `Chốt HITL #1` ở `q-and-a.md`; `Chốt HITL #2` ở `contract-plan.md`; mục "Quyết định HITL #3" ở `triage.md`. Ba nhãn đầu là mốc máy đọc của `run_tests.mjs --official`.

## Bước

Mỗi bước: đọc thẻ bước ở `pipeline-api-contract-pact.md` mục 4, làm theo mục 12.2 của core.

| Bước | Agent / người làm | Tên bước review | Sau bước |
|---|---|---|---|
| `[0a]` tiếp nhận | intake (đích, bản ghim, cặp) | `intake` | HITL #0 |
| `[0]` dựng dự án | orchestrator (một lần cho repo); project-manager soát kế hoạch | không | nguồn khớp SHA-256; bộ healthy, đúng digest; đường qua proxy chứng minh được; host lạ bị từ chối |
| `[1]` câu hỏi, tương tác nháp | test-design | `test-design` | HITL #1 (câu trả lời, quy ước) |
| `[2]` TC, kế hoạch hợp đồng | test-impl | `test-impl` | HITL #2 (TC, NC, oracle RS, N) |
| `[3]` test, lần nháp | script-gen-pact | `script-gen` | luật trước lần chạy chính thức |
| `[4]` chạy chính thức, phân loại | executor-pact | `executor` | HITL #3 khi có ứng viên bug hay `spec-gap` |
| `[5]` sửa code test | script-gen-pact | `script-gen` | executor-pact chạy lại |
| `[6]` bug report | bug-reporter | `defects` (cùng `[7]`) | soát cùng `[7]` |
| `[7]` RTM | orchestrator (`node scripts/build_rtm.mjs <feature>`) | `defects` | `[8]` |
| `[8]` review cuối | qa-reviewer | `final` | cổng commit / push (C-35) |
| `[9]` hoàn tất đợt | orchestrator, qa-reviewer, project-manager | `completion` | người duyệt duyệt báo cáo |

- **Nguyên tắc**: chỉ orchestrator gọi agent. Agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
- **Đổi file này hoặc `.claude/agents/*.md`**: cập nhật `docs/qa-kit/pipeline-api-contract-pact.md` trong cùng commit (C-31).

## Luật riêng của topic khi điều phối

1. Mọi request và mọi lệnh Toxiproxy (bước 0, khám phá ở `[1]`, lần nháp ở `[3]`, `[4]`) chỉ tới đích trong `qa-targets.json`; script từ chối thì dừng, đặt `hitl_pending = "HITL #0"` (CDC-01).
2. Khám phá ở `[1]` chỉ đọc: đọc code nguồn đã tải, request `GET` tới đích đã duyệt; không `POST`, không đổi đường, không toxic (CDC-01).
3. Hành vi quan sát lệch requirement hay kế hoạch (mã trạng thái, định dạng, thời gian chờ) là câu hỏi ở phiếu HITL #1, không là bug và không vào hợp đồng khi chưa có câu trả lời (CDC-07).
4. Lần chạy chính thức chỉ bằng `run_tests.mjs --official`; nhãn cổng thiếu hay sai dạng (`YYYY-MM-DD, <người duyệt>` hay `ủy quyền cho <agent>, xem bảng Cổng ủy quyền` kèm dòng có ngày ở bảng đó) thì script dừng, orchestrator gửi phiếu cổng còn thiếu, không tự điền nhãn (CDC-18). Cổng ủy quyền cho orchestrator: nhãn chỉ ghi sau khi file review của bước có mặt.
5. Lần chạy `run-error` hay `invalid-env`: không chấm, tạm dừng, dựng lại bộ (`node scripts/stack.mjs down`, `up`) rồi chạy lần mới; không sửa file kết quả (CDC-16, CDC-18).
6. Mỗi NC phải đỏ đúng chỗ ở lần nháp trước lần chính thức; không đạt thì script-gen-pact sửa trong bước 3 (tối đa 2 lần nháp mỗi TC), luật mục 5.2 chưa cho chạy chính thức. Bước 5 chỉ dành cho TC `script-issue` của lần chính thức (CDC-14).
7. Phiếu HITL #3 gồm: ứng viên bug (TC, tương tác hay RS, bên chịu, mã lần chạy, đường mismatch hay x/N), câu hỏi `spec-gap`, đề xuất severity theo C-16 (CDC-20).
8. Đề xuất đổi hợp đồng, matcher hay oracle chỉ là câu hỏi cho người duyệt; agent không sửa `contract-plan.md`, `test-cases.csv` đã duyệt (C-48).

## Lệnh của topic

| Việc | Lệnh | Ai chạy |
|---|---|---|
| Máy kiểm tài liệu, trước mỗi lượt qa-reviewer | `node scripts/check_docs.mjs` | orchestrator |
| Máy kiểm test hợp đồng | `node scripts/check_contract.mjs` | agent của bước, orchestrator |
| Tải, kiểm nguồn | `node scripts/fetch_sources.mjs` | orchestrator (bước 0, đổi nguồn) |
| Dựng, gỡ bộ | `node scripts/stack.mjs up [--via-proxy] \| down \| status` | orchestrator (bước 0, khi executor-pact báo) |
| Lần chạy chính thức | `node scripts/run_tests.mjs <feature> --official` | chỉ executor-pact |
| Chạy nháp | `node scripts/run_tests.mjs <feature> --draft [--part=…]` (ra `test-results/contract-draft/<feature>/`) | script-gen-pact, qa-reviewer |
| RTM | `node scripts/build_rtm.mjs <feature>` | orchestrator |
| Tái hiện bug | `node scripts/repro.mjs <feature> <BUG-nn> [--times=N]` | bug-reporter |
| Dọn môi trường sau đợt | `node scripts/stack.mjs down` | orchestrator |

- Trước khi nén ngữ cảnh hay chuyển phiên: ghi `qa-runs/<feature>/session-notes.md` theo core mục 7.

## Nguồn

- Khung: `commands/qa-orchestrator-database-sql.md` của kit (khuôn trạng thái, bảng việc trỏ core, bảng bước), hướng dẫn PM v0.2 mục 3.2 (lệnh mỏng theo topic); quyết định chủ kit 24, 30, 45.
- Luật riêng của topic: `pipeline-api-contract-pact.md` mục 4, 5; quy tắc CDC-01, CDC-07, CDC-14, CDC-16, CDC-18, CDC-20.
- Luật 4 (dạng ủy quyền, nhãn sau review): bài học đồ án D (`sources-core.md` mục 2.14), hiệu lực Khuyến nghị.
