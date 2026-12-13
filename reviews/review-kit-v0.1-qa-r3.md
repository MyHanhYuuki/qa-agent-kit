# Review lượt 3 (kiểm hẹp): qa-agent-kit v0.1, phần sửa của bốn phát hiện Lớn lượt 2

Biên bản kiểm hẹp của qa-reviewer: chỉ soát bản sửa cho R2-01 → R2-04, hai mục "Sửa chưa đủ" SQ-A06, SQ-C02 và chỗ lệch mới do chính các bản sửa đó.

- **Ngày · Reviewer**: 2026-12-13 · qa-reviewer
- **Phiên bản soát**: 04d8353
- **Kết luận**: Cần sửa
- **Số phát hiện**: Nghiêm trọng 0, Lớn 2, Nhỏ 2, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: diff `fa0adb6` → `04d8353`; biên bản lượt 2 `review-kit-v0.1-qa-r2.md`; bảng xử lý `response-kit-v0.1.md` mục "Lượt 2"

## Phạm vi và cách kiểm

- Phạm vi do orchestrator giao: R2-01, R2-02, R2-03, R2-04, SQ-A06, SQ-C02. Không soát lại các mục Nhỏ của lượt 2, phần PM hay lần thử copy.
- Theo `CLAUDE.md` (quyết định chủ kit 23), kit soát tối đa 2 lượt; biên bản này là lần kiểm hẹp do orchestrator yêu cầu, không mở lại cả kit. Mục còn lại xử lý theo luật đó (mục "Kết luận").
- Tài liệu đối chiếu chéo: `pipeline` bước 5, 6, 7, thẻ "Chốt flaky", mục 5.1, 9, 11; `tooling` mục 4; `orch` vòng healer, HITL #3, Bước 6, 7, Chốt flaky, Test lại; C-05 (`rules-core:123-130`); PW-21 (`rules-pw:187-201`); `executor`; `qa-reviewer` CK-EXEC-03, CK-EXEC-10, CK-DEF-07.
- Script: đọc hết `starter/scripts/lib/run-summary.mjs`, `build-rtm.mjs`, phần đổi của `check-docs.mjs`, `run-tests.mjs`, `run-evidence.mjs`; đọc thêm `starter/tests/utils/evidence.ts`, `tests/repro/repro-kit.ts`, `playwright.config.ts`, `playwright.repro.config.ts` để xét phạm vi băm.
- Bộ dữ liệu giả lập tự viết (không dùng của bên sửa), ở thư mục nháp ngoài repo: copy `build-rtm.mjs`, `lib/csv.mjs`, `lib/run-summary.mjs`, `package.json`, `playwright.config.ts` của code mẫu; báo cáo JSON Playwright giả đi qua chính `summarize()` nên `code_hash`, `spec_hashes`, `tests[].spec`, `env_error` do code của kit tính; mỗi bước sửa file thật rồi chạy `node scripts/build-rtm.mjs <feature>`, đọc exit code, mục Lỗi, Cảnh báo và bảng của `rtm.md`.
- Viết tắt như lượt 2: `pipeline`, `tooling`, `rules-pw` = file topic `web-api-playwright`; `starter/` = `topics/web-api-playwright/starter/`; `orch` = `commands/qa-orchestrator.md`; `executor`, `qa-reviewer` = file trong `agents/`. Mã mới: `R3-nn`.

## Đối chiếu phát hiện lượt 2

| Mã | Mức lượt 2 | Kết luận | Bằng chứng ở 04d8353 |
|---|---|---|---|
| R2-01 | Lớn | Sửa chưa đủ | Luồng healer và test lại: đã sửa. `run-summary.mjs:16-18`, `:43-50` tách `code_hash` (code dùng chung) và `specHash` (từng file spec); `:109`, `:140` ghi `tests[].spec`, `spec_hashes`; `build-rtm.mjs:72-77` kiểm theo từng TC, `:117-119` code dùng chung đổi → Lỗi, lệnh full; `:120-122` spec đổi → Lỗi kèm danh sách TC và lệnh `-g`. Tài liệu khớp script: `tooling:127-129`, `:180-184`; `pipeline:331`, `:365`, `:378`, `:618`, `:667`; `orch:161`, `:182`, `:188`, `:201`; C-05 `rules-core:126-130`. Giả lập H0 → H5, S0, S2 → S4 đúng mong đợi. Luồng bước 6 vẫn chưa tới được "Xong khi" bằng `-g` như tài liệu hứa: script tái hiện của bug-reporter nằm trong phần băm dùng chung (R3-01) |
| R2-02 | Lớn | Sửa chưa đủ | `build-rtm.mjs:363-379` nhãn TC thắng, rồi nhãn cả lần chạy, `env_error` chỉ áp cho TC không nhãn (`:376`, "tự nhận"); `:143-147` cảnh báo nhãn khác dấu hiệu; `tooling:186-189`, `executor:80` khớp. Giả lập L1: TC-001 `real-bug` + `net::ERR_NAME_NOT_RESOLVED` → Failed, AC-1 "Chưa đạt (có bug)", có cảnh báo. Nhưng test bug đã biết (`test.fail()`) có lỗi khớp mẫu vẫn ra Blocked, đúng ca lượt 2 đã nêu ở cột bằng chứng (R3-02) |
| R2-03 | Lớn | Đã sửa | `build-rtm.mjs:88-103` nhãn `flaky` ở bất kỳ lần chạy nào giữ tới khi `flaky_closed` (đủ `at`, `by`) mới hơn; flaky mới hơn `at` mở lại. Tài liệu khớp: `tooling:157-167`, `:190`; `pipeline:390`, `:393`, `:695`; `orch:191`; `executor:92`, `:176`; PW-21 `rules-pw:200`; CK-EXEC-03 `qa-reviewer:211`. Giả lập F1, F2, F4, F5 đúng. Lỗi nhỏ khi `at` sai dạng: R3-04 |
| R2-04 | Lớn | Đã sửa | `build-rtm.mjs:381-386` `needs_human_confirm` thiếu `confirmed_by.role` hay `.date` → "Chờ xác nhận (đề xuất: …)"; `:106-108` cảnh báo, `rank` 2 nên thắng kết quả tự động Passed; `:231` AC "Cần xem lại". Tài liệu khớp: `tooling:141`, `:191`; `pipeline:455-460`, `:694`; `orch:171`; `executor:210`; CK-EXEC-10 `qa-reviewer:218`; CK-DEF-07 `qa-reviewer:234`. Giả lập M1 → M3 đúng |
| SQ-A06 | Lớn (lượt 1) | Đã sửa | Qua R2-03: nhãn flaky không còn mất khi tập con mới hơn pass (giả lập F1), kể cả khi có lần full mới làm gốc (F2) |
| SQ-C02 | Lớn (lượt 1) | Đã sửa | Qua R2-04: kết quả M2, M7 chưa xác nhận có đường vào RTM, không tính đạt (giả lập M1) |

Tổng: Đã sửa 4, Sửa chưa đủ 2 (R2-01, R2-02), Chưa sửa 0.

## Phát hiện mới

| ID | Mức | File:dòng | Vấn đề | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|---|
| R3-01 | Lớn | `starter/scripts/lib/run-summary.mjs:16-17`, `:30`; `tooling:128-129`; `pipeline:344`, `:365`; `orch:180-182` | Bước 6 luôn ghi `tests/repro/<feature>.repro.ts` (đầu ra của bug-reporter, `pipeline:344`; `orch:180`). Thư mục `tests/repro/` nằm trong `TEST_CODE` và không có trong `NOT_RESULT_CODE`, `tooling:128` còn ghi rõ `repro/` là code dùng chung. Vì vậy mỗi lần bug-reporter viết hay sửa script tái hiện, `code_hash` đổi: RTM của **mọi** feature báo Lỗi, đòi chạy full, kể cả feature không có bug. Trong khi đó `pipeline:365` và `orch:182` nói sau khi đánh dấu bug chỉ cần `-g` các TC của spec đó, và bên sửa bỏ `bugs.ts` khỏi băm chính để tránh đúng hậu quả này. Script tái hiện không phải code cho ra kết quả: cấu hình chính không nạp `*.repro.ts` (`playwright.config.ts:65-90`, testMatch mặc định chỉ `*.spec` / `*.test`; chỉ `playwright.repro.config.ts:18` nạp), và repro không dùng code của bộ test (`guide-automation-web-api-playwright.md:761`, mục 10: "không dùng code của bộ test"). Phép đo vẫn an toàn (exit 1, không ra số sai) nhưng tài liệu và script lại nói khác nhau ở luồng bước 6, cùng kiểu với R2-01 | Giả lập S0: thêm dòng vào `tests/data/bugs.ts` → exit 0. S1: chỉ thêm `tests/repro/ot.repro.ts` cho feature `ot` (spec không đổi) → `❌ run-…080000.json: code test dùng chung … đã đổi …, chạy lại full`, exit 1 | Đưa `tests/repro/` vào `NOT_RESULT_CODE` (so theo tiền tố thư mục, không chỉ tên file); sửa `tooling:128` (bỏ `repro/` khỏi danh sách code dùng chung) và `:129` (một ý: script tái hiện chỉ chạy bằng `playwright.repro.config.ts`, không vào băm); `pipeline:365` thêm "viết, sửa `tests/repro/` không làm kết quả cũ hết hiệu lực". Chạy lại giả lập S1, mong đợi exit 0 |
| R3-02 | Lớn | `starter/scripts/build-rtm.mjs:367-376`; `starter/scripts/lib/run-summary.mjs:74`, `:118`; `tooling:186-189`; `executor:85`, `:176` | Phần còn lại của R2-02. Test bug đã biết (`test.fail()`, `expected_status: failed`) fail đúng dự kiến thì Playwright ghi `outcome: expected`, nên executor-playwright không gắn nhãn cho nó (chỉ gắn cho "mỗi test FAILED", `executor:85`; `tcs` là "nhãn của test Failed", `tooling:166`). Không có nhãn thì `qcResult` rơi xuống `env_error` (`build-rtm.mjs:376`). Bug có triệu chứng khớp mẫu lỗi môi trường (API trả `503 Service Unavailable` sai, link hỏng `net::ERR_…`, chính ví dụ của R2-02) vì vậy hiện "Blocked (môi trường, tự nhận)" ở mọi lần chạy sau bước 6: không tính Failed, AC "Cần xem lại" thay vì "Chưa đạt (có bug)". Cảnh báo bug đã biết của `run-tests.mjs:84-90` dùng mẫu khác (`EnvError`, không có `503`, `net::ERR_`) nên cũng không báo | Giả lập L1: TC-003 `expected_status: failed`, lỗi `Expected: 201 Received: 503 … '503 Service Unavailable'`, không nhãn → `⚠️ Blocked (môi trường, tự nhận)`, AC-3 "Cần xem lại", Failed 0; bug BUG-01 vẫn ở cột Bug và "Bug đang mở" | Trong `qcResult`, sau nhãn TC và nhãn cả lần chạy: `t.expected_status === 'failed'` → `failed()` (bug đã duyệt, đã đánh dấu), không dùng `env_error`; thêm cảnh báo "test bug đã biết có lỗi giống lỗi môi trường, kiểm tra lần chạy" để executor gắn `env-issue` nếu đúng là môi trường. Ghi luật ở `tooling:186-189`. Chạy lại L1, mong đợi TC-003 Failed, AC-3 "Chưa đạt (có bug)" |
| R3-03 | Nhỏ | `starter/scripts/lib/run-summary.mjs:14-17`; `tooling:129`; `starter/scripts/check-docs.mjs` kiểm 6 | `tests/data/bugs.ts` được loại khỏi băm theo **đường dẫn**, không theo nội dung. Theo hợp đồng hiện tại việc loại là đúng (xem mục "Ý của bên sửa về `bugs.ts`"), nhưng không có máy kiểm hợp đồng: đồ án thêm vào file này một export khác mà test đọc (vd danh sách bug để gọi `test.fail()` có điều kiện) thì đổi kết quả mà RTM vẫn coi kết quả cũ còn hiệu lực | Đọc `evidence.ts:4`, `:43`, `repro-kit.ts:10` (chỉ dùng `BUG_TICKETS` để đặt tên thư mục); `check-docs.mjs` kiểm 6 chỉ đọc dòng `'BUG-xx':` | `tooling:129` thêm "file chỉ chứa `BUG_TICKETS`; cần dữ liệu khác thì đặt ở file khác của `tests/data/`"; `check-docs` kiểm 6 báo lỗi khi `bugs.ts` có dòng khác khuôn (đầu khai báo `BUG_TICKETS`, dòng `'BUG-xx': '…',`, dòng đóng, chú thích), hoặc `codeHash()` gộp `bugs.ts` khi file lệch khuôn |
| R3-04 | Nhỏ | `starter/scripts/build-rtm.mjs:89`, `:96-98`, `:107`, `:384` | Khóa đóng hay xác nhận viết sai dạng bị bỏ qua mà không nói lý do: `flaky_closed.<TC>.at` không đúng `YYYYMMDD-HHMMSS` (vd giờ ISO) thì `ts()` ra chuỗi 0, TC vẫn Flaky, cảnh báo chỉ nói "chưa qua bước Chốt flaky"; `confirmed_by` thiếu `date` thì cảnh báo nói "chưa có confirmed_by". Chiều an toàn (không tính đạt) nhưng người đã chốt, đã xác nhận sẽ không biết vì sao | Giả lập F3 (`at: "2026-12-13T11:00:00Z"`): Flaky, không có cảnh báo về định dạng. M2 (`confirmed_by: { role }`): cảnh báo "chưa có confirmed_by" | Cảnh báo riêng: "`flaky_closed.TC-001.at` không đúng dạng YYYYMMDD-HHMMSS"; "`confirmed_by` của TC-002 thiếu `role` hoặc `date`" |

## Ý của bên sửa về `tests/data/bugs.ts`

Bên sửa loại `tests/data/bugs.ts` khỏi cả hai phép băm để việc đánh dấu bug ở bước 6 không bắt chạy full (`response-kit-v0.1.md`, mục "Quyết định của orchestrator đã áp", ý 1). Kết luận: **đúng về tính hợp lệ của test, với một điều kiện**.

- File chỉ nối `BUG-xx` với mã ticket; code mẫu chỉ dùng nó để đặt tên thư mục evidence (`starter/tests/utils/evidence.ts:43`, `BUG_TICKETS[id] ?? '[id_bug]'`) và cho script tái hiện (`tests/repro/repro-kit.ts:10`). Không assertion, không `test.fail()` nào đọc nó, nên đổi file không đổi được Passed / Failed của TC nào.
- Phần đánh dấu bug làm đổi kết quả (`test.fail()`, `gateThenFail()`, tag `@BUG-xx`) nằm trong file spec, vẫn được băm theo spec; giả lập H1 → H4 cho thấy đổi spec làm TC của spec đó hết hiệu lực.
- File lỗi cú pháp thì mọi test nạp fixture `evidence` đều hỏng, nhưng cổng typecheck + lint của bước 6 (`pipeline:362`) và lần chạy `-g` ngay sau đó bắt được; kết quả cũ chạy trên bản đúng nên không bị làm sai.
- Điều kiện: file chỉ được chứa `BUG_TICKETS`. Hiện điều kiện này chỉ nằm trong câu chữ, chưa có máy kiểm: R3-03.
- Cùng lập luận áp cho `tests/repro/`, nhưng bản sửa lại xếp nó vào code dùng chung: R3-01.

## Kết quả chạy giả lập

`node --check` đạt cho `run-summary.mjs`, `build-rtm.mjs`, `check-docs.mjs` (Node 26). Mỗi dòng là một lần `build-rtm.mjs` sau khi đổi file thật ở bước đó.

| Bước | Tình huống | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|---|
| H0 | Lần full trên `hl.spec.ts` v1; TC-002 `script-issue` | exit 0, TC-002 "Lỗi code test" | exit 0; AC-2 "Cần xem lại" | Đạt |
| H1 | Healer sửa `hl.spec.ts` (v2), chỉ chạy lại `-g TC-002` | Lỗi, liệt kê TC-001, TC-003, in lệnh `-g` | `❌ tests/specs/hl.spec.ts đã đổi … TC-001, TC-003 … -g "TC-001\|TC-003"`, exit 1 | Đạt |
| H2 | Feature `ot` khác spec, không đổi, cùng lúc | exit 0 | exit 0 | Đạt |
| H3 | Thêm tập con `-g "TC-001\|TC-003"` trên v2 | exit 0, AC 2/2, cột "Lần chạy" theo từng TC | exit 0; TC-002 từ `run-…090000`, TC-001, TC-003 từ `run-…093000` | Đạt |
| H4 | Sửa spec lần nữa (v3) sau khi đã gộp | Lỗi, cả 3 TC | Lỗi liệt kê TC-001, 002, 003, exit 1 | Đạt |
| H5 | Đưa spec về đúng bytes v2 | exit 0 | exit 0 | Đạt |
| L1 | TC-001 `real-bug` + `net::ERR_NAME_NOT_RESOLVED` | Failed, AC "Chưa đạt (có bug)", cảnh báo | Failed, AC-1 "Chưa đạt (có bug)", cảnh báo nhãn thắng dấu hiệu | Đạt |
| L1 | TC-002 không nhãn, `503 Service Unavailable` | "Blocked (môi trường, tự nhận)" | đúng | Đạt |
| L1 | TC-004 nhãn `env-issue`, `ECONNREFUSED` | "Blocked (môi trường)" | đúng | Đạt |
| L1 | TC-003 bug đã biết `test.fail()`, lỗi có `503 Service Unavailable`, không nhãn | Failed (bug đã duyệt) | "Blocked (môi trường, tự nhận)", AC-3 "Cần xem lại" | Không đạt (R3-02) |
| F1 | TC-001 `flaky` ở lần full, pass ở tập con mới hơn, chưa chốt | "Flaky (chưa chốt…)", AC "Cần xem lại", cảnh báo | đúng | Đạt |
| F2 | Thêm lần full mới (gốc mới) pass hết, chưa chốt | Vẫn Flaky | Flaky, cảnh báo trỏ nhãn ở `run-…080000` | Đạt |
| F3 | `flaky_closed.at` dạng ISO | Vẫn Flaky, có báo sai dạng | Vẫn Flaky, không báo sai dạng | Đạt về kết quả; R3-04 |
| F4 | `flaky_closed.at` đúng dạng, sau nhãn | Passed, AC 2/2, hết cảnh báo | đúng | Đạt |
| F5 | Flaky lại ở tập con sau `at`, rồi pass | Mở lại, Flaky | Flaky, cảnh báo trỏ `run-…120000` | Đạt |
| M1 | TC `manual-only` M2 passed, M7 failed, cả hai `needs_human_confirm`, chưa xác nhận | "Chờ xác nhận", AC không Đạt, cảnh báo | "Chờ xác nhận (đề xuất: Passed)", "(đề xuất: Failed)"; AC-1, AC-2 "Cần xem lại"; cảnh báo TC-002, TC-003 | Đạt |
| M2 | `confirmed_by` chỉ có `role` | Vẫn chờ | Vẫn chờ (cảnh báo ghi "chưa có confirmed_by") | Đạt về kết quả; R3-04 |
| M3 | `confirmed_by` đủ `role`, `date`, `at` cho TC-002 | TC-002 Passed, AC-1 Đạt; TC-003 vẫn chờ | đúng; AC 2/3 | Đạt |
| S0 | Bước 6 thêm dòng vào `tests/data/bugs.ts` | exit 0 | exit 0 | Đạt |
| S1 | Bước 6 bug-reporter thêm `tests/repro/ot.repro.ts` | exit 0 (không phải code cho ra kết quả; tài liệu nói `-g` là đủ) | Lỗi code dùng chung, đòi chạy full, exit 1 | Không đạt (R3-01) |
| S2 | Sửa `tests/utils/helper.ts` (code dùng chung) | Lỗi, lệnh full, ở mọi feature | `ot` và `hl` đều Lỗi, exit 1 | Đạt |
| S3 | Tập con `-g` trên code dùng chung mới, gốc vẫn cũ | exit 1 | exit 1 (lỗi ở lần gốc) | Đạt |
| S4 | Lần full mới trên code dùng chung mới | exit 0 | exit 0 | Đạt |

Giới hạn: không có Playwright trên máy soát nên chưa so `tests[].spec` (suy từ `config.rootDir` + `suite.file`, `run-summary.mjs:90-91`, `:109`) với báo cáo JSON thật; lệnh đề xuất khi có đồ án thật: `npm run test:run -- <feature> --official`, xem `tests[0].spec` có dạng `tests/specs/<feature>.spec.ts` và khóa của `spec_hashes` trùng giá trị đó.

## Kết luận

**Cần sửa.** R2-03, R2-04 (cùng SQ-A06, SQ-C02) đã sửa đúng, tài liệu bảy nơi khớp script, giả lập đạt. Luồng healer và test lại của R2-01 đã sửa. Còn hai phát hiện Lớn, đều sửa được cục bộ, mỗi cái vài dòng script và một hai câu tài liệu:

- R3-01: script tái hiện của bước 6 làm `code_hash` đổi, nên bước 6 lại đòi chạy full ở mọi feature;
- R3-02: test bug đã biết có lỗi giống lỗi môi trường vẫn ra Blocked.

Theo `CLAUDE.md` (quyết định chủ kit 23): không mở lượt soát mới; bên sửa sửa đúng hai chỗ, tự kiểm bằng giả lập S1 và L1 (mong đợi ghi ở bảng trên), ghi `## Orchestrator tự kiểm`. R3-03, R3-04 sửa ở v0.1.1 hoặc ghi `BACKLOG.md` kèm lý do.

## Xử lý sau review

| ID | Cách xử lý | Trạng thái | File:dòng |
|---|---|---|---|
