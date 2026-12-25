# Soát cụm 9b của kit v0.3 (topic api-fuzzing-schemathesis), project-manager và qa-reviewer

Lượt soát duy nhất của topic `api-fuzzing-schemathesis` trước vòng sửa (quyết định chủ kit 23).

- **Ngày · Phiên bản soát**: 2026-12-25 · `baf0f6d` (chưa commit)
- **Mã phát hiện**: QA9B-01 → 13 (code mẫu), PM9B-01 → 13 (tài liệu)
- **Kết luận**: QA Cần sửa; PM Đi tiếp sau khi sửa
- **Lý do**: công bố báo cáo, soát `command` (QA9B-01 → 03); phạm vi thuộc tính, phạm vi triage (PM9B-03, 09)
- **Chỉ ở kit**: không copy sang đồ án

## Phạm vi và bằng chứng

- **Phạm vi**: `topics/api-fuzzing-schemathesis/**` (10 file tài liệu, code mẫu), `agents/script-gen-schemathesis.md`, `agents/executor-schemathesis.md`, `commands/qa-orchestrator-api-fuzzing-schemathesis.md`, phần sửa chung (`core/sources-core.md` mục 2.17 và quyết định 47, `CHANGELOG.md`, `BACKLOG.md`), `tools/check-kit.mjs` (K22).
- **Đối chiếu**: quyết định chủ kit 47; lần thăm dò môi trường của topic 2026-12-24; lần chạy thật của code mẫu trên bản copy (nháp, chính thức, `compare_draft.py`, `diff_versions.py`, `repro.py`, bảy ca phá có chủ đích).
- **Code mẫu**: đọc `scripts/**`, `lib/**`, `tests/**`, `qa-runs/example/`, CI; ca hỏng của QA9B-03, 04, 09, 11, 12 chạy trên dữ liệu giả của test đơn vị hay bản sao tạm.
- **Máy kiểm**: `node tools/check-kit.mjs --stats` 0 Lỗi 0 Cảnh báo lúc soát; số liệu của mục "Cụm 9b" trong `CHANGELOG.md` khớp số đếm.
- **Văn phong**: không thấy tên nguồn đã gỡ, đường dẫn máy, lối nói chuyện hay câu trích lời chủ kit.

## Đánh giá chung

Topic bám hợp đồng chung: đích chỉ loopback, đặc tả ghim và so `GET /docs`, ảnh ghim digest, lệnh Schemathesis dựng từ `fuzz/scope.json`, kết cục tách `run-error`, `invalid-env` khỏi `passed`, 17 cách báo đạt sai có ca đỏ. Chỗ hở của code mẫu: (1) lần chính thức lỗi vẫn xoá hay ghi đè `schemathesis-report/` của lần hợp lệ trước; (2) máy kiểm `command` chỉ soát một danh sách cờ, cờ như `--mode positive` lọt qua; (3) lần chạy vai `reference` với tài khoản sai vai vẫn `passed`. Chỗ hở của tài liệu: phạm vi thuộc tính ghi "cả hai bản" cho PR-1 → PR-4, PR-6 trong khi quyết định 47 và bộ mẫu chỉ chạy PR-1, PR-2 trên with-bugs; không rõ chữ ký của lần chạy `reference` và khảo sát có phải triage; CK-FZ-19 → 21 không thuộc lượt soát nào; FZ-03 mang mức Bắt buộc không có căn cứ P, L hay K.

## Phát hiện của qa-reviewer (code mẫu)

| ID | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|
| QA9B-01 | Trung bình | `starter/scripts/run_tests.py` (publish báo cáo) | Lần chính thức gọi bước chép báo cáo cho mọi bản kể cả khi phần fuzz lỗi đọc báo cáo; thư mục `schemathesis-report/<feature>/<bản>/` bị xoá trước khi đọc, lỗi đọc không được bắt nên mã thoát 1 thay cho 3 và hồ sơ không được ghi | Chỉ chép khi phần fuzz của bản đó không có lỗi chạy; đọc trước khi xoá; lỗi đọc thành `run-error`; test đơn vị |
| QA9B-02 | Trung bình | `starter/scripts/run_tests.py` (publish báo cáo) | Lần chính thức không hợp lệ vẫn ghi đè báo cáo đã công bố của lần hợp lệ trước; `repro.py`, RTM và bằng chứng lệch nhau | Chỉ chép khi lần chạy hợp lệ; ghi mã lần chạy vào thư mục báo cáo |
| QA9B-03 | Trung bình | `starter/scripts/lib/report.py` (soát `command`) | Chỉ soát một danh sách cờ; `--mode positive`, `--max-failures 1`, `-x` lọt qua, FG-10 không được giữ | So toàn bộ token của `command` với lệnh dựng từ `scope.json`; ca đỏ cho `--mode positive` |
| QA9B-04 | Trung bình | `starter/scripts/lib/report.py` (vai `reference`) | Vai `reference` bỏ qua cảnh báo độ phủ; mọi operation không có ca được nhận cùng `missing_auth` vẫn cho phần fuzz `passed` | `missing_auth` hay không operation nào có ca được nhận thì `incomplete`; ca đỏ |
| QA9B-05 | Trung bình | `starter/tests/properties/example/` (PR-1, PR-2) | Thuộc tính đúng một cách rỗng khi API trả danh sách rỗng | Ca cố định đòi có dữ liệu, hay đếm ví dụ có dữ liệu |
| QA9B-06 | Trung bình | CI `checks.yml`; `tests/negative-controls/example/test_nc.py` | Cassette của NC-1, NC-2 không qua `redact.py`; CI tải cả thư mục nháp lên artifact, có thể chứa JWT | Che thư mục NC; chỉ tải hồ sơ `run-*.json` |
| QA9B-07 | Thấp | `tools/check-kit.mjs` K22 | Theo dõi chuỗi ba nháy chỉ theo dòng mở đầu; dòng đóng đứng riêng bị coi là mở docstring, URL công khai sau đó không bị kiểm | Lật trạng thái theo số lần xuất hiện trên mọi dòng; ca hỏng |
| QA9B-08 | Thấp | `starter/README.md` bảng FG; `tests/unit/test_false_green.py` FG-10 | README ghi FG-10 so `command` với `st_args`, test chỉ kiểm lệnh tự dựng | Sau QA9B-03, test đưa cờ thừa vào và đòi lỗi |
| QA9B-09 | Thấp | `starter/scripts/lib/report.py` (khớp triage) | Dòng `STnnn *` hay đường có `*` phủ mọi operation bất kể loại | `*` chỉ đứng một mình và chỉ cho `noise`; khớp operation chính xác |
| QA9B-10 | Thấp | `starter/scripts/run_tests.py` | Còn token sau khi che chỉ ghi vào lý do, không đổi kết cục | Đưa vào lỗi chạy trước khi tính kết cục |
| QA9B-11 | Thấp | `starter/scripts/check_docs.py` | Tên feature sai vẫn in "0 lỗi", mã 0 | Feature không có `qa-runs/<feature>/` thì mã 2 |
| QA9B-12 | Thấp | `starter/scripts/lib/csvutil.py` | CSV có BOM (lưu từ Excel) làm `build_rtm.py` lỗi không thông báo, máy kiểm báo sai nguyên nhân | Đọc `utf-8-sig` hay báo rõ BOM |
| QA9B-13 | Thấp | `starter/scripts/compare_draft.py` | Không so chữ ký của operation khảo sát giữa nháp và chính thức | So thêm, in riêng là khảo sát |

## Phát hiện của project-manager (tài liệu)

| ID | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|
| PM9B-01 | Trung bình | pipeline thẻ bước 0 | Thẻ ghi `stack.py up` cần biến mật khẩu CSDL (code sinh ngẫu nhiên `TS_DB_*`), không nhắc `TS_EMAIL`, `TS_PASSWORD` bắt buộc cho smoke | Bỏ ý mật khẩu CSDL; ghi hai biến tài khoản trước lệnh smoke |
| PM9B-02 | Trung bình | tooling mục 6 | `scripts/lib/env.py` (tên bản, cổng) và `scripts/diff_versions.py` (tên hai bản) xếp "Không chỉnh", trái README code mẫu và code | Thêm hai dòng vào bảng, bỏ khỏi dòng "Còn lại" |
| PM9B-03 | Trung bình | pipeline sơ đồ 2.3, mục 4, mục 11; FZ-14; khung triage | Không rõ chữ ký của lần chạy `reference` (sprint5) và của khảo sát giỏ hàng có phải có dòng triage | Định nghĩa phạm vi triage theo vai `triage`; ghi rõ ở các chỗ đó |
| PM9B-04 | Trung bình | rules FZ-18 | Hiệu lực Khuyến nghị nhưng dòng Quy tắc viết "phải có" | Đổi thành "nên có" |
| PM9B-05 | Thấp | checklist mục 1 | Đường dẫn báo cáo thiếu cấp `<bản>` | `schemathesis-report/<feature>/<bản>/report.json` |
| PM9B-06 | Thấp | khung triage, ví dụ | Dòng `ST101 GET /products` xếp `real-bug` khi lý do còn là câu hỏi; trái CK-FZ-15 | Ghi câu trả lời đã chốt và liên kết `BUG-nn` |
| PM9B-07 | Thấp | pipeline sơ đồ 2.3 | Ô "PR-5: skip" trong khối with-bugs như phần chạy bình thường | Bỏ ô hay đổi nhãn |
| PM9B-08 | Trung bình | `starter/README.md` (cột "Ai đọc, ai ghi" của `fuzz/scope.json`) | README ghi script-gen-schemathesis ghi `scope.json` sau HITL #2, pipeline và tooling giao test-impl ở bước 2 | test-impl ghi ở bước 2, duyệt ở HITL #2; script-gen-schemathesis chỉ đọc |
| PM9B-09 | Trung bình | pipeline sơ đồ 2.3, bước 2, mục 4, mục 11 | PR-1 → PR-4, PR-6 ghi "cả hai bản", "sprint5: PR-1 → PR-6", rộng hơn quyết định 47 và bộ mẫu | Chọn một phạm vi khớp quyết định 47 và bộ mẫu |
| PM9B-10 | Thấp | pipeline FG-15; LFZ-03 | "9 / 58" đọc như 9 trên 58; "che 54 chỗ" không rõ phạm vi đếm | Ghi theo từng bản; nói rõ hay bỏ số 54 |
| PM9B-11 | Thấp | tooling mục 6 | Dòng bộ mẫu không liệt kê phần phải gỡ | Ghi đủ bốn phần, gỡ trong một commit |
| PM9B-12 | Trung bình | pipeline thẻ bước 0a, 0, 6, 7; lệnh điều phối | CK-FZ-19 không thuộc lượt soát nào; CK-FZ-20, 21 không có ở bước 6, 7 | Giao CK-FZ-19 cho một lượt soát, CK-FZ-20, 21 cho `review-defects.md` |
| PM9B-13 | Trung bình | rules FZ-03 | Phần Bắt buộc (giấy phép, không commit) gán cho quyết định 47, nhưng chi tiết quyết định 47 không có ý đó; nguồn O chỉ cho Khuyến nghị | Thêm căn cứ có sẵn hay hạ về Khuyến nghị |

## Thứ tự sửa đề xuất

1. QA9B-01 → QA9B-04, QA9B-10 trong `run_tests.py`, `lib/report.py`, kèm ca đỏ mới; chạy lại lần nháp và chính thức trên bản copy.
2. PM9B-03, PM9B-09 (phạm vi triage, phạm vi thuộc tính) và PM9B-13 (hiệu lực FZ-03).
3. Các phát hiện còn lại cùng vòng.
4. Dòng của biên bản này ở bảng "File" của `reviews/README.md`, số file ở `CHANGELOG.md`.

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-25 (quyết định chủ kit 23); ghi ở `CHANGELOG.md` mục "Cụm 9b". Code mẫu (QA9B, PM9B-08) và tài liệu sửa song song; tài liệu topic ghi theo code đã sửa.

- **Tài liệu**: phạm vi triage và phạm vi thuộc tính viết theo code (`run_tests.py` chỉ đối chiếu `triage.md` khi `role` = `triage`; `report.analyze` tách chữ ký khảo sát) và theo bộ mẫu (`test-cases.csv` cột `version`, mục `properties` của `fuzz/scope.json`).
- **Code mẫu**: mỗi sửa có ca đỏ viết trước (đỏ rồi xanh); `python -m pytest` 113 passed (venv tạo từ `requirements.lock --require-hashes`); `check_fuzz.py`, `check_docs.py example` 0 lỗi.
- **Chạy thật lần hai** (bản copy mới, hai stack Toolshop): hai lần nháp, hai lần chính thức và một lần chính thức sai mật khẩu. Kết quả: 1241 ca / 41 chữ ký (with-bugs, cộng khảo sát `POST /products`), 1425 / 38 (sprint5), trùng lần chính thức trước; `RUN_ID` đúng, báo cáo cũ giữ nguyên khi lần chạy lỗi; `missing_auth` rỗng ở sprint5; PR-1, PR-2 có dữ liệu (total 26, 3 trang); NC-3 ra đúng 1 test đỏ; `command` thật không sinh run-error giả. Lần chạy này tìm thêm lỗ rò ở QA9B-06 (xem bảng), đã sửa và chạy lại. Unit test 114 passed.
- **Máy kiểm**: `node tools/check-kit.mjs` 0 Lỗi, 0 Cảnh báo; `--mermaid` 56/56 sơ đồ hợp lệ.
- **BACKLOG**: BL-91 (quy tắc chung về giấy phép, không đóng gói tài liệu của bên thứ ba), BL-92 (giao CK-CDC-19 → 21 cho lượt soát của topic `api-contract-pact`).

| ID | Xử lý | Trạng thái |
|---|---|---|
| QA9B-01 | Báo cáo dựng ở `test-results/…/publish/` rồi mới thay `schemathesis-report/`; báo cáo không đọc được là `run-error` (mã 3), báo cáo cũ giữ nguyên. Test `test_official_publish_skips_run_dir_without_one_report` | đã sửa; đã chạy thật |
| QA9B-02 | Chỉ lần chính thức hợp lệ mới thay báo cáo; thêm file `RUN_ID`. Test `test_official_publish_only_when_run_is_valid`, `test_official_valid_run_publishes_with_run_id` | đã sửa; đã chạy thật |
| QA9B-03 | `command_issues` so mọi cờ của `command` với `scope.st_args` (bỏ cờ do script tự thêm: `--url`, `--report*`, `--no-color`). Test `test_fg10_any_flag_outside_scope_in_command_is_run_error`, `test_fg10_command_order_and_include_name_values_do_not_matter` | đã sửa; đã chạy thật |
| QA9B-04 | Vai `reference`: `missing_auth` ngoài khảo sát hay không operation nào ngoài khảo sát có ca được nhận thì `incomplete`. Test `test_fg03_reference_missing_auth_is_incomplete`, `test_fg06_reference_with_no_accepted_case_anywhere_is_incomplete`; pipeline mục 6.1, FZ-09, tooling mục 5 ghi theo | đã sửa; đã chạy thật |
| QA9B-05 | Thêm test chặn dữ liệu rỗng `test_pr1_range_has_products`, `test_pr2_sorted_list_spans_pages`; NC-3 chỉ chạy test PR-2 chính. Test đơn vị `test_property_guards_fail_on_empty_data` | đã sửa; đã chạy thật |
| QA9B-06 | Che cả thư mục phần pytest (gồm cassette NC-1, NC-2), còn token là `run-error`; CI chỉ tải `run-*.json` của lần nháp. Test `test_pytest_part_outputs_are_redacted`; pipeline FG-15, tooling mục 4 ghi theo. Lần chạy thật thứ hai: cassette NC không chứa JWT (Schemathesis ghi `Authorization` là `[Filtered]`), nhưng Gitleaks tìm thấy 90 chỗ rò trong luồng `st/ndjson-*.ndjson` thô, nơi body lưu dạng `"$base64"` và trang lỗi debug in lại header. Sửa thêm: `count_jwts`, `redact_text` giải mã body `"$base64"`, che rồi mã hóa lại; test `test_redact_token_inside_base64_body_of_ndjson` (đỏ trước). Lần nháp sau sửa: Gitleaks 0 | đã sửa; đã chạy thật |
| QA9B-07 | K22 đếm ba nháy trên mọi dòng; đã chứng minh đỏ trên bản kit hỏng dựng tạm ngoài repo (đã xoá) | đã sửa |
| QA9B-08 | Test FG-10 đưa cờ thừa vào `command` và đòi lỗi (cùng hai test của QA9B-03); bảng FG của README code mẫu ghi theo | đã sửa |
| QA9B-09 | `*` chỉ đứng một mình và chỉ cho `noise`, đường có `*` là lỗi; khớp operation chính xác; dòng `chỉ <bản khác>` không phủ bản đang chạy. Test `test_triage_star_only_alone_and_only_for_noise`, `test_triage_row_only_for_other_version_does_not_cover`; tooling mục 5 ghi theo | đã sửa |
| QA9B-10 | Còn token sau khi che là `run-error`, mã 3. Test `test_official_token_left_after_redaction_is_run_error` | đã sửa; đã chạy thật |
| QA9B-11 | `check_docs.py <feature>` không có `qa-runs/<feature>/` thì mã 2. Test `test_check_docs_unknown_feature_is_exit_2`; tooling mục 4 ghi theo | đã sửa |
| QA9B-12 | `read_csv` đọc `utf-8-sig`; `check_docs.py` luật 1 báo BOM; `build_rtm.py` thiếu cột `tc_id` thì thông báo. Test `test_csv_saved_with_bom_is_read_and_reported`, `test_build_rtm_csv_without_tc_id_column_is_a_message` | đã sửa |
| QA9B-13 | `compare_draft.py` so thêm `survey.findings`, in riêng "chữ ký khảo sát". Test `test_compare_survey_findings_differences_are_exit_1`; pipeline mục 12, tooling mục 4 ghi theo | đã sửa |
| PM9B-01 | Thẻ bước 0 thêm dòng "Biến môi trường": `TS_EMAIL`, `TS_PASSWORD` bắt buộc trước smoke (setup-env mục 3; thiếu thì mã 2), `TS_DB_*` tự sinh khi chưa đặt; bỏ ý cần mật khẩu CSDL ở ô Lệnh | ✅ |
| PM9B-02 | Tooling mục 6 thêm dòng `scripts/lib/env.py` (`VERSIONS`: tên bản, cổng, project compose) và `scripts/diff_versions.py` (`BASE`, `OTHER`); dòng "Còn lại" chỉ còn file khác của `lib/` | ✅ |
| PM9B-03 | Pipeline mục 6.1 định nghĩa "phạm vi triage" (chữ ký của lần chạy vai `triage` trừ `survey_operations`) và nơi ghi chữ ký `reference`, khảo sát (hồ sơ lần chạy, `diff-versions.md`, báo cáo hoàn tất; không cần dòng triage); sơ đồ 2.3 tách mũi tên sang file bằng chứng; mục 1, bảng vai, bước 3, 4, 5.2, mục 4 "Hai bản", mục 10, mục 11, FZ-14, CK-FZ-15, khung triage, README topic, tooling mục 5, hai agent của topic ghi theo | ✅ |
| PM9B-04 | FZ-18 dòng Quy tắc: "nên có" | ✅ |
| PM9B-05 | Checklist mục 1: `schemathesis-report/<feature>/<bản>/report.json`, `junit.xml` | ✅ |
| PM9B-06 | Ví dụ khung triage: câu trả lời `Qn` đã chốt tham số rỗng phải bị từ chối bằng 4xx, liên kết `BUG-nn` | ✅ |
| PM9B-07 | Sơ đồ 2.3 bỏ ô PR-5 của with-bugs; dòng đọc sơ đồ ghi with-bugs không chạy PR-5, bị chọn và skip là `incomplete` (FG-13) | ✅ |
| PM9B-08 | `starter/README.md` bảng File, dòng `fuzz/scope.json`: test-impl ghi mục `features.<feature>` ở bước 2, duyệt ở HITL #2; script-gen-schemathesis chỉ đọc | ✅ |
| PM9B-09 | Theo quyết định 47 và bộ mẫu: PR-1, PR-2 chỉ with-bugs; sprint5 chạy PR-5, khảo sát giỏ hàng và lần chạy Schemathesis vai `reference`; PR-3, PR-4, PR-6 ghi là ví dụ đồ án có thể thêm, bản chạy chốt ở HITL #2. Bỏ mọi chỗ ghi PR-1 → PR-6 chạy trên cả hai bản (pipeline sơ đồ 1, 2.3, bước 1, 2, mục 4, HITL #1, mục 11; lệnh điều phối; README topic; tooling mục 2; thuật ngữ; CK-FZ-06) | ✅ |
| PM9B-10 | FG-15: "with-bugs 9, sprint5 58 tương tác chứa JWT"; LFZ-03 bỏ số 54, giữ "sau che còn 0" | ✅ |
| PM9B-11 | Tooling mục 6 ghi đủ `tests/properties/example/`, `tests/negative-controls/example/`, `qa-runs/example/`, mục `features.example` của `fuzz/scope.json`, gỡ trong một commit; gỡ thiếu thì CF-0, CF-11, job CI `stack`, K21 báo lỗi | ✅ |
| PM9B-12 | Thẻ bước 0 thêm dòng Review: CK-FZ-19 soát ở lượt bước 1; thẻ bước 1 `review-test-design.md` (CK-FZ-01, 02, 03, 19); bước 6 và bước 7 ghi `review-defects.md` (CK-FZ-20, CK-FZ-21), review cuối thêm CK-FZ-21; lệnh điều phối bước `[0]` và nhãn "Dùng ở bước" của checklist ghi theo. Topic `api-contract-pact` cùng lỗ hổng: BL-92 | ✅ |
| PM9B-13 | Không có quy tắc core hay quyết định chủ kit Bắt buộc về giấy phép, không đóng gói tài liệu của bên thứ ba (C-39 là bí mật, C-41 là hệ thống của công ty, `sources-core.md` mục 5 là cách kit dùng tài liệu ngoài; DB-13 Khuyến nghị): FZ-03 hạ về Khuyến nghị, dòng Nguồn bỏ quyết định 47, dòng Nguồn cuối file bỏ FZ-03 khỏi phần Bắt buộc; BL-91 đề xuất chủ kit quyết. Quyết định 47 không đổi | ✅ |
