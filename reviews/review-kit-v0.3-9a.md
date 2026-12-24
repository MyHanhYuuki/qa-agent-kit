# Soát cụm 9a của kit v0.3 (topic api-contract-pact), project-manager và qa-reviewer

Lượt soát duy nhất của topic `api-contract-pact` trước vòng sửa (quyết định chủ kit 23), hai vai trong một lượt.

- **Ngày · Phiên bản soát**: 2026-12-24 · cây làm việc trên `2c6fed8` (chưa commit)
- **Mã phát hiện**: R9A-01 → R9A-16 (Lớn 3, Nhỏ 13)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Đi tiếp sau khi sửa
- **Lý do**: kết cục khi consumer đỏ, gác `can-i-deploy`, phạm vi code mẫu (R9A-01 → 03)
- **Chỉ ở kit**: không copy sang đồ án

## Phạm vi và bằng chứng

- **Phạm vi**: `topics/api-contract-pact/**` (9 file tài liệu, code mẫu), `agents/script-gen-pact.md`, `agents/executor-pact.md`, `commands/qa-orchestrator-api-contract-pact.md`, phần sửa chung (`README.md`, `topics/README.md`, `AGENTS.md`, `core/sources-core.md` mục 2.15 và quyết định 45, 46, `CHANGELOG.md`, `BACKLOG.md`), `tools/check-kit.mjs` (K22, K25).
- **Đối chiếu**: hợp đồng chung giữa tài liệu và code mẫu của cụm 9a; ghi chép thăm dò môi trường 2026-12-24; quyết định chủ kit 45, 46.
- **Code mẫu**: đọc `scripts/**`, `tests/**`, `qa-runs/example/`, CI; ca thử của máy kiểm `check_contract.mjs` chạy trên bản sao tạm (R9A-15).
- **Văn phong**: không thấy lối nói chuyện, lời dặn agent, câu trích lời chủ kit trong tài liệu topic.

## Đánh giá chung

Topic bám hợp đồng chung: một lần chạy dựng broker sạch, kiểm cổng, digest, cây sạch; kết cục `run-error`, `invalid-env` tách khỏi `passed`; đối chứng âm, toxic sót, proxy không trên đường, bộ đếm circuit breaker, verify kế thừa đều có ca đỏ. Chỗ hở chính: (1) consumer test đỏ thật không bao giờ thành `failed`, nên lỗi hợp đồng phía consumer rơi vào nhánh "tạm dừng, kiểm môi trường"; (2) gác `can-i-deploy` lấy danh sách provider từ ma trận broker trả về, không từ pact đã khai báo; (3) người mới đọc README và tooling mục 6 không biết đồ án phải tự viết NC-2, NC-4, RS-1, RS-4 → RS-6 trước khi "xong". Các phát hiện Nhỏ là chỗ tài liệu lệch code (đích, mật khẩu, bước sửa, CI) và ba lỗ nhỏ của máy kiểm.

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| R9A-01 | PM | Lớn | `topics/api-contract-pact/README.md` "Cách dùng"; tooling mục 6 | Định nghĩa xong và CK-CDC-06 đòi NC-1 → NC-5 đỏ ở lần chính thức, nhưng code mẫu không có proxy đột biến cho NC-2, NC-4, không có RS-1, RS-4 → RS-6; hai chỗ người mới đọc để ước lượng việc không cảnh báo | Thêm cảnh báo phạm vi ở README "Cách dùng" và tooling mục 6 (proxy đột biến, cổng vào `qa-targets.json`, RS phải viết); mục BACKLOG cho proxy đột biến trong code mẫu |
| R9A-02 | QA | Lớn | `starter/scripts/run_tests.mjs` :183, :193; `lib/pactfiles.mjs` :102 | Consumer test đỏ thật luôn thành `run-error` (mã 3): pact thiếu tương tác đỏ bị coi là lỗi pact, lần chạy có phần provider đẩy "consumer đỏ" vào lỗi chạy. Trái bảng kết cục (`failed` khi có test hỏng); RTM bỏ qua lần chạy | Consumer đỏ: không đẩy lỗi chạy, bỏ kiểm "thiếu tương tác" cho tương tác đã đỏ; kết cục `failed`; ca đỏ mới |
| R9A-03 | QA | Lớn | `starter/scripts/run_tests.mjs` :212–214, :45 | Gác "verify của chính lần chạy" lấy provider từ dòng ma trận broker trả về; pact tới provider không có dòng ma trận (không `record-deployment`) không bị kiểm, lần chạy `passed`. Danh sách `PROVIDERS` cứng | Lấy provider từ pact đã khai báo của consumer; provider khai báo mà không ghim thì `run-error`; ca đỏ mới |
| R9A-04 | PM | Nhỏ | pipeline :199; setup-env :15; checklist :40 | Tài liệu cho đích là "127.0.0.1, tên dịch vụ Docker", nhưng `check_target.mjs` chỉ nhận loopback | Ghi rõ đích chỉ loopback (`localhost`, `127.0.0.1`, `[::1]`); tên dịch vụ Docker chỉ dùng trong compose |
| R9A-05 | PM | Nhỏ | `starter/README.md` :133 | Dòng file ghi ca đỏ `FG-00` → `FG-26`, bảng ca đỏ chỉ có `FG-01` → `FG-25` | Thêm `FG-00`, `FG-26` vào bảng hay sửa dòng file |
| R9A-06 | PM | Nhỏ | `commands/qa-orchestrator-api-contract-pact.md` :77 | Luật 6: NC không đỏ ở lần nháp thì "về bước 5"; trước lần chính thức vẫn là bước 3, bước 5 chỉ cho `script-issue` sau lần chính thức; đếm `heal_counters` sai chỗ | NC không đỏ: script-gen-pact sửa trong bước 3 (tối đa 2 lần nháp mỗi TC) |
| R9A-07 | PM | Nhỏ | `BACKLOG.md` BL-78 | Lý do ghi "pipeline mục 12 đề xuất chỉ RS nhanh trên CI"; pipeline không nói vậy, CI chạy lần nháp đủ bốn phần gồm RS chờ lâu | Viết lại lý do theo hiện trạng |
| R9A-08 | PM | Nhỏ | `CHANGELOG.md` mục cụm 9a | "ca đỏ R1 → R9" là mã không định nghĩa ở đâu trong kit | Mô tả bằng lời hay trỏ chỗ định nghĩa |
| R9A-09 | PM | Nhỏ | `README.md`; `topics/README.md`; glossary của topic | "consumer-driven" dịch là "hướng người dùng"; trong kit "người dùng" là con người, consumer ở đây là dịch vụ gọi API | Dịch "do phía gọi API (consumer) dẫn dắt" ở ba chỗ |
| R9A-10 | PM | Nhỏ | `AGENTS.md` :6 | Nhãn "Topic có sẵn" ghi 4 topic, `README.md` và `topics/README.md` ghi 5 | Thống nhất 5 topic, `api-contract-pact` ghi v0.3 |
| R9A-11 | PM | Nhỏ | `starter/qa-runs/example/test-cases.csv` | 11 TC để trống `viewpoint_id` dù `viewpoint.csv` có VP-01 → VP-07; mẫu dạy bỏ truy vết VP → TC | Điền `viewpoint_id`, cập nhật bản chép ở `tests/unit/fixtures/example/` |
| R9A-12 | PM | Nhỏ | setup-env :25 | Ô mật khẩu ghi "Dùng ở đâu: `docker-compose.yml`, `.env`", trái quy ước mật khẩu chỉ gõ ở dòng lệnh | Bỏ `.env`; ghi biến môi trường gõ ở dòng lệnh, compose đọc |
| R9A-13 | QA | Nhỏ | `starter/scripts/run_tests.mjs`; `lib/record.mjs` :3–11; CDC-09; pipeline mục 6 | Tài liệu nói lỗi state handler làm lần chạy `run-error`; code không phát hiện, handler ném lỗi thành tương tác đỏ, kết cục `failed` hợp lệ (đỏ giả tính như kết quả thật) | Phát hiện lỗi state handler và đẩy lỗi chạy, hay sửa tài liệu cho khớp code |
| R9A-14 | QA | Nhỏ | `starter/scripts/check_contract.mjs` :28, :165–172 | CC-3 bỏ lọt: `equal(...)` coi là matcher; giá trị cứng trong biến rồi spread; mảng literal. Cả ba 0 lỗi trên bản sao tạm | Bỏ `equal` khỏi danh sách matcher hay cảnh báo riêng; báo spread, phần tử literal; thêm ca vào FG-21 |
| R9A-15 | QA | Nhỏ | `starter/scripts/compare_draft.mjs` :42–44 | Chưa có lần chính thức thì lần nháp chỉ cần `passed`; nháp `--part=consumer` báo "khớp" | Đòi lần nháp đủ bốn phần trước khi so |
| R9A-16 | QA | Nhỏ | `tools/check-kit.mjs` K25 :1057, :1067 | Bỏ qua mọi import vào thư mục `.gitignore` ghi `/<dir>/`, không đối chiếu file có trong `sut/sources.json`; import nhầm tên vẫn qua | Với topic có `sut/sources.json`: import vào `sut/downloads/` phải trùng một `path` của file đó |

## Thứ tự sửa đề xuất

1. R9A-02, R9A-03 trong `run_tests.mjs`, kèm ca đỏ mới; chạy lại lần nháp và chính thức trên bản copy.
2. R9A-01 (cảnh báo phạm vi, BACKLOG), R9A-13 (code hay tài liệu).
3. R9A-04 → R9A-12, R9A-14 → R9A-16 cùng vòng.
4. Dòng của biên bản này ở bảng "File" của `reviews/README.md`, số file ở `CHANGELOG.md`.

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-24 (quyết định chủ kit 23); ghi ở `CHANGELOG.md` mục "Cụm 9a".

- **Code mẫu**: ca đỏ mới FG-27 → FG-31 viết trước (đỏ), rồi sửa; `npm test` 68/68; `check_contract.mjs`, `check_docs.mjs` 0 lỗi.
- **Chạy thật** (bản copy, bộ PetClinic cục bộ): consumer đỏ cho `failed` mã 1; lần nháp đủ bốn phần `passed` 11/11 sau khi sửa; state handler hỏng cho `run-error` mã 3; đã gỡ bộ.
- **Máy kiểm**: `node tools/check-kit.mjs` 0 Lỗi, 0 Cảnh báo (cả `--mermaid`).

| ID | Xử lý | Trạng thái |
|---|---|---|
| R9A-01 | README topic "Cách dùng" có mục "Phạm vi code mẫu, việc đồ án tự làm trước lần chính thức" (NC-2, NC-4 bằng proxy đột biến, cổng vào `qa-targets.json`, RS-1, RS-4 → RS-6, cỡ việc ước lượng); tooling mục 6 cùng ý; BL-80 | ✅ |
| R9A-02 | `run_tests.mjs` `afterConsumer`: consumer đỏ thì `failed` (mã 1), tương tác thiếu của test đỏ không là lỗi chạy; publish, provider, `can-i-deploy`, negative bỏ qua, ghi `steps.skipped`; provider đỏ bỏ `record-deployment`, `can-i-deploy`, negative. FG-27; lần chạy thật consumer đỏ: mã 1. Pipeline mục 6.1, CDC-13 ghi theo | ✅ |
| R9A-03 | `deployIssues`: mọi provider pact của lần chạy khai báo phải ghim và có dòng ma trận verify trong lần chạy, không thì `run-error`; provider không ghim báo trước khi publish; chỉ "không" thì `failed`. FG-28. CDC-13, pipeline mục 6.2, tooling mục 4 ghi theo | ✅ |
| R9A-04 | Pipeline thẻ bước 0a, setup-env "Cách điền", CK-CDC-19: đích chỉ loopback (`localhost`, `127.0.0.1`, `[::1]`); tên dịch vụ Docker chỉ dùng trong compose | ✅ |
| R9A-05 | Bảng ca đỏ của `starter/README.md` có `FG-00` → `FG-31` (thêm FG-00, FG-26 và ca của vòng sửa) | ✅ |
| R9A-06 | Luật 6 của lệnh điều phối: NC không đỏ thì script-gen-pact sửa trong bước 3 (tối đa 2 lần nháp mỗi TC); bước 5 chỉ cho `script-issue` của lần chính thức | ✅ |
| R9A-07 | BL-78 viết lại: CI chạy lần nháp đủ bốn phần, gồm RS chờ lâu; chưa có cờ chỉ chạy RS nhanh, chưa cache ảnh | ✅ |
| R9A-08 | `CHANGELOG.md` mô tả 9 ca đỏ trên bộ thật bằng lời, bỏ mã nội bộ | ✅ |
| R9A-09 | "do phía gọi API (consumer) dẫn dắt" ở `README.md`, `topics/README.md`, glossary của topic | ✅ |
| R9A-10 | `AGENTS.md` nhãn "Topic có sẵn" ghi 5 topic, `api-contract-pact` (v0.3) | ✅ |
| R9A-11 | `viewpoint_id` của TC mẫu điền theo `viewpoint.csv`, bản chép ở `tests/unit/fixtures/example/` cập nhật; `check_docs.mjs` báo lỗi khi `viewpoint_id` không có, cảnh báo khi trống. Tooling mục 5 ghi theo | ✅ |
| R9A-12 | Setup-env ô mật khẩu: biến môi trường gõ ở dòng lệnh (CI đặt), compose đọc, không ghi vào file nào | ✅ |
| R9A-13 | Sửa code: `guardStates()` ở `lib/contract.mjs` ghi `state_error`, lần chạy `run-error`; luật CC-12 đòi bọc guard. FG-29, FG-30. Lần chạy thật với handler trỏ URL hỏng: Verifier vẫn cho tương tác đạt, chỉ guard bắt được (LCDC-12). CDC-09, pipeline, checklist ghi theo | ✅ |
| R9A-14 | CC-3 không nhận `equal()`; báo giá trị cứng ngoài matcher, mảng literal, biến trơn, spread biến. FG-31. Giới hạn của máy kiểm tĩnh (không lần theo biến, `includes()` vẫn nhận, chuỗi trước `:` của toán tử ba ngôi) ghi ở CDC-06, tooling mục 4 | ✅ |
| R9A-15 | `compare_draft.mjs`: chưa có lần chính thức thì lần nháp phải đủ bốn phần và `passed`. Tooling mục 4 ghi theo | ✅ |
| R9A-16 | K25: import vào `<thư mục>/downloads/` phải có trong `<thư mục>/sources.json`; đã chứng minh đỏ trên bản kit hỏng dựng tạm (đã xoá). `tools/README.md` ghi theo | ✅ |
