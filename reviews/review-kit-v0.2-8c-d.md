# Soát bài học đồ án D của kit v0.2 (topic database-sql), project-manager và qa-reviewer

Lượt soát duy nhất (quyết định chủ kit 23) của đợt đưa bài học đồ án D về kit, hai vai.

- **Ngày · Phiên bản soát**: 2026-12-23 · bản chưa commit trên `37c4203`
- **Mã phát hiện**: RD-01 → RD-12 (Nghiêm trọng 0, Lớn 5, Nhỏ 7)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Đi tiếp sau khi sửa
- **Lý do**: xanh giả ở phần mới (RD-01 → 04); CSDL chưa chạy (RD-12)
- **Chỉ ở kit**: không copy sang đồ án

## Phạm vi và bằng chứng

- **Phạm vi**: `git status`, `git diff` trên `37c4203` (28 file sửa, 7 mục mới): code mẫu (`compare_draft.py`, `repro.py`, `lib/gates.py`, `lib/sqlguard.py`, `tests/conftest.py`, `build_rtm.py`, `db/load_snapshot.py`, `check_docs.py`, `lib/csvutil.py`, CI, test đơn vị và `tests/unit/fixtures/`), tài liệu topic (pipeline, rules, tooling, khung sổ truy vấn, bài học, README), lệnh điều phối, agent `executor-sql`, `qa-reviewer`, `bug-reporter`, `core/sources-core.md` (dòng D, mục 2.14), `BACKLOG.md`, `CHANGELOG.md` mục "Cụm 8c: bài học đồ án D".
- **Đối chiếu**: bảng bài học D1 → D17 của đồ án D; bằng chứng ở repo đồ án D (chỉ đọc): `defects.md`, `reviews/*.md` của feature, bản ghi lần chính thức `run-results/run-*.json`.
- **Mã phát hiện**: họ `RD-nn` mới, chỉ trích trong `reviews/` như `RH-`, `R8C-`; chưa có ở `core/sources-core.md` mục 7 và `reviews/` (khác họ `D-n` của hướng dẫn QA mục 4.2 và chữ nguồn `D`).
- **Mức**: theo `core/doc-standard-core.md` mục 4; Lớn là phải sửa trong vòng sửa, Nhỏ là nên sửa trong vòng sửa hoặc ghi `BACKLOG.md` kèm lý do.
- **Máy kiểm**: `node tools/check-kit.mjs` trước khi thêm biên bản: 0 Lỗi, 0 Cảnh báo; `--project=<bản copy mới>` 0 Lỗi, 0 Cảnh báo. Sau khi thêm biên bản: 2 Lỗi do chính file này, đúng như dự kiến (K8 "File trong kit" 238 → 239 ở `CHANGELOG.md`; K16 thiếu dòng của biên bản ở bảng "File" của `reviews/README.md`); vòng sửa ghi hai chỗ đó.
- **Bản copy mới** (thư mục tạm ngoài repo): `kickoff-copy.mjs --topic=database-sql` (96 file), venv Python 3.12.10, `pip install --require-hashes -r requirements-lock.txt` được; `pytest tests/unit` 205 pass, 1 bỏ qua khi chưa có CSDL.
- **Bản copy đã gỡ bộ mẫu** (`tests/test_*_example.py`, `qa-runs/example/`, migration 001): 205 pass, 1 bỏ qua; `check_sql.py`, `check_docs.py` 0 lỗi. `qa-runs/` rỗng thì vòng lặp của CI nhận chữ `*` làm tên feature, `run_tests.py` thoát 2 (RD-10).
- **CSDL thật: KHÔNG CHẠY**. Docker engine (context `default`) không lên trong 20 phút chờ (kiểm mỗi 10 s); lượt soát không tự mở Docker. Không chạy: nạp bản chụp, `QA_REQUIRE_DB=1` (gồm FG-63, FG-66), `run_tests.py example --draft`, ca đỏ cần CSDL (test bắt ngoại lệ quanh `neg(…, repair=)`, câu sửa xoá cả bảng, `repro.sql` dùng lệnh của psql). Không có container, volume, file mật khẩu nào được tạo. RD-01, RD-02, RD-07 vì vậy dựa trên đọc code và ca đỏ không cần CSDL (ghi ở từng dòng)
- **Ca đỏ của lượt soát**: script và test riêng ở thư mục tạm ngoài repo, không thêm vào kit; kết quả ở cột "Vấn đề".

## Đánh giá chung

Đợt sửa đưa đủ 17 bài học về đúng đích ghi ở `sources-core.md` mục 2.14; phần hoãn có dòng BL-70 → BL-73 với điều kiện nhận đo được; tài liệu khớp code ở các hành vi chính (`compare_draft.py`, `repro.py`, cột Bug, `viewpoint.csv`, "tải lại"). Bản copy mới và bản đã gỡ bộ mẫu đều chạy được, nên D4 đã đạt. Các phần mới mở bốn đường xanh giả hay vượt gác mà test đơn vị của đợt chưa bắt: đối chứng trên dữ liệu sửa tạm cho test bắt ngoại lệ đạt (RD-01), `repro.sql` ra ngoài vai test qua lệnh của psql (RD-02), cổng ủy quyền mở bằng bảng không phải bảng "Cổng ủy quyền" (RD-03), `compare_draft.py` coi mọi lỗi bất biến của một test là cùng chỗ (RD-04).

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| RD-01 | QA | Lớn | `starter/tests/conftest.py` `neg` :123–125; `build_rtm.py` `test_status`; `check_sql.py` SQL-3 | Với `repair=`, fixture ghi bản ghi `negative_control` rồi mới ném `InvariantViolated`. Test bọc lời gọi trong `pytest.raises(Exception, match="violation query")` (hay `try`) thì đạt và còn bản ghi hợp lệ: `check_sql.py` 0 lỗi trên test đó; `test_status` với bản ghi `repaired: 7`, kết cục `passed` trả `Passed`. RTM ghi "Đạt" cho bất biến mà dữ liệu đang vi phạm. Chuỗi này thấy được không cần CSDL; lần chạy thật chưa làm (CSDL không lên) | RTM và `compare_draft.py`: test có bản ghi `repaired > 0` không bao giờ `Passed` (`Failed` hay `Chưa đủ bằng chứng`, ghi lý do); hay fixture tự `pytest.fail` ở teardown khi có vi phạm; `check_sql.py` cấm `pytest.raises`, `try` bọc `neg`. Ca đỏ thành FG mới |
| RD-02 | QA | Lớn | `starter/scripts/repro.py` `psql_command` :39–42, `run_once`; tooling mục 4, 5 (khuôn `repro.sql`) | `repro.sql` chạy bằng `psql` qua `docker exec` (người dùng mặc định của container là root); psql nhận lệnh `\!`, `\getenv`, `\connect`. Câu `\! psql -U postgres …` ra vai superuser qua socket trong container: `load_snapshot.py` dùng đúng đường đó không mật khẩu (`psql_command` :94), nên vai test và gác DB-14 bị vượt. `\! env`, `\getenv p PGPASSWORD` in mật khẩu của container và của vai test vào `repro-output.txt`, file đi vào evidence có commit. Đã kiểm bằng code, chưa chạy (CSDL không lên) | Chạy `psql` trên máy qua TCP hay bằng psycopg; nếu giữ `docker exec` thì `-u` người dùng không có quyền socket superuser và từ chối file có `\!`, `\getenv`, `\c`, `\connect`, `\o` tới lệnh, `\copy … program`; quét `repro-output.txt` theo giá trị thật của mật khẩu trước khi ghi. Ca đỏ ở `test_guards_db.py` |
| RD-03 | QA | Lớn | `starter/scripts/lib/gates.py` `DELEGATED` :32, `delegated` :51, `delegation_rows` :68, `gate_issues` :85 | Cổng ủy quyền mở khi không có dòng thật của bảng "Cổng ủy quyền" (ca đỏ không cần CSDL, `HITL #1`): bảng cùng tiêu đề trong chú thích HTML, trong khối code, dưới mục khác (vd "Ví dụ cách ghi"); ngày ủy quyền năm 2099; người được ủy quyền ở bảng khác agent của nhãn; nhãn có đuôi `(chưa, chờ chủ đồ án)` hay `— không duyệt` (regex chỉ khớp đầu chuỗi, `NOT_APPROVED` chỉ xét tên agent). Dạng có ngày vẫn từ chối các chữ đó | Chỉ đọc bảng dưới tiêu đề `## Cổng ủy quyền`, bỏ chú thích và khối code; ngày không sau hôm nay; cột "Người được ủy quyền" bằng agent của nhãn; `NOT_APPROVED` xét cả phần còn lại của nhãn. Mỗi ca thành ca đỏ của FG-62 |
| RD-04 | QA | Lớn | `starter/scripts/compare_draft.py` `signature` :43–47, `compare` :75–83 | Chữ ký "cùng chỗ hỏng" là dòng cuối của traceback, tức khung trong cùng. Lỗi bất biến luôn ném từ hàm phụ: bản ghi lần chính thức thật của đồ án D có 3 test cùng chữ ký `scripts/lib/sqlguard.py:118: InvariantViolated`; với `repair=` là một dòng của `conftest.py`. Lần nháp có vi phạm khác hay nhiều hơn trong cùng test (5 → 500 dòng, bất biến khác) vẫn khớp: ca đỏ không cần CSDL trả danh sách rỗng. Trường `repaired` của bản ghi `neg` không được so | So thêm số dòng vi phạm (`repaired`, số dòng trong thông điệp `InvariantViolated`) và mã bất biến; chữ ký lấy khung của file test (`tests/…:dòng`) thay khung trong cùng. Ca đỏ ở `test_compare_draft.py` |
| RD-05 | QA | Nhỏ | `compare_draft.py` `latest` :31–40, `compare` :64 | "Nháp cũ" chỉ so với giờ của lần chính thức, không so `code_hash` của lần nháp với code hiện tại. Ở máy (tooling ghi script-gen-sql chạy trước khi đẩy): lần nháp mới nhất hỏng JSON thì bị bỏ qua, lần nháp cũ hơn (sau lần chính thức) được dùng, mã thoát 0; lần nháp mới không ghi được bản ghi cũng vậy. CI không gặp vì `test-results/` không commit | Đòi `code_hash` của lần nháp bằng `record.code_hash(ROOT)`; file nháp mới nhất hỏng thì mã thoát 1, không lùi về file cũ |
| RD-06 | QA | Nhỏ | `starter/scripts/check_docs.py` `VERDICT` :44, luật 9 :195 | Regex nhận mọi chữ sau `(`, `,`: `Đạt (có điều kiện)`, `Đạt, có điều kiện` qua. Trên 4 dòng `Kết luận` có "Đạt có điều kiện" của đồ án D, luật bắt 3; dạng `Cần sửa (lượt 1; lượt 2 …: Đạt có điều kiện)` của review script-gen lọt; dòng "Kết luận lượt 2" không được xét | Nhãn chỉ nhận đúng ba chữ, tuỳ chọn dấu chấm (lý do ở dòng dưới theo agent qa-reviewer); xét cả dòng kết luận lượt 2; ca đỏ lấy từ hai dạng trên |
| RD-07 | QA | Nhỏ | `starter/scripts/lib/sqlguard.py` `negative_control_repaired` :134–161; `conftest.py` `neg` | Câu sửa không bị giới hạn: `delete from public.invoice_line; delete from public.invoice` làm truy vấn 0 dòng, đối chứng chỉ còn chứng minh trên bảng gần rỗng. Bản ghi luôn `before: 0` dù dữ liệu có vi phạm. Đọc code, chưa chạy (CSDL không lên) | Ghi số dòng câu sửa đã đổi, đòi không vượt số dòng vi phạm (hay giới hạn ghi ở tooling); `before` ghi số vi phạm thật, RTM đọc `repaired` |
| RD-08 | QA | Nhỏ | `gates.py` `APPROVAL` :31; `core/template-intake-core.md` :33 | Khuôn core cho `Chốt HITL #0` dạng gộp `gộp HITL #1, <ngày>, <người duyệt>`; `filled` từ chối. Có từ trước, nhưng D3 là "nhận khuôn của core" | Nhận dạng gộp, kiểm ngày và người duyệt như dạng có ngày; ca đỏ, ca xanh ở FG-62 |
| RD-09 | QA | Nhỏ | `starter/scripts/build_rtm.py` `defects` :107–131 | Bug có ô TC trống (bug tìm khi khám phá, bug của AC chưa có TC) không vào dòng nào của RTM, không cảnh báo; đầu RTM vẫn đếm | Cảnh báo bug không trỏ TC; hay đọc cột AC (có ở bảng của đồ án D) để gắn bug vào dòng AC |
| RD-10 | QA | Nhỏ | `starter/.github/workflows/checks.yml` :86, :102 | `qa-runs/` không có thư mục con (đã gỡ bộ mẫu, chưa có feature) thì vòng `for d in qa-runs/*/` nhận nguyên chuỗi mẫu, `run_tests.py '*' --draft` thoát 2, CI đỏ (đã chạy ở bản copy đã gỡ bộ mẫu) | `shopt -s nullglob` hay bỏ qua khi `$d` không phải thư mục; tooling mục 6 ghi trường hợp này |
| RD-11 | PM | Nhỏ | `CHANGELOG.md` :470 (mục "Cụm 8c: bài học đồ án D") | Ghi "13 nhận, 4 nhận một phần"; bảng quyết định D1 → D17 có 14 nhận, 3 nhận một phần (D2, D16, D17). Ý **Chạy thử** cần ghi kết quả CSDL của vòng sửa (RD-12) | Sửa số; vòng sửa ghi kết quả chạy thật |
| RD-12 | PM | Lớn | Toàn đợt: `conftest.py` `neg(repair=)`, `sqlguard.negative_control_repaired`, `repro.py`, FG-63, FG-66, bước CI mới | Phần mới cần CSDL chưa chạy lần nào: tác giả không có Docker, lượt soát chờ 20 phút không có. Luật của kit đòi chạy thật trước khi soát; hai phần chạy SQL thật (đối chứng trên dữ liệu sửa tạm, psql trong container) chỉ có test với tiến trình giả | Vòng sửa chạy trước khi commit: nạp bản chụp, `QA_REQUIRE_DB=1 pytest tests/unit` (FG-63, FG-66), `run_tests.py example --draft` rồi `compare_draft.py example`, ca đỏ của RD-01, RD-02, RD-07 trên CSDL; dọn `compose down -v --remove-orphans` |

## Đối chiếu bài học D1 → D17

| Bài học | Đã làm | Ghi chú của lượt soát |
|---|---|---|
| D1 | Có, còn hở | `compare_draft.py`, bước CI (mã 2 luôn đỏ), tooling, pipeline mục 12, LDB-03; chữ ký lỗi gộp (RD-04), nháp cũ ở máy (RD-05); chưa chạy trên CSDL (RD-12) |
| D2 | Một phần, có hoãn | Pipeline mục 5.2, `executor-sql` phase 0, LDB-07; BL-70 |
| D3 | Có, còn hở | `gates.py` nhận dạng ủy quyền; bảng đọc ở mọi chỗ (RD-03); dạng gộp HITL #0 (RD-08) |
| D4 | Có, đã chạy | Bản copy đã gỡ bộ mẫu: 205 pass, máy kiểm 0 lỗi; CI khi `qa-runs/` rỗng (RD-10) |
| D5 | Có, còn hở | `neg(repair=)`, FG-63 (chưa chạy); bắt ngoại lệ thì xanh (RD-01); câu sửa không giới hạn (RD-07) |
| D6 | Có | DB-03, khung sổ truy vấn, LDB-05; BL-71 |
| D7 | Có | "tải lại" in và ghi ở hồ sơ nạp, FG-64; pipeline bước 0 sửa câu |
| D8 | Có | `VP_HEADER`, `VP_AXES`, luật 3, 4; `viewpoint.csv` mẫu qua `check_docs.py` |
| D9 | Có | README topic "Cách dùng" |
| D10 | Có | Tooling mục 3 |
| D11 | Có | Khung sổ truy vấn, LDB-06 |
| D12 | Có | Cột Bug hai bảng, đầu RTM; khớp bảng `Mã … TC` của đồ án D và bảng `Bug …` của bug-reporter; bug không có TC mất (RD-09) |
| D13 | Có, còn hở | `repro.py`, khuôn đầu `repro.sql`; mật khẩu không ở dòng lệnh, bản sao xoá cả khi lỗi (`with (force)`); lệnh của psql vượt vai test (RD-02); FG-66 chưa chạy |
| D14 | Có | Pipeline mục 12 |
| D15 | Có | Luật 10 (cảnh báo), lệnh điều phối luật 3 |
| D16 | Một phần, có hoãn | `qa-reviewer` mục 7; luật 9 bắt 3/4 ca của đồ án (RD-06); BL-72 |
| D17 | Một phần, có hoãn | `bug-reporter` mục 3; BL-73 |

## Ý kiến của project-manager

- **Phạm vi đợt**: chia đúng: bài học riêng topic vào `database-sql`, hai agent chung chỉ thêm một câu, máy kiểm chung hoãn (BL-72, BL-73) với điều kiện lặp ở đồ án thứ hai. Không đổi khuôn core (D3 nhận bằng code của topic) là lựa chọn gọn, có ghi ở mục 2.14.
- **Bằng chứng chạy**: đợt này thêm hai đường chạy SQL thật chưa ai chạy (RD-12). Không commit trước khi vòng sửa chạy được trên CSDL; Docker vẫn không có thì để thay đổi chưa commit và báo chủ kit, không ghi "đã kiểm".
- **Ghi chép**: `CHANGELOG.md` đủ số liệu file, BACKLOG; số nhận lệch bảng (RD-11). Họ mã `RD-nn` chỉ trích ở `reviews/`.

## Ý kiến của qa-reviewer

- **Code mẫu**: phần mới nhỏ, có test đơn vị cho từng hàm, tài liệu khớp code ở hành vi chính. Test đơn vị dựng dữ liệu theo đường đúng, nên không bắt đường vòng: bắt ngoại lệ (RD-01), bảng ở chỗ khác (RD-03), lỗi ném từ hàm phụ (RD-04).
- **Oracle**: `compare_draft.py` đúng ý D1 (bug đã duyệt đỏ mà CI xanh), nhưng "tái hiện" cần so cả mức độ vi phạm, không chỉ chỗ ném; với lỗi dữ liệu, số dòng vi phạm là bằng chứng của bug.
- **Bảo mật**: `repro.py` giữ mật khẩu ngoài dòng lệnh đúng như ghi, nhưng nội dung `repro.sql` là chỗ chạy lệnh (RD-02); khuôn `repro.sql` ở tooling mục 5 nên ghi lệnh nào bị từ chối.

## Thứ tự sửa đề xuất

1. RD-12: dựng CSDL, chạy phần cần CSDL hiện có trước khi sửa, để có mốc.
2. RD-01 → RD-04: mỗi ca đỏ của biên bản thành test đơn vị (FG mới hay ca thêm của FG-61 → FG-66), sửa code, chạy lại trên CSDL.
3. RD-05 → RD-10 cùng vòng hay vào `BACKLOG.md` kèm lý do.
4. RD-11; thêm dòng của biên bản này vào bảng "File" của `reviews/README.md`, "File trong kit" ở `CHANGELOG.md` (K16, K8).

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-23 (quyết định chủ kit 23); ghi ở `CHANGELOG.md` mục "Vòng sửa sau soát bài học D". Mỗi gác mới có test đỏ trước khi sửa code (64 test hỏng, 216 pass); ca đỏ của lượt soát chạy lại sau khi sửa.

- **Chạy thử**: code mẫu 281 test đơn vị pass, 1 bỏ qua khi chưa có CSDL (trước vòng sửa: 205); bản copy mới `kickoff-copy.mjs --topic=database-sql` (96 file) ở thư mục nháp ngoài repo; venv Python 3.12.10, `pip install --require-hashes`.
- **Chạy thật** (Docker context `default`, chỉ `127.0.0.1:55432`, mật khẩu ngẫu nhiên chỉ trong biến môi trường): nạp Pagila, Chinook khớp bản ghim; `QA_REQUIRE_DB=1 pytest tests/unit` 301 pass (gồm FG-63, FG-66, FG-67, FG-68); nháp `example` `passed` 7/7; `compare_draft.py example` khớp (chưa có lần chính thức).
- **Ca đỏ của lượt soát, trên CSDL**: test bắt `InvariantViolated` → `check_sql.py` SQL-3, `run_tests.py` mã 2; cùng test có chú thích cho phép → `failed`, `exc` `InvariantViolated`, bản ghi `before 1, repaired 1, repair_rows 1`; câu sửa xoá cả bảng → `GuardError`; `repro.sql` có lệnh psql của lượt soát → mã 2, không có `repro-output.txt`.
- **`repro.py` thật**: `repro.sql` mẫu chạy 2 lần, psql thoát `[0, 0]`, SQLSTATE `22012` có, bản sao đã xoá; người dùng của `docker exec` là `nobody`; `repro-output.txt` không chứa mật khẩu (tìm theo giá trị thật).
- **`compare_draft.py` trên bản ghi thật**: lần nháp lặp lại lần dựng làm chính thức thì khớp (7 pass, 2 hỏng); sửa câu phá để số dòng vi phạm đổi thì khác, mã 1.
- **Dọn**: `docker --context default compose down -v --remove-orphans`; không còn container, mạng, volume của lần thử; ảnh giữ lại; file mật khẩu tạm đã xoá.
- **Máy kiểm**: `node tools/check-kit.mjs` 0 Lỗi, 0 Cảnh báo; `--project=<bản copy mới>` 0 Lỗi, 0 Cảnh báo; K8 "File trong kit" 239 và K16 bảng file của `reviews/README.md` đã ghi.

| ID | Xử lý | Trạng thái |
|---|---|---|
| RD-01 | Plugin `lib/pytest_record.py` đánh đỏ pha call của test có bản ghi `neg` với `repaired` khác 0, cả khi test bắt lỗi hay bỏ qua sau đó; `build_rtm.py` ghi `Failed` cho bản ghi đó; `check_sql.py` SQL-3 từ chối `neg` trong `try`, `pytest.raises`, `suppress`. FG-67 (RTM, plugin không CSDL, CSDL thật), 4 ca SQL-3 | ✅ |
| RD-02 | `repro.py`: danh sách lệnh psql cho phép (`\set`, `\echo`, `\pset` …), một lệnh một dòng, không dấu `` ` ``; `docker exec -u 65534`, `POSTGRES_PASSWORD` rỗng, môi trường của docker lọc theo `KEEP_ENV`; mật khẩu thay bằng `***` ở `repro-output.txt`. Khuôn `repro.sql` không đổi; tooling mục 4. FG-68 (23 ca không CSDL, 2 ca CSDL) | ✅ |
| RD-03 | `gates.py`: chỉ đọc bảng đầu tiên dưới `## Cổng ủy quyền`, bỏ chú thích HTML và khối code; ngày có thật, không sau hôm nay; cột "Người được ủy quyền" bằng agent của nhãn; chữ phủ định ở bất kỳ chỗ nào của nhãn thì từ chối. FG-62 (7 ca bảng, 4 ca nhãn, 1 ca xanh); dạng có ngày cũng từ chối ngày tương lai | ✅ |
| RD-04 | Bản ghi lần chạy thêm `where` (khung của file test), `exc`, `crash`; `compare_draft.py` so `where`, `exc`, số dòng "returns N row(s)" và số đếm của bản ghi `neg` (`before`, `repaired`, `repair_rows`); bản ghi thiếu `where` là khác. FG-61 (6 ca), test plugin | ✅ |
| RD-05 | Lần nháp là file mới nhất; không đọc được thì mã 1, không lùi về file cũ; `code_hash` của lần nháp phải bằng code hiện tại, khác thì mã 1. Ca đỏ `cd_break.py` của lượt soát: mã 1 cả hai ca | ✅ |
| RD-06 | Luật 9: nhãn `Kết luận` và `Kết luận lượt n` chỉ nhận đúng ba chữ, tuỳ chọn dấu chấm; lý do ở dòng dưới. Ca đỏ: `Đạt (có điều kiện)`, `Đạt, có điều kiện`, `Cần sửa (lượt 1; lượt 2 …: Đạt có điều kiện)`, nhãn lượt 2 | ✅ |
| RD-07 | Câu sửa là một lệnh `UPDATE`, `DELETE`, `INSERT`, không có `;` ở giữa; số dòng đổi không vượt số dòng vi phạm; bản ghi `before` bằng số vi phạm, thêm `repair_rows`. FG-63 (6 ca không CSDL, 1 ca CSDL); khung sổ truy vấn, tooling mục 4 | ✅ |
| RD-08 | `Chốt HITL #0` nhận dạng gộp `gộp HITL #1, <ngày>, <người duyệt>` của khuôn core; ngày, người duyệt kiểm như dạng có ngày; dạng gộp ở cổng khác thì từ chối. FG-62 (6 ca) | ✅ |
| RD-09 | `build_rtm.py`: bug không trỏ TC gắn vào dòng AC khi bảng có cột `AC`, luôn là cảnh báo. FG-65 (2 ca) | ✅ |
| RD-10 | CI: `shopt -s nullglob`, `qa-runs/` không có feature thì bước nháp in một dòng, thoát 0; tooling mục 3. Kiểm bằng vòng lặp của workflow trên thư mục rỗng và có một feature | ✅ |
| RD-11 | `CHANGELOG.md`: 14 nhận, 3 nhận một phần; ý **Chạy thử** của vòng sửa ghi kết quả CSDL thật | ✅ |
| RD-12 | Chạy thật như các ý ở trên trước khi commit | ✅ |
