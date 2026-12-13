# Review lượt 2: qa-agent-kit v0.1, góc nhìn quy trình kiểm thử

Biên bản soát lượt 2: kiểm từng bản sửa cho 32 phát hiện QA lượt 1, chỗ lệch mới do bản sửa và chạy thử script RTM.

- **Ngày · Reviewer**: 2026-12-13 · qa-reviewer
- **Phiên bản soát**: fa0adb6
- **Kết luận**: Cần sửa
- **Số phát hiện**: Nghiêm trọng 0, Lớn 4, Nhỏ 11, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: diff `9345509` → `fa0adb6`; biên bản lượt 1, bảng xử lý; CTFL v4.0.1

## Phạm vi và cách kiểm

- Luật lượt 2 (quyết định chủ kit 9; `pipeline-principles-core.md` mục 4.2): chỉ soát phần đã đổi so với từng phát hiện và chỗ bản sửa kéo theo, không soát lại cả kit.
- Đầu vào: `reviews/review-kit-v0.1-qa.md` (lượt 1), `reviews/response-kit-v0.1.md` (bảng xử lý), `git diff 9345509 fa0adb6` (52 file; đọc kỹ 22 file ngoài `reviews/`).
- Mỗi phát hiện: đọc chỗ sửa ở file nêu trong bảng xử lý, đối chiếu chéo pipeline, orchestrator, agent, quy tắc, sơ đồ và code mẫu; "Đã sửa" chỉ ghi khi đã thấy nội dung ở file:dòng.
- Code mẫu: đọc hết 6 script đã đổi và `eslint.config.mjs`; `node --check`; chạy `build-rtm.mjs`, `summarize()` và `check-docs.mjs` trên bộ dữ liệu giả lập ở thư mục nháp ngoài repo (mục "Kết quả chạy thử script").
- Tự đếm lại: checklist qa-reviewer 87 mục, 14 họ (PLAN 4, REQ 3, TD 10, HITL 3, TI 9, SG 14, EXEC 11, HEAL 4, DEF 8, API 9, RT 4, FINAL 4, CR 3, CI 1), khớp `CHANGELOG.md:25` → `:44`.
- Nguồn chuẩn tự đọc lại trong lượt này (PDF CTFL v4.0.1 tải từ istqb.org): mục 2.2.3 trang 30–31 ("perform an impact analysis to recognize the extent of the regression testing"); mục 5.1.3 trang 49 ("planned tests have been executed" là tiêu chí ra); mục 5.5 trang 56–57 (ngày, người báo kèm vai, định danh đối tượng test; trạng thái "awaiting confirmation testing", "deferred"). Tài liệu luật `no-skipped-test` của eslint-plugin-playwright: `disallowFixme` mặc định `false`, thiếu thì `test.fixme()` không bị báo.

## Quy ước

- Viết tắt đường dẫn như lượt 1: `pipeline`, `rules-pw`, `tooling` = file `*-web-api-playwright.md` trong `topics/web-api-playwright/`; `starter/` = `topics/web-api-playwright/starter/`; `orch` = `commands/qa-orchestrator.md`; `executor`, `qa-reviewer`, `bug-reporter`, `test-impl` = file trong `agents/`; `rules-core`, `principles` = file core tương ứng.
- Mã phát hiện lượt 1 theo bảng xử lý: `SQ-<nhóm>nn` (A-01 → SQ-A01). Mã phát hiện mới: `R2-nn`.
- Kết luận theo bảng ở `principles` mục 4.2.

## Đối chiếu phát hiện lượt 1

| Mã | Mức lượt 1 | Kết luận | Bằng chứng ở fa0adb6 |
|---|---|---|---|
| SQ-A01 | Nghiêm trọng | Đã sửa | `starter/scripts/build-rtm.mjs:48-59` lần full mới nhất làm gốc, tập con mới hơn thay riêng TC của nó; `:49-53` không có full thì exit 1; `:73-76` `code_hash` lệch thì mục "Lỗi", exit 1; `:310` lỗi môi trường ghi Blocked. Chạy thử F1, F4, F3a đúng. RTM không còn lặng lẽ dùng tập con. Chỗ tài liệu hứa gộp tập con sau khi code đổi: R2-01 |
| SQ-A02 | Lớn | Đã sửa | `pipeline:294`, `:299`, `:480`; sơ đồ `pipeline:78`, `:134`; `orch:153`, `:229`; khuôn triage `executor` mục "Bug đã biết" có cột "Đã có trong defects.md?"; `build-rtm.mjs:103` cảnh báo cả khi chưa có `defects.md` |
| SQ-A03 | Lớn | Đã sửa | `starter/scripts/run-evidence.mjs:73-77` ghi `evidence-*.json` cùng schema; `build-rtm.mjs:105-110` so và cảnh báo; CK-EXEC-09 (`qa-reviewer:217`). Chạy thử F1: cảnh báo đúng TC lệch |
| SQ-A04 | Lớn | Đã sửa | `pipeline:352-356`; `orch:183`, `:232`; `agents/script-gen-playwright.md:164`; CK-DEF-08 (`qa-reviewer:235`). Câu "RTM báo Lỗi nếu chưa có lần chạy ở ý 2" (`pipeline:356`) chưa đúng hết: R2-01 |
| SQ-A05 | Lớn | Đã sửa | `build-rtm.mjs:151-156`; `bug-reporter` mục 4; `pipeline:689`; khung kế hoạch mục 7. Chạy thử F1: `Fixed` vẫn mở và ở dòng "chờ test xác nhận", `Deferred` dòng riêng, `Closed` không mở. Lỗi nhỏ của biểu thức: R2-12 |
| SQ-A06 | Lớn | Sửa chưa đủ | `build-rtm.mjs:304-315` đọc `labels.json` của đúng lần chạy; F1 hiện Flaky. Nhưng nhãn flaky của lần gốc mất khi một tập con mới hơn chạy lại TC đó và pass (F5: AC Đạt, Flaky 0 khi chưa chốt flaky): R2-03 |
| SQ-B01 | Lớn | Đã sửa | `pipeline:676`; `core/template-test-plan-core.md` mục 7 (dòng TC `manual-only` / `semi-auto`); khớp CTFL 5.1.3 trang 49 |
| SQ-B02 | Lớn | Đã sửa | `qa-reviewer:152-157` (CK-PLAN), `:190` (CK-TI-09), `:217-219` (CK-EXEC-09 → 11), `:235` (CK-DEF-08), `:248-252` (CK-RT); tự đếm 87 mục, 14 họ. Đường dẫn tới CK-PLAN từ khung kế hoạch: R2-13 |
| SQ-B03 | Lớn | Đã sửa | Khuôn triage `executor`: dòng theo TC (C-13), mục "Lỗi code test đã sửa", "Chạy tay", "needs-manual-fix", "Quyết định HITL #3", cột bằng chứng nguyên nhân của flaky |
| SQ-B04 | Nhỏ | Đã sửa | `bug-reporter` khuôn 4b: ngày thấy lỗi, người báo (vai), bản build, phiên bản trình duyệt; khớp CTFL 5.5 trang 56–57 |
| SQ-B05 | Nhỏ | Đã sửa | `starter/scripts/check-docs.mjs:193-206` so dòng tiêu đề với khuôn; chạy thử đổi một tên cột: ERROR kiểm 3, exit 1; `check-kit` K9 "khung CSV" Lỗi 0 |
| SQ-C01 | Lớn | Đã sửa | `rules-core:223-234` một bảng severity / priority P1–P3; `bug-reporter` mục 3 trỏ C-16, không còn P4 (grep `P4` chỉ còn ở dòng Nguồn); khung kế hoạch mục 5.1, khung báo cáo mục 4 trỏ C-16 |
| SQ-C02 | Lớn | Sửa chưa đủ | Công cụ: `agents/test-design.md:4` có Bash, `executor:4` có 7 công cụ trình duyệt, khớp `mcp` mục 3. Nhưng kết quả M2, M7 "là đề xuất" (`executor:210`) không có đường vào RTM: `needs_human_confirm` không có trong schema (`tooling:134`) và `build-rtm.mjs` bỏ qua, nên TC hiện Passed, AC Đạt (F1 TC-005): R2-04 |
| SQ-C03 | Nhỏ | Đã sửa | `executor` mục flaky, `rules-pw` PW-21 ý 1: chạy lại 2 lần, 2/2 pass mới xét flaky. Câu Hiệu lực còn chữ cũ: R2-06 |
| SQ-C04 | Nhỏ | Đã sửa | `starter/eslint.config.mjs:29` `error`, ngoại lệ có lý do; PW-01 "Kiểm bằng" ghi mức `error` |
| SQ-C05 | Nhỏ | Đã sửa | `test-impl:15`, `:104`; CK-TI-09, CK-DEF-08 |
| SQ-C06 | Nhỏ | Đã sửa | `starter/scripts/run-stability.mjs:73` dùng `runIdOf` (UTC, có giây). File làm tay vẫn đặt tên theo phút: R2-11 |
| SQ-C07 | Nhỏ | Đã sửa | `pipeline:674`; khung kế hoạch mục 7 |
| SQ-C08 | Nhỏ | Đã sửa | `core/lessons-learned-core.md:27` trỏ C-06, C-03, C-05 |
| SQ-C09 | Nhỏ | Đã sửa | `rules-pw:374`, `:378`; `BACKLOG.md:26` cùng tên "quản lý danh mục API" |
| SQ-D01 | Nghiêm trọng | Đã sửa | `pipeline:592-597` chọn hồi quy theo phân tích ảnh hưởng của bản sửa, khớp CTFL 2.2.3 trang 30–31; người duyệt duyệt bộ hồi quy (`pipeline:597`, sơ đồ `:613`); `orch:204`; CK-RT-01; giới hạn hỏi dev `pipeline:496`. Cổng mới chưa có trạng thái chạy tiếp: R2-08 |
| SQ-D02 | Lớn | Đã sửa | `executor` mục flaky ý 2; PW-21 ý 2; `pipeline:476`; CK-EXEC-03 (`qa-reviewer:211`); flaky trong phiếu HITL #3 (`pipeline:444`, `orch:172`) |
| SQ-D03 | Lớn | Đã sửa | `starter/scripts/run-tests.mjs:58`, `run-stability.mjs:54` `--trace=retain-on-failure`; trường `trace` (`starter/scripts/lib/run-summary.mjs:84`, chạy thử: đường dẫn tương đối); C-42 ở `executor` mục real-bug. Lần chạy evidence chưa giữ trace: R2-10 |
| SQ-D04 | Lớn | Đã sửa | `starter/eslint.config.mjs:32` `disallowFixme: true`; tài liệu luật xác nhận mặc định `false`; PW-07 "Kiểm bằng" |
| SQ-D05 | Nhỏ | Đã sửa | `pipeline:682`; CK-EXEC-05 (`qa-reviewer:213`); khung kế hoạch mục 7 |
| SQ-D06 | Nhỏ | Đã sửa | `build-rtm.mjs:91-93` so với số TC `automatable`; TC làm tay so với `manual-*.json` (`:99-100`). Chạy thử F1 (7 automatable, 1 manual-only): không có cảnh báo thường trực |
| SQ-E01 | Lớn | Đã sửa | Thẻ "Chốt flaky" `pipeline:374-386`; `orch:194`; bảng chạy tiếp `pipeline:575`, `orch:235`; vòng `pipeline:495`. Sơ đồ 2.1 chỉ vẽ một đường ra: R2-05 |
| SQ-E02 | Lớn | Đã sửa | `principles` mục 4.2 bảng kết luận; `qa-reviewer:22`, mục 7 trỏ bảng |
| SQ-E03 | Lớn | Đã sửa | `pipeline:465`, sơ đồ `pipeline:145`; `principles` mục 3.1; `orch:176`; `test-impl:91`; CK-TI-09 |
| SQ-E04 | Lớn | Đã sửa | Mốc `Chốt HITL #1` (`orch:120`), mục "Quyết định HITL #3" (`pipeline:416`); bảng chạy tiếp `pipeline:559-575` và `orch:219-235` cùng 24 dòng, có dòng env-issue, needs-manual-fix, đánh dấu bug, chốt flaky; `pipeline:581` |
| SQ-E05 | Lớn | Đã sửa | `pipeline:446`; `orch:173`; lựa chọn "hoãn" ở bảng cổng `pipeline:416` |
| SQ-E06 | Nhỏ | Đã sửa | `qa-reviewer:160-162` CK-REQ-01 Bắt buộc, 02, 03 Khuyến nghị |

Tổng: Đã sửa 30, Sửa chưa đủ 2 (SQ-A06, SQ-C02), Chưa sửa 0. Hai ý ngoài bảng của lượt 1: máy kiểm sơ đồ khớp bảng bước đã vào BL-24; bước 9 có nút `[9]` ở sơ đồ 2.1 (`pipeline:67`) và giới hạn hỏi lại ở luồng test lại (`pipeline:496`): đạt.

## Phát hiện mới

| ID | Mức | File:dòng | Vấn đề | Bằng chứng | Đề xuất sửa |
|---|---|---|---|---|---|
| R2-01 | Lớn | `starter/scripts/build-rtm.mjs:55`, `:73-76`; `pipeline:322`, `:356`, `:649`; `tooling:162`; `orch:187`; `rules-core:124` | Tài liệu nói tập con `-g` của vòng healer, bước 6, test lại chỉ thay kết quả TC của nó và TC khác giữ kết quả lần full. Nhưng cả ba luồng đều đổi code test (healer sửa test, thêm hay gỡ `test.fail()`), `code_hash` của lần full gốc thành lệch, và script kiểm hash của MỌI lần chạy được dùng, kể cả lần gốc. Kết quả: RTM luôn báo Lỗi, exit 1 tới khi có lần full mới; việc gộp tập con chỉ dùng được khi code không đổi. Câu `pipeline:356` ("báo Lỗi nếu chưa có lần chạy ở ý 2") làm agent tin rằng chạy `-g` là đủ | Chạy thử F3b: lần full trên code cũ + tập con trên code mới → `❌ run-…090000.json: code test đã đổi sau lần chạy này`, exit 1. Phép đo an toàn (không ra số sai) nhưng luồng tài liệu không tới được "Xong khi" của bước 7 (`pipeline:369`) | Chọn một trong hai, ghi giống nhau ở `pipeline` bước 5, 6, 7, mục 9, `tooling` mục 4, `orch` Bước 6, 7, C-05: (a) code test đổi sau lần full thì chạy lại full chính thức trước bước 7; tập con chỉ gộp khi cùng `code_hash` (chạy lại sau lỗi môi trường, test lại không đổi code); hoặc (b) script chấp nhận lần gốc lệch hash khi mọi TC có spec bị đổi đã có kết quả ở tập con trên code hiện tại (cần băm theo file spec và báo rõ phần dùng chung đổi thì bắt full) |
| R2-02 | Lớn | `starter/scripts/build-rtm.mjs:310`; `starter/scripts/lib/run-summary.mjs:42`, `:82` | `env_error` do biểu thức chính quy suy ra thắng nhãn phân loại của executor: test có lỗi khớp `net::ERR_`, `503 Service Unavailable`, `ECONNRESET`… luôn ra "Blocked (môi trường)", kể cả khi `labels.json` gắn `real-bug` (bug đã duyệt ở HITL #3). Bug thật của sản phẩm làm hỏng tải trang (link hỏng, endpoint trả 503 cho lỗi của người gọi, trái CK-API-01) bị che thành Blocked: không tính Failed, AC hiện "Cần xem lại" thay vì "Chưa đạt (có bug)" | Chạy thử F7: TC-002 nhãn `real-bug`, lỗi `net::ERR_NAME_NOT_RESOLVED` → `Blocked (môi trường)`, Failed 0. `summarize()` chạy thử: lỗi `status 503 Service Unavailable` trong test `test.fail()` cũng ra `env_error: true` | Thứ tự trong `qcResult`: nhãn của lần chạy thắng (`real-bug`, `spec-gap` → Failed; `script-issue`, `flaky`…), `env_error` chỉ áp khi TC chưa có nhãn; khi có cả `env_error` và nhãn khác `env-issue` thì thêm cảnh báo "nhãn khác dấu hiệu lỗi môi trường". Ghi luật này ở `tooling` mục 4 ý "Lỗi môi trường" |
| R2-03 | Lớn | `starter/scripts/build-rtm.mjs:59`, `:307`; `tooling:150`, `:162`; `executor:176`; PW-21 "Kiểm bằng" (`rules-pw:200`) | Nhãn chỉ áp cho đúng lần chạy, và kết quả mới nhất thắng theo TC. TC gắn `flaky` ở lần full, chưa qua "Chốt flaky", nếu có mặt và pass trong một tập con mới hơn cùng code (chạy lại sau lỗi môi trường, bộ hồi quy ở mục 9 khi bug `Reopened`) thì RTM ghi Passed: Flaky về 0, AC Đạt. PW-21 lấy "RTM hiện Flaky theo `labels.json`" làm cách kiểm bằng máy, nên máy báo đạt sai đúng chỗ cần chặn (DoD `pipeline:677`) | Chạy thử F5: lần full TC-001 nhãn `flaky`, tập con mới hơn TC-001 pass → "AC 1/1 đạt · TC 2/2 Passed", không có cảnh báo | RTM giữ nhãn `flaky` của TC cho tới khi có kết luận chốt (vd khóa `"resolved": { "TC-001": "<stability-…json>" }` trong `labels.json`, hoặc đọc `stability-*.json`), hoặc ít nhất cảnh báo "TC có nhãn flaky ở lần chạy cũ, chưa chốt"; cập nhật `tooling` mục 4 và PW-21 "Kiểm bằng" |
| R2-04 | Lớn | `executor:210`; `tooling:134`; `starter/scripts/build-rtm.mjs:60-64`, `:304-309`; `pipeline:676` | Kết quả làm tay M2, M7 do agent ghi là đề xuất (`"needs_human_confirm": true`), người duyệt xác nhận trước khi tính. Trường này không có trong schema `manual-*.json` ở `tooling` và RTM không đọc, nên kết quả chưa xác nhận tính như đã xác nhận: Passed, AC Đạt. Vế "M2, M7 có người duyệt xác nhận" của SQ-C02 / SQ-B01 không có máy kiểm | Chạy thử F1: TC-005 `manual-only`, `status: passed`, `needs_human_confirm: true` → "✅ Passed (tự động: Not run · tay: Passed)", AC-4 "✅ Đạt" | Thêm `needs_human_confirm` và `confirmed_by` (vai, ngày) vào schema ở `tooling` mục 4; `build-rtm.mjs` ghi "Chờ người duyệt xác nhận" (không tính đạt) khi `needs_human_confirm` mà chưa có `confirmed_by`; CK-EXEC-10 trỏ cột này |
| R2-05 | Nhỏ | `pipeline:66`, `:83`, `:143` | Sơ đồ khác chữ: (1) sơ đồ 2.1 vẽ `CF --> S8` là đường duy nhất, trong khi thẻ "Chốt flaky" có ba đường ra (bước 5, HITL #3, người duyệt quyết; `pipeline:382`); (2) sơ đồ 2.2 vẽ `BR --> RT` thẳng, thiếu chuỗi đánh dấu bug → typecheck, lint → `test:run -g` → soát CK-DEF-08 của `pipeline:352-356` | Đọc sơ đồ và thẻ bước | 2.1: thêm `CF -. "lỗi code test" .-> S4`, `CF -. "lỗi sản phẩm x/N" .-> H3`; 2.2: chèn nút "script-gen đánh dấu bug, executor `-g`, soát CK-DEF-08" giữa `BR` và `RT` |
| R2-06 | Nhỏ | `orch:188-189`; `pipeline:371`; `rules-pw:201` | Câu cũ còn sót sau sửa: `orch:189` "Có cảnh báo khi lần chạy không full" (nay là Lỗi, chính `orch:190` nói vậy); danh sách cột RTM ở `pipeline:371`, `orch:188` thiếu cột "Lần chạy", `pipeline:371` vẫn ghi "kết quả lần chạy cuối"; Hiệu lực PW-21 vẫn "lọc bằng một lần chạy lại" trong khi quy tắc nay là chạy lại 2 lần (SQ-C03) | Đọc 4 dòng | Sửa thành "Lỗi khi chưa có lần chạy full hay code đổi; cảnh báo khi số TC lệch"; thêm cột "Lần chạy", "kết quả của lần chạy ghi ở cột Lần chạy"; Hiệu lực PW-21: "lọc bằng chạy lại 2 lần" (tiêu đề giữ nguyên theo chuẩn tài liệu mục 1 ý 5) |
| R2-07 | Nhỏ | `rules-core:20-26`; `tooling:196`, `:143`; `core/sources-core.md` mục 3 (dòng chốt khuôn ở tooling mục 5, ST-03) | Thứ tự hiệu lực mới nói `tooling-*`, `template-*` "chỉ trỏ tới bốn nhóm trên, không đặt luật riêng", nhưng `tooling` là nơi duy nhất định nghĩa khuôn CSV ("một khuôn duy nhất… phải trùng từng chữ"), schema `run-*.json`, `labels.json` và luật chọn lần chạy của RTM; code mẫu không có trong thứ tự. Khi script và pipeline nói khác nhau (như R2-01) không rõ bên nào phải sửa | Đọc 3 chỗ | Thêm vào `rules-core` mục 1: "Định dạng file và hợp đồng script: `tooling-<topic>.md` là nguồn duy nhất, code mẫu theo tooling; về luồng, pipeline thắng tooling; lệch thì sửa tooling và code cùng commit" |
| R2-08 | Nhỏ | `pipeline:597-598`, `:554-579`; `orch:74`, `:211-239` | Luồng test lại (SQ-D01) thêm hai cổng người: duyệt bộ hồi quy và chốt `Closed` / `Reopened`. `hitl_pending` chỉ nhận `HITL #1/#2/#3`, bảng chạy tiếp không có dòng cho "Kế hoạch test lại chưa có người duyệt" hay "chờ chốt Closed / Reopened"; sau cổng commit bảng chỉ ra "Feature hoàn tất", nên phiên mới không biết đang dở luồng test lại | Đọc bảng chạy tiếp hai nơi | Thêm hai dòng vào cả hai bảng (đọc mục `## Kế hoạch test lại <ngày>` của `triage.md` chưa có người duyệt; bug `Retest` đã có lần chạy `-g` mà chưa có quyết định), và giá trị `hitl_pending = "Test lại"` hoặc ghi rõ dùng mốc trong `triage.md` |
| R2-09 | Nhỏ | `tooling:143`; `executor:176`; `pipeline:319`; `orch:158` | Người ghi `labels.json` không nhất quán: `tooling` nói "executor-playwright ghi", executor nói "không sửa khóa của lần chạy cũ", nhưng orchestrator ghi `needs-manual-fix` vào `labels.json` mà không nói dưới khóa lần chạy nào (nhãn chỉ áp cho đúng lần chạy) | Đọc 4 dòng | Ghi rõ ở `tooling` mục 4: orchestrator thêm `needs-manual-fix` vào khóa của lần chạy tập con mới nhất có TC đó; đó là ngoại lệ duy nhất của "không sửa khóa cũ" |
| R2-10 | Nhỏ | `starter/scripts/run-evidence.mjs:65`; `CHANGELOG.md:70` | Lần chạy evidence là lần chính thức thứ hai và ghi trường `trace`, nhưng không truyền `--trace=retain-on-failure`; với cấu hình `on-first-retry`, `retries: 0` ở máy thì `trace` luôn `null`. `CHANGELOG.md:70` lại ghi `run-evidence.mjs` ghi trace | Đọc script; so với `run-tests.mjs:58` | Thêm cùng dòng `--trace` như `run-tests.mjs`, hoặc sửa câu CHANGELOG |
| R2-11 | Nhỏ | `tooling:134`; `executor:208`; `starter/scripts/lib/run-summary.mjs:35` | File làm tay vẫn tên `manual-YYYYMMDD-HHMM.json`, không nói UTC, không có giây; các script đã thống nhất `runIdOf` (UTC, có giây). Hai lần làm tay trong một phút đè nhau; giờ máy và UTC lẫn nhau làm thứ tự "mới nhất thắng" sai | Đọc 3 dòng | Đổi thành `manual-YYYYMMDD-HHMMSS.json` giờ UTC, có `run_id` trong file như `run-*.json` |
| R2-12 | Nhỏ | `starter/scripts/build-rtm.mjs:151-153`; `starter/scripts/check-docs.mjs:302-313` | Trạng thái bug đọc bằng biểu thức chứa chuỗi con: ô "Reopened (not fixed)" khớp `fixed` nên vào dòng "chờ test xác nhận"; trạng thái gõ sai (vd "Clsoed") vẫn tính mở mà không báo. Kiểm 7 của `check-docs` chỉ kiểm đọc được ô, không kiểm giá trị thuộc vòng đời | Chạy thử 14 giá trị trạng thái | Danh sách trạng thái hợp lệ theo `bug-reporter` mục 4 (so khớp cả ô, không phân biệt hoa thường); `check-docs` kiểm 7 báo lỗi khi ô trạng thái ngoài danh sách |
| R2-13 | Nhỏ | `core/template-test-plan-core.md:16`; `core/kickoff-checklist-core.md:195-197` | Họ CK-PLAN và nơi lưu `reviews/review-test-plan.md` chỉ có ở `qa-reviewer:152-153` và bảng vai của pipeline; khung kế hoạch và checklist khởi động (nơi người làm đọc khi soát kế hoạch) không trỏ tới | grep `CK-PLAN`, `review-test-plan` | Khung kế hoạch "Cách dùng" ý 5 và CK-KICKOFF-17: "qa-reviewer soát theo CK-PLAN, ghi `reviews/review-test-plan.md`" |
| R2-14 | Nhỏ | `topics/web-api-playwright/example-test-plan-web-api-playwright.md:164`, mục 7 | Ví dụ đã điền vẫn "đang Open", không có dòng TC làm tay, flaky của CI, bug đã đóng; người làm theo ví dụ sẽ bỏ các tiêu chí mới của khung | Đọc mục 7 | Giữ ví dụ là bản ghi của đồ án mẫu nhưng thêm một dòng dưới mục 7: "khung sau soát v0.1 thêm …, xem `template-test-plan-core.md` mục 7" |
| R2-15 | Nhỏ | `starter/scripts/build-rtm.mjs:94`; `pipeline:369`, `:477` | Lần chạy gốc gắn `env-issue` (mọi kết quả Blocked) chỉ là cảnh báo, exit 0; "Xong khi" của bước 7 cho qua cảnh báo đã giải thích, trong khi `pipeline:477` nói env-issue "chặn lần chạy" | Chạy thử F2b: cảnh báo, exit 0 | Lần chạy gốc `env-issue` đưa vào mục "Lỗi" (exit 1) như chưa có lần full |

## Kết quả chạy thử script

**Kiểm cú pháp**: `node --check` đạt cho `starter/scripts/lib/run-summary.mjs`, `build-rtm.mjs`, `run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs`, `check-docs.mjs`, `starter/eslint.config.mjs`, `tools/check-kit.mjs` (Node 26).

**Máy kiểm kit**: `node tools/check-kit.mjs --verbose`: 68 file, 49 md, 7 agent, 18 sơ đồ; Lỗi 0, Cảnh báo 2 (K11: `agents/executor-playwright.md` thân bài 191 dòng, +29% so với P; `commands/qa-orchestrator.md` 230 dòng, +22%). K13, K21 bỏ qua vì cần repo P, bản copy thật; K14 chỉ kiểm `classDef` và loại sơ đồ. Hai cảnh báo K11 đã có lý do ở bảng xử lý, không báo lại.

**`build-rtm.mjs`** trên bộ dữ liệu giả lập: một thư mục đồ án nhỏ ngoài repo (copy `build-rtm.mjs`, `lib/csv.mjs`, `lib/run-summary.mjs`, một spec giả, `package.json`, `playwright.config.ts`; `code_hash` tính bằng chính `codeHash()`), mỗi tình huống một feature, chạy `node scripts/build-rtm.mjs <feature>` riêng từng feature.

| Feature | Tình huống | Mong đợi | Thực tế | Kết quả |
|---|---|---|---|---|
| F1 | Lần full + tập con `-g` mới hơn cùng code (TC-002 fail → pass) | TC-002 lấy kết quả tập con, TC khác giữ lần full, cột "Lần chạy" đúng | TC-002 Passed từ `run-…100000`, TC khác từ `run-…090000`; exit 0 | Đạt |
| F1 | Bug `Fixed` (TC `test.fail()` vẫn fail), `Reopened`, `Closed`, `Deferred` | `Fixed` vẫn mở, dòng "chờ test xác nhận"; `Deferred` dòng riêng; `Closed` không mở | Bug mở: BUG-01, 02, 04; chờ xác nhận: BUG-01; hoãn: BUG-04 | Đạt |
| F1 | Nhãn `flaky` ở `labels.json` của lần full | TC hiện Flaky, AC "Cần xem lại" | TC-004 Flaky, AC-3 "Cần xem lại" | Đạt |
| F1 | Nhãn `script-issue` ở lần full, tập con sau đó pass | Lấy kết quả tập con | TC-002 Passed | Đạt |
| F1 | Lần evidence khác RTM | Cảnh báo đúng TC | "TC-001 (evidence: Failed, RTM: Passed)" | Đạt |
| F1 | TC `manual-only` M2, `needs_human_confirm: true`, pass | Chưa tính đạt tới khi người duyệt xác nhận | Passed, AC-4 Đạt | Không đạt (R2-04) |
| F2a | Test có `env_error` (ECONNREFUSED), không nhãn | Blocked (môi trường), không Failed | "Blocked (môi trường)", Failed 0 | Đạt |
| F2b | Cả lần full gắn `env-issue` | Mọi test fail thành Blocked, báo lần gốc lỗi môi trường | Blocked 2, cảnh báo, exit 0 | Đạt (mức cảnh báo: R2-15) |
| F3a | Lần full duy nhất có `code_hash` cũ | Mục "Lỗi", exit 1 | Lỗi `deadbeef0000 ≠ 8f52…`, exit 1 | Đạt |
| F3b | Lần full trên code cũ, tập con `-g` trên code mới (luồng healer / bước 6) | Theo tài liệu: gộp, TC khác giữ lần full | Lỗi ở lần gốc, exit 1 | Lệch tài liệu (R2-01) |
| F4 | Chỉ có tập con | Không sinh RTM, exit 1 | Thông báo chưa có lần full, exit 1, không ghi `rtm.md` | Đạt |
| F5 | TC `flaky` ở lần full, pass ở tập con mới hơn cùng code | Vẫn hiện Flaky hoặc cảnh báo tới khi chốt | Passed, AC Đạt, Flaky 0 | Không đạt (R2-03) |
| F6 | Lần API mặc định (bỏ `@full`) mới hơn lần full | Không làm gốc; gộp như tập con | Gốc là lần full, TC-001 lấy lần mặc định | Đạt |
| F7 | TC nhãn `real-bug`, lỗi khớp `net::ERR_` | Failed (bug đã duyệt) | "Blocked (môi trường)", Failed 0 | Không đạt (R2-02) |

**`summarize()`** (`lib/run-summary.mjs`) trên báo cáo JSON Playwright giả lập 5 test: mã lần chạy UTC có giây đúng; đường dẫn repo thay bằng `<repo>`; `trace` thành đường dẫn tương đối; `expected_fail` 2, `env_error` 2 (một là test `test.fail()` lỗi 503: R2-02); lỗi assertion "Expected: 200 Received: 503" không bị coi là lỗi môi trường.

**`check-docs.mjs`**: dòng tiêu đề `test-cases.csv` đổi một tên cột → ERROR kiểm 3, exit 1; thư mục chưa có `qa-runs/` → chỉ kiểm tài liệu cấp repo, 0 lỗi, exit 0.

**Không chạy được ở lượt này**: `run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs` cần Playwright và hệ thống thật; chỉ đọc code. Lệnh đề xuất khi có đồ án thật: `npm run test:run -- <feature> --official`, rồi `-g` một TC sau khi sửa code, rồi `npm run rtm -- <feature>` (xác nhận R2-01 trên dữ liệu thật).

## Kết luận

**Cần sửa.** Hai phát hiện Nghiêm trọng của lượt 1 đã sửa: RTM không còn lặng lẽ dùng tập con hay lần chạy lệch code, bộ hồi quy chọn theo phân tích ảnh hưởng và có người duyệt. 30/32 phát hiện đã sửa; SQ-A06, SQ-C02 sửa chưa đủ.

Bốn phát hiện Lớn mới đều nằm ở chỗ nối giữa tài liệu và `build-rtm.mjs`, sửa được cục bộ:

- tài liệu hứa gộp tập con sau khi code đổi, script lại chặn (R2-01);
- dấu hiệu lỗi môi trường che nhãn `real-bug` (R2-02);
- nhãn flaky mất khi tập con pass (R2-03);
- kết quả làm tay chưa xác nhận tính là đạt (R2-04).

Sửa bốn mục này, chạy lại bộ dữ liệu giả lập (F1, F3b, F5, F7), rồi orchestrator tự kiểm hoặc qa-reviewer soát lượt 3 riêng phần đó. Không cần làm lại kit. Các mục Nhỏ ghi bảng "Xử lý sau review", sửa được ở v0.1.1 nếu người dùng duyệt.

## Xử lý sau review

| ID | Cách xử lý | Trạng thái | File:dòng |
|---|---|---|---|
