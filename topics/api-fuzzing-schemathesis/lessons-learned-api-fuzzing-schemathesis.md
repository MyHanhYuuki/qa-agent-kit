# Bài học riêng fuzz API (lessons-learned-api-fuzzing-schemathesis)

Các sự cố đã xảy ra mà bài học chỉ đúng với fuzz API bằng Schemathesis và kiểm thử dựa trên thuộc tính bằng Hypothesis, mỗi sự cố một mã `LFZ-nn`.

- **Số mục**: 20 (`LFZ-01` → `LFZ-20`), theo ngày xảy ra
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Topic nền**: không có
- **Dùng khi**: qa-reviewer, test-design, script-gen-schemathesis, executor-schemathesis đọc trước khi làm

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước"; mã `LFZ-nn` theo ngày xảy ra, cấp lúc đưa bài học về kit (luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9).
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn`, `FZ-nn` ở [rules-api-fuzzing-schemathesis.md](rules-api-fuzzing-schemathesis.md)); "chưa" là bài học chưa thành quy tắc.
- Sự cố thật đã có mã ở core hay ở topic khác không cấp mã mới; mục 2 trỏ mã cũ.
- LFZ-01 → LFZ-12 là sự cố gặp thật trong lần thăm dò của topic (2026-12-24, hai bản Toolshop, Schemathesis 4.36.5, Hypothesis 6.178.0), trước đồ án thật; hiệu lực của quy tắc sinh ra từ đó là Khuyến nghị tới khi đồ án dùng. LFZ-13 → LFZ-20 từ đồ án đầu tiên dựng từ topic này (nguồn F, [sources-core.md](sources-core.md) mục 2.18), hiệu lực Khuyến nghị.
- Bẫy chưa xảy ra không thành bài học, nằm ở quy tắc và ở [pipeline-api-fuzzing-schemathesis.md](pipeline-api-fuzzing-schemathesis.md) mục 6.4.

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|
| LFZ-01 | 2026-12-24 | Dựng nginx đứng trước API php-fpm của hệ thống mẫu | Dùng ảnh web của hệ thống mẫu như compose gốc | Ảnh chỉ có arm64: trên máy amd64 chạy bằng giả lập (`uname -m` = `aarch64`), trên runner CI cần QEMU | Đọc kiến trúc ảnh; thay bằng nginx chính thức với cấu hình fastcgi tự viết, so 42 = 42 chữ ký | Ảnh nào của bộ chỉ có một kiến trúc (FZ-02) |
| LFZ-02 | 2026-12-24 | Seed lại CSDL trước lần chạy | Chỉ chạy `migrate:fresh --seed` | `GET /brands` vẫn trả id cũ, `GET /brands/<id cũ>` vẫn 200 trong khi bảng đã có id mới: API cache phản hồi phía máy chủ | Đọc thẳng CSDL; thêm `cache:clear` vào lệnh seed | Lệnh seed có xoá cache không (FZ-04) |
| LFZ-03 | 2026-12-24 | Đọc cassette VCR, HAR của lần chạy | Tin Schemathesis đã lọc header `Authorization` | Trang lỗi debug 500 / 415 in lại header request, gồm JWT quản trị: 9 tương tác (with-bugs), 58 (sprint5) | Quét mẫu JWT trên báo cáo; viết `redact.py`; sau che còn 0 | Báo cáo sẽ commit đã che token chưa (FZ-05) |
| LFZ-04 | 2026-12-24 | Chọn phạm vi bằng hai bộ lọc khác loại | `--include-path-regex ^/brands` cùng `--include-method GET` | Chọn 35/57 operation (hợp 6 và 32), không phải giao | Đếm operation đã chọn; đổi sang một biểu thức | Phạm vi chọn bằng một tham số lọc không; máy so tập không (FZ-06) |
| LFZ-05 | 2026-12-24 | Thử `--baseline` làm cổng của lỗi đã biết | Ghi baseline rồi chạy lại cùng seed | 35 lỗi đã biết, 14 mới, 11 không thấy lại; số ca 1 227 ≠ 1 241: lỗi đã biết không dừng operation nên Hypothesis đi đường khác | So hai lần đầy đủ cùng seed; bỏ baseline khỏi lần chính thức | Lệnh có `--baseline` không (FZ-08) |
| LFZ-06 | 2026-12-24 | Tái hiện một ca lỗi | Dùng `st replay <id>` theo gợi ý của Schemathesis | `st replay` đọc crash file lưu trong container, mất khi chạy `--rm` | Viết `repro.py` đọc cassette, đổi host về `127.0.0.1`, token qua biến; ca 500 tái hiện đúng | Bug có `curl` chạy được từ máy không (FZ-17) |
| LFZ-07 | 2026-12-24 | Chạy sprint5 quá 5 phút | Để hook dùng khoảng làm mới mặc định | Token sprint5 hết hạn sau 300 giây, bằng mặc định làm mới của Schemathesis; ca sau mốc hết hạn có thể nhận 401 | Đặt `refresh_interval=240`; lần 330 giây có 2 lần lấy token, không có đợt 401 | Khoảng làm mới nhỏ hơn `expires_in` của bản ngắn nhất không (FZ-05) |
| LFZ-08 | 2026-12-24 | Chạy script Python in tiếng Việt trên Windows | Dùng `print` mặc định | stdout cp1252 ném `UnicodeEncodeError` với chữ có dấu và ký tự `→` | Đặt `sys.stdout.reconfigure(encoding="utf-8")` đầu mỗi script | Script có đặt stdout UTF-8 không (FZ-11) |
| LFZ-09 | 2026-12-24 | Viết proxy đột biến cho NC-2 | Biểu thức `^/brands/[^/]+$` cho path cần phá | Proxy phá cả `/brands/search`, thêm chữ ký `ST101 GET /brands/search`; NC vẫn "đỏ" | So hiệu tập chữ ký với tập mong đợi; loại path chữ cố định cùng cấp | NC đạt bằng hiệu tập đúng bằng tập mong đợi không (FZ-13) |
| LFZ-10 | 2026-12-24 | Chạy NC-1 với một check | Thêm `--checks response_schema_conformance` vào script đã có `--checks all` cứng | Hai tham số cùng có mặt, lần chạy chạy mọi check; cấu hình thật khác cấu hình tưởng | Đọc `command` trong báo cáo; script dựng lệnh từ cấu hình, cấm tham số tự do | `command` của báo cáo khớp lệnh mong đợi không (FZ-07) |
| LFZ-11 | 2026-12-24 | Đối chiếu phạm vi kế hoạch với bản with-bugs | Kế hoạch đặt giỏ hàng và PR-5 trên with-bugs; số operation của kế hoạch là của sprint5 | Bản with-bugs không có `/carts` (đặc tả và route); PR-5 tự skip, trông như xanh; with-bugs là OpenAPI 3.0.0, 57 operation | Đếm operation, gọi `POST /carts` (404); tách phạm vi hai bản, chủ kit duyệt | Mọi operation của kế hoạch có ở bản được test không; skip có tính là không kết luận không (FZ-12) |
| LFZ-12 | 2026-12-24 | So tất định hai lần chạy cùng seed | Chạy hai lần liền, không seed lại giữa hai lần | Chữ ký khác nhau (vd `ST401 DELETE /brands/{brandId}` có ở lần đầu, mất ở lần sau): trạng thái CSDL là đầu vào | Seed lại và xoá cache trước mỗi lần; 42 = 42, 65 = 65 chữ ký | Lần chạy dùng để so có seed lại ngay trước không (FZ-04) |
| LFZ-13 | 2026-12-25 | Viết câu hỏi oracle cho thuộc tính tìm kiếm PR-6 | Một câu "mọi kết quả chứa từ khoá", câu trả lời đề xuất theo hành vi của sprint5 | Tìm kiếm thật là full-text (khớp đầu từ, bỏ từ nối, ranh giới từ ở `-`, `(`, gồm sản phẩm cho thuê); câu trả lời trùng hành vi thành oracle lấy từ hành vi; oracle "đầu từ hai chiều" đỏ cả trên sprint5 | Review bước 1 bắt được; tách hai chiều "chỉ trả đúng", "không bỏ sót", thêm câu về sản phẩm cho thuê, ghi điểm trùng để chủ đồ án xác nhận | Câu tìm kiếm có tách hai chiều, đơn vị khớp, từ nối, phạm vi dữ liệu không; câu trả lời có lý do nghiệp vụ không (FZ-14) |
| LFZ-14 | 2026-12-25 | Gỡ bộ mẫu `example` theo tooling mục 6 | Gỡ đủ bốn phần, chưa thêm feature thật | Test đơn vị nạp file thuộc tính của bộ mẫu nên `pytest` đỏ (`1 failed, 113 passed`); CF-1 từ chối `"features": {}`; job `checks` đỏ dù workflow có nhánh "chưa có feature" | Đồ án gỡ bộ mẫu trong cùng commit thêm feature thật; kit: test đơn vị bỏ qua file đã gỡ, CF-1 nhận `{}` | Sau khi gỡ bộ mẫu, `pytest`, `check_fuzz.py`, `check_docs.py` còn xanh không (tooling mục 6) |
| LFZ-15 | 2026-12-25 | Đọc RTM sau lần chính thức | Tin kết luận AC của `build_rtm.py` | AC-5 "Đạt" trong khi bug Critical vi phạm đúng AC-5 còn mở: TC Passed vì mọi chữ ký đã triage; 8 bug hiện ở cả hai AC của TC dù cột AC của `defects.md` ghi riêng | RTM không sửa tay; báo cáo nêu kết luận đã điều chỉnh; kit: AC có bug mở không "Đạt", bug gắn vào AC của nó | AC "Đạt" có bug mở nào gắn vào không (C-05, C-16) |
| LFZ-16 | 2026-12-25 | Tái hiện một bug bằng `repro.py <BUG-nn>` | Lấy ca đầu tiên của chữ ký | Chữ ký `ST108 POST /brands` có ca 409 (`spec-drift`) và ca 201 (bug); script chọn ca 409, báo "tái hiện 1/2" cho bug tái hiện tay được 2/2 | Tái hiện tay, ghi lý do ở `defects.md`; kit: id ca của cột "Id ca" đứng trước, `--case`, in các ca khác | Ca `repro.py` gửi có đúng loại lỗi của bug không (FZ-17) |
| LFZ-17 | 2026-12-25 | Ghi ví dụ thu nhỏ của NC-3 vào hồ sơ lần chính thức | Lấy mọi dòng sau dấu "Falsifying example" | Hypothesis in thêm khối `Explanation:` có đường dẫn tuyệt đối của file test (tên người dùng máy) vào file sẽ công bố; luật riêng tư của `check_docs.py` không khớp `\\` của JSON | Cắt từ dòng `Explanation:`, chạy lần chính thức mới, hồ sơ cũ không commit; kit: `nc.falsifying()`, luật 7 nhận `\\` | Hồ sơ JSON sắp commit có đường dẫn máy không, kể cả dạng escape (C-39) |
| LFZ-18 | 2026-12-25 | Ghi cột "Bản" của bug | Chép từ hạng mục của `diff_versions.py` | Operation "không so được" (id ULID), `Stateful tests`, `TRACE` không có dòng hay không so được; ba bug ghi "with-bugs" trong khi cùng `curl` cũng 500 trên sprint5 | Review bắt được; gọi lại `curl` của bug trên bản kia trước khi ghi; kit: `diff_versions.py` liệt kê `Stateful tests`, `TRACE` | Cột "Bản" của bug có từ lần gửi tới bản kia không (FZ-15) |
| LFZ-19 | 2026-12-25 | Công bố cassette của lần chính thức | Tin bước che token là đủ cho file công bố | Trang lỗi debug 500 dạng HTML (khoảng 0,9 MB) nhúng mã PHP của hệ thống được test, trái giấy phép "All rights reserved"; Gitleaks và `check_docs.py` không bắt | Review cuối bắt được; gỡ thân HTML bằng công cụ ngoài `CODE_PATHS`; kit: `run_tests.py` gỡ khi công bố, CF-12 | Cassette công bố có thân HTML dài không (FZ-03) |
| LFZ-20 | 2026-12-25 | Lần chạy CI đầu tiên trên runner Linux | Dùng workflow của code mẫu như đã chạy trên Windows | Mọi `st run` và hai lần đối chứng NC thoát 2 không có báo cáo: ảnh Schemathesis chạy bằng người dùng không phải root, thư mục báo cáo do runner tạo quyền 755; `run-error` chỉ trỏ `stderr.txt` mà CI không tải lên | Đọc log CI và cấu hình ảnh; ba lượt sửa workflow còn đỏ, lượt thứ tư xanh (chạy bằng root, `umask 0000` trong `sudo`, in stderr); kit: chép cách đã xanh, `--user` cho máy không `sudo`, thông điệp mang đầu stderr | Container ghi được thư mục báo cáo trên runner không; lỗi của `st` có hiện ở log không (FZ-02) |

## 2. Bài học đã có mã, áp cho topic này

| Mã | Nội dung | Áp ở topic này |
|---|---|---|
| LPW-08 | Oracle luôn đúng hay luôn sai mà không ai thấy | Mỗi phần xanh có NC đã đỏ đúng chỗ (FZ-13) |
| LC-15 | Lần chạy thử đè kết quả thật | `--draft` ghi hồ sơ nháp riêng, chỉ executor-schemathesis chạy `--official` (FZ-16) |
| LC-19 | Severity bị hạ vì là hệ thống demo | Severity theo C-16, không hạ vì hệ thống mẫu (FZ-17) |
| LDB-02 | Lần dựng trông như xong dù thiếu một phần | `stack.py up` kiểm healthy, digest từng container và SHA-256 của `GET /docs`, không chỉ mã thoát của compose |
| LCDC-16 | Máy chủ file thô trả 503 làm job CI đỏ | `fetch_sources.py` thử lại 5xx, 429, lỗi mạng; sai SHA-256 không thử lại (FZ-03) |
| LCDC-17 | Quan sát ngoài phạm vi bị ghi như cải tiến | Route ngoài đặc tả đáng ngờ ghi ở "Ứng viên bug ngoài phạm vi" của `fuzz-plan.md` |

## 3. Chi tiết

### LFZ-01. Ảnh web của hệ thống mẫu chỉ có arm64

- **Chuyện xảy ra**: compose gốc của hệ thống mẫu dùng ảnh web riêng làm nginx trước API php-fpm. Trên máy amd64, container chạy được nhưng bằng giả lập (`uname -m` trả `aarch64`, 82–89 MiB).
- **Phát hiện**: đọc danh sách kiến trúc của ảnh trên Docker Hub; ảnh chỉ có một tag và một kiến trúc.
- **Xử lý**: thay bằng ảnh nginx chính thức đa kiến trúc (16,6 MiB) với cấu hình fastcgi chuẩn tự viết; chữ ký fuzz giống hệt (42 = 42).
- **Bài học**: ảnh của hệ thống mẫu có thể chỉ dựng cho một kiến trúc; chạy giả lập thì chậm và CI cần thêm QEMU. Kiểm kiến trúc lúc ghim digest.
- **Quy tắc liên quan**: FZ-02
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-02. Cache phản hồi `GET` trả id cũ sau khi seed lại

- **Chuyện xảy ra**: sau `migrate:fresh --seed`, `GET /brands` vẫn trả danh sách id cũ và `GET /brands/<id cũ>` vẫn 200, trong khi bảng `brands` đã có id mới. Phản hồi có `Cache-Control: max-age=120, public` và cache phía máy chủ.
- **Phát hiện**: đọc thẳng bảng trong MariaDB và so với phản hồi API.
- **Xử lý**: lệnh seed thêm `php artisan cache:clear`.
- **Bài học**: "CSDL vừa seed" chưa đủ khi ứng dụng có cache; lệnh seed của bộ phải đưa cả ứng dụng về trạng thái biết trước.
- **Quy tắc liên quan**: FZ-04
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-03. Trang lỗi debug làm lộ JWT trong báo cáo

- **Chuyện xảy ra**: cassette VCR và HAR của lần chạy chứa JWT của tài khoản quản trị, dù header `Authorization` của request đã được Schemathesis ghi là `[Filtered]`.
- **Phát hiện**: quét mẫu JWT trên báo cáo: trang lỗi HTML của Laravel ở phản hồi 500 / 415 in lại header request (with-bugs 9 tương tác của `GET /products/{id}/related`; sprint5 58 tương tác).
- **Xử lý**: `redact.py` che JWT trong mọi file báo cáo (sau che còn 0 chỗ); không commit HAR, ndjson; cassette chính thức chỉ bản đã che.
- **Bài học**: bộ lọc của công cụ chỉ che chỗ nó biết; thân phản hồi có thể in lại bí mật. Đây vừa là phát hiện (lộ thông tin khi lỗi) vừa là rủi ro rò bí mật khi commit báo cáo.
- **Quy tắc liên quan**: FZ-05
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-04. Các bộ lọc `--include-*` khác loại gộp bằng HOẶC

- **Chuyện xảy ra**: lọc `--include-path-regex ^/brands` chọn 6/57 operation, `--include-method GET` chọn 32/57; dùng cả hai chọn 35/57.
- **Phát hiện**: đếm operation đã chọn trong báo cáo.
- **Xử lý**: phạm vi viết bằng một biểu thức (`^/(products|brands|categories)`, đúng 20/57); máy kiểm so tập chọn với danh sách phạm vi.
- **Bài học**: không suy luận cách kết hợp bộ lọc từ tên tham số; đo tập chọn thật.
- **Quy tắc liên quan**: FZ-06
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-05. `--baseline` đổi đường khám phá

- **Chuyện xảy ra**: lần `--baseline-update` ghi 46 mục (đúng 42 chữ ký như lần thường). Chạy lại cùng seed với baseline: báo 35 lỗi đã biết, 14 mới, 11 không thấy lại, thoát 1, số ca 1 227 thay vì 1 241.
- **Phát hiện**: so số ca và chữ ký với lần không baseline.
- **Xử lý**: không dùng baseline cho lần chính thức hay so nháp; so bằng chữ ký của báo cáo đầy đủ.
- **Bài học**: baseline làm lỗi đã biết không dừng operation, nên Hypothesis khám phá tiếp và lần chạy không còn tất định so với lần không baseline.
- **Quy tắc liên quan**: FZ-08
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-06. `st replay` không dùng được khi container chạy `--rm`

- **Chuyện xảy ra**: stdout của Schemathesis gợi ý `st replay <id>` để tái hiện; lệnh cần crash file lưu trong container, đã mất vì container chạy `--rm`. Lệnh `curl` công cụ in ra có host `http://web` của mạng compose và header đã lọc.
- **Phát hiện**: chạy thử `st replay` từ container mới.
- **Xử lý**: `repro.py` đọc cassette theo id ca, đổi host về `127.0.0.1`, thay header bằng biến `$TS_TOKEN`, in `curl`; ca 500 và ca `POST` có thân đều tái hiện đúng.
- **Bài học**: cách tái hiện phải đọc từ báo cáo đã lưu, không từ trạng thái của container đã gỡ.
- **Quy tắc liên quan**: FZ-17
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-07. Token 300 giây bằng đúng khoảng làm mới mặc định

- **Chuyện xảy ra**: bản sprint5 cấp token `expires_in` 300 giây (with-bugs 15 600 000 giây). Khoảng làm mới mặc định của hook Schemathesis cũng là 300 giây, nên token có thể hết hạn trước lần làm mới.
- **Phát hiện**: đọc `expires_in` của hai bản và tài liệu xác thực của Schemathesis.
- **Xử lý**: `refresh_interval=240`; lần chạy 330 giây có 2 dòng `[auth] token ok`, tỉ lệ 401 sau giây 300 không tăng (401 còn lại là ca cố ý thiếu xác thực).
- **Bài học**: khoảng làm mới đặt theo bản có token ngắn nhất, nhỏ hơn hẳn `expires_in`; hook in một dòng mỗi lần lấy token để máy đếm.
- **Quy tắc liên quan**: FZ-05
- **Nguồn**: K lần thăm dò của topic 2026-12-24; O tài liệu Schemathesis "API Authentication"

### LFZ-08. stdout cp1252 của Python trên Windows

- **Chuyện xảy ra**: script tóm tắt in chữ có dấu và ký tự `→`, Python ném `UnicodeEncodeError`.
- **Phát hiện**: lỗi khi chạy script trên Git Bash, Windows.
- **Xử lý**: đầu mỗi script đặt `sys.stdout.reconfigure(encoding="utf-8")` (hay chạy với `PYTHONUTF8=1`).
- **Bài học**: code mẫu Python của kit chạy trên Windows và Linux; mã hoá stdout đặt tường minh.
- **Quy tắc liên quan**: FZ-11
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-09. Proxy đột biến bắt rộng làm NC-2 đỏ sai chỗ

- **Chuyện xảy ra**: bản đầu của proxy NC-2 trả 500 cho `GET` khớp `^/brands/[^/]+$`, bắt cả `/brands/search`; lần phá thêm hai chữ ký thay vì một.
- **Phát hiện**: so tập chữ ký của lần phá với lần đối chứng.
- **Xử lý**: biểu thức loại path chữ cố định cùng cấp; luật đạt của NC là hiệu tập (phá − đối chứng) bằng đúng tập mong đợi.
- **Bài học**: "NC đỏ" chưa chứng minh gác đúng; phải đỏ đúng chỗ và chỉ ở chỗ đó, so với lần đối chứng vì bản có lỗi thật nền.
- **Quy tắc liên quan**: FZ-13
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-10. Tham số `--checks` trùng làm lần chạy chạy mọi check

- **Chuyện xảy ra**: script chạy NC-1 đã có `--checks all` cứng; thêm `--checks response_schema_conformance` cho NC-1 thì lần chạy vẫn chạy mọi check.
- **Phát hiện**: đọc trường `command` trong báo cáo JSON.
- **Xử lý**: script dựng lệnh từ cấu hình của từng phần, không nối tham số; máy kiểm so `command` với lệnh mong đợi.
- **Bài học**: cấu hình thật của công cụ là cấu hình nó ghi lại, không phải cấu hình người viết tưởng.
- **Quy tắc liên quan**: FZ-07
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-11. Phạm vi của kế hoạch không có ở bản được chọn

- **Chuyện xảy ra**: kế hoạch đặt giỏ hàng (`/carts/*`) và PR-5 trên bản with-bugs và ghi "OpenAPI 3.2.0, 57 path, 81 operation". Bản with-bugs không có giỏ hàng; con số là của sprint5 (with-bugs: OpenAPI 3.0.0, 41 path, 57 operation).
- **Phát hiện**: đếm operation của hai đặc tả; `POST /carts` trên with-bugs trả 404, danh sách route không có `cart`. PR-5 viết cho with-bugs tự skip.
- **Xử lý**: tách phạm vi hai bản (triage danh mục trên with-bugs, giỏ hàng trên sprint5), chủ kit duyệt (quyết định chủ kit 47); skip của PR-5 tính là không kết luận.
- **Bài học**: phạm vi viết từ tài liệu phải đối chiếu với đặc tả và route của đúng bản được test trước khi duyệt; test tự skip không phải test xanh.
- **Quy tắc liên quan**: FZ-12
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-12. Hai lần chạy cùng seed khác nhau khi không seed lại

- **Chuyện xảy ra**: hai lần chạy liền nhau trên with-bugs, cùng seed, cùng `-n`, không seed lại giữa hai lần, cho tập chữ ký khác nhau (vd `ST401 DELETE /brands/{brandId}` có ở lần đầu, mất ở lần sau).
- **Phát hiện**: so tập chữ ký hai lần.
- **Xử lý**: seed lại và xoá cache trước mỗi lần; khi đó with-bugs 42 = 42, sprint5 65 = 65 chữ ký, số lỗi theo từng mã giống hệt.
- **Bài học**: fuzz bằng tài khoản ghi dữ liệu làm trạng thái CSDL thành đầu vào của lần sau; tất định cần CSDL biết trước, không chỉ seed của công cụ.
- **Quy tắc liên quan**: FZ-04
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LFZ-13. Câu hỏi tìm kiếm quá hẹp dẫn tới oracle lấy từ hành vi

- **Chuyện xảy ra**: câu hỏi gợi ý của pipeline cho PR-6 chỉ hỏi so hoa thường và trường so; câu trả lời đề xuất đầu tiên của đồ án trùng hành vi của sprint5. Khám phá chỉ đọc cho thấy tìm kiếm là full-text: khớp đầu từ (`ham` ra Sledgehammer, `hammer` thì không), bỏ từ nối, ranh giới từ ở `-`, `(`; bản with-bugs khớp cả mô tả; cả hai bản trả sản phẩm cho thuê.
- **Phát hiện**: review bước 1 (nguy cơ oracle từ hành vi; thiếu câu về sản phẩm cho thuê); lần chạy thử với oracle "đầu từ hai chiều" đỏ cả trên sprint5.
- **Xử lý**: tách hai chiều "chỉ trả đúng" (từ khoá là chuỗi con của tên) và "không bỏ sót" (mọi tên có từ bắt đầu bằng từ khoá đủ dài, không là từ nối); thêm câu về sản phẩm cho thuê; ghi điểm trùng hành vi để chủ đồ án xác nhận. Kit: bộ câu tìm kiếm ở pipeline bước 1, oracle hai chiều ở bảng PR.
- **Bài học**: chạy thử thuộc tính trên bản đối chiếu trước khi chốt câu trả lời giúp thấy câu hỏi còn thiếu, nhưng câu trả lời vẫn phải có lý do nghiệp vụ; hai chiều của một quy tắc tìm kiếm là hai oracle.
- **Quy tắc liên quan**: FZ-14
- **Nguồn**: F bài học 2

### LFZ-14. Gỡ bộ mẫu đúng luật làm cây đỏ

- **Chuyện xảy ra**: tooling mục 6 cho gỡ bộ mẫu `example` bốn phần trong một commit. Gỡ xong, `python -m pytest` đỏ một test đơn vị (nạp file thuộc tính PR-1, PR-2 của bộ mẫu, `FileNotFoundError`); chưa có feature thật thì `"features": {}` bị CF-1 từ chối, trái nhánh "chưa có feature" của job `stack`.
- **Phát hiện**: chạy thử trên cây đồ án sau khi gỡ (`1 failed, 113 passed`; `CF-1 … features phải là object không rỗng`).
- **Xử lý**: đồ án gỡ bộ mẫu trong cùng commit thêm feature thật, đổi đường dẫn của test đơn vị sang feature của mình. Kit: `PROPERTY_GUARDS` của test đơn vị bỏ file đã gỡ (skip có lý do khi không còn file nào); CF-1 nhận `{}` và đòi mỗi `qa-runs/<feature>/` có mục của nó; lần chạy thử của kit gỡ bộ mẫu rồi chạy `pytest`, `check_fuzz.py`, `check_docs.py`.
- **Bài học**: thao tác mà tài liệu cho phép phải có trạng thái xanh ngay sau nó; test đơn vị của script không phụ thuộc file của một feature.
- **Quy tắc liên quan**: chưa (tooling mục 6)
- **Nguồn**: F bài học 3, 4

### LFZ-15. RTM ghi AC "Đạt" khi bug Critical vi phạm AC đó còn mở

- **Chuyện xảy ra**: TC của lần fuzz `Passed` vì mọi chữ ký `real-bug` đã có dòng triage, nên `build_rtm.py` kết luận hai AC của TC là "Đạt" trong khi TC có 8 bug mở, gồm một bug Critical vi phạm đúng một trong hai AC. Cột AC của `defects.md` không được dùng: cả 8 bug hiện ở cả hai dòng AC.
- **Phát hiện**: đọc RTM khi viết báo cáo hoàn tất.
- **Xử lý**: RTM không sửa tay; báo cáo nêu kết luận đã điều chỉnh. Kit: bug có cột AC chỉ gắn vào AC đó; AC có bug mở Critical, High là "Không đạt", chỉ Medium, Low là "Đạt, có bug mở", thiếu severity là "Cần xem lại"; bộ mẫu ghi severity theo thang C-16.
- **Bài học**: "testware đúng" (lỗi thật đã triage) và "AC đạt" là hai câu hỏi khác nhau; kết luận AC phải đọc cả bug đang mở.
- **Quy tắc liên quan**: C-05, C-16
- **Nguồn**: F bài học 7

### LFZ-16. Một chữ ký, hai loại lỗi: `repro.py` gửi nhầm ca

- **Chuyện xảy ra**: chữ ký `ST108 POST /brands` có hai ca ở JUnit của lần chính thức: 409 slug trùng (`spec-drift`) và 201 trả `name` kiểu số (bug). `repro.py <BUG-nn>` chọn ca đầu tiên (409); lần gửi thứ nhất tạo được hãng (201, "khác lúc ghi"), lần hai 409.
- **Phát hiện**: "tái hiện 1/2" cho một bug tái hiện tay được 2/2 (POST tên `"0"` rồi GET).
- **Xử lý**: tái hiện tay, ghi lý do ở `defects.md`. Kit: id ca ở cột "Id ca" của dòng triage đứng trước theo thứ tự ghi, `--case=<id ca>` chọn ca, đầu ra liệt kê các ca khác của chữ ký; tooling ghi giới hạn của request tạo dữ liệu.
- **Bài học**: chữ ký là đơn vị triage, không phải đơn vị lỗi; công cụ tái hiện phải biết ca nào là của bug.
- **Quy tắc liên quan**: FZ-17
- **Nguồn**: F bài học 8

### LFZ-17. Đường dẫn máy lọt vào hồ sơ lần chính thức qua khối "Explanation" của Hypothesis

- **Chuyện xảy ra**: NC-3 ghi ví dụ thu nhỏ vào hồ sơ bằng `falsifying()` của test NC mẫu; Hypothesis 6.178 in thêm khối `Explanation:` có đường dẫn tuyệt đối của file test (thư mục người dùng của máy), hàm lấy cả khối. Luật riêng tư của `check_docs.py` không báo: trong JSON dấu `\` thành `\\`.
- **Phát hiện**: đọc hồ sơ lần chính thức trước khi commit.
- **Xử lý**: cắt từ dòng `Explanation:` (sửa testware), chạy lần chính thức mới, hồ sơ cũ không commit. Kit: `nc.falsifying()` ở `scripts/lib/nc.py` cắt khối đó; luật 7 nhận `\` nhân đôi; ca đỏ cho cả hai.
- **Bài học**: đầu ra của công cụ chèn vào file công bố phải lọc theo nội dung, và máy kiểm riêng tư phải đọc được dạng escape của định dạng file.
- **Quy tắc liên quan**: C-39
- **Nguồn**: F bài học 9

### LFZ-18. Cột "Bản" của bug suy từ `diff_versions.py`

- **Chuyện xảy ra**: đồ án chép cột "Bản" của bug từ hạng mục của `diff_versions.py`. Operation không có ca được nhận ở sprint5 (id ULID) là "không so được"; `Stateful tests` và chữ ký `TRACE` không có dòng. Ba bug ghi "with-bugs" trong khi cùng lệnh `curl` gọi trên sprint5 cũng trả 500.
- **Phát hiện**: review bước 4 và review bug.
- **Xử lý**: gọi lại `curl` của bug trên bản kia (id thật của bản kia khi cần) trước khi ghi cột "Bản". Kit: pipeline bước 6 ghi cách lấy cột "Bản"; `diff_versions.py` liệt kê chữ ký ngoài operation của hai đặc tả; đổi đích của `repro.py` sang bản kia hoãn ở BL-95 (chỉ ở kit).
- **Bài học**: so tập chữ ký là bằng chứng của chữ ký, không phải của từng bug; "không thấy ở bản kia" khác "bản kia không có lỗi".
- **Quy tắc liên quan**: FZ-15
- **Nguồn**: F bài học 10

### LFZ-19. Cassette công bố chứa mã nguồn của hệ thống được test

- **Chuyện xảy ra**: `run_tests.py` công bố `vcr-failures.yaml` đã che token. Hệ thống mẫu chạy chế độ debug: mọi 500 dạng HTML là trang lỗi khoảng 0,9 MB nhúng đoạn mã theo từng khung stack và đường dẫn tệp; giấy phép của hệ thống mẫu cấm phân phối. Báo cáo của bộ mẫu ở lần chạy thật của kit có cùng nội dung.
- **Phát hiện**: review cuối của đồ án; Gitleaks và `check_docs.py` không bắt.
- **Xử lý**: công cụ thay thân bắt đầu bằng `<!DOCTYPE html` bằng một dòng ghi kích thước (1,06 MB → 108 KB và 4,0 MB → 130 KB), đặt ngoài `scripts/` để không đổi `code_hash` của lần chính thức. Kit: `run_tests.py` gỡ thân HTML dài khi công bố, CF-12, `tools/strip_debug_pages.py` ngoài `CODE_PATHS`, FZ-03 và CK-FZ-21.
- **Bài học**: che bí mật chưa đủ cho file công bố; phản hồi lỗi của hệ thống được test có thể chứa chính hệ thống đó.
- **Quy tắc liên quan**: FZ-03
- **Nguồn**: F bài học 12

### LFZ-20. Container Schemathesis không ghi được báo cáo trên runner Linux

- **Chuyện xảy ra**: lần chạy đầu của job `stack` trên runner Linux: mọi `st run` và hai lần đối chứng của NC-1, NC-2 thoát 2, không có báo cáo JSON; lần nháp `run-error` ("có 0" báo cáo). Phần thuộc tính chạy bình thường. Workflow của code mẫu chưa từng chạy trên Linux.
- **Phát hiện**: log CI và cấu hình ảnh: ảnh Schemathesis chạy bằng người dùng riêng không phải root, thư mục báo cáo do `run_tests.py` tạo trên máy với uid của runner, quyền 755. Docker Desktop trên Windows cho ghi mọi bind mount nên lần chạy thật của kit không thấy. Thông điệp `run-error` chỉ trỏ `stderr.txt`, CI không tải file đó lên.
- **Xử lý**: đồ án sửa ở workflow để không đổi `CODE_PATHS`; ba lượt CI còn đỏ trước khi xanh:
  - Lượt 1: `umask 0000` và mở quyền `test-results/`; `st` ghi được báo cáo, nhưng bước che token của máy báo "Permission denied" trên file ndjson do người dùng của container tạo.
  - Lượt 2: chạy bước nháp bằng `sudo -E`; runner bỏ qua `-E` nên thiếu biến tài khoản.
  - Lượt 3: `sudo --preserve-env=…`; `sudo` đặt lại umask 022 nên thư mục do root tạo lại không ghi được với người dùng của container.
  - Lượt 4 (xanh): `umask 0000` đặt bên trong `sudo`, trả quyền sở hữu `test-results/` sau lần nháp, in 25 dòng cuối của mỗi `stderr.txt` khi lỗi.
  - Kit: workflow của code mẫu chép cách đã xanh; `lib/sut.py` chạy container bằng uid:gid của máy khi người chạy không phải root (máy Linux không `sudo`; ảnh ghim chạy được với uid lạ, chưa chứng minh trên runner); thông điệp thiếu báo cáo mang vài dòng đầu của stderr (đã che token).
- **Bài học**: lần chạy thật trên một hệ điều hành không chứng minh CI trên hệ điều hành khác; container ghi vào thư mục của máy nên chạy bằng uid của máy; thông điệp lỗi của CI phải tự chứa nguyên nhân vì file phụ không có trong log.
- **Quy tắc liên quan**: FZ-02
- **Nguồn**: F bài học 13

## Nguồn

- Mục 1, 3, LFZ-13 → LFZ-20: bài học đồ án F ([sources-core.md](sources-core.md) mục 2.18).
- Mục 1, 3, LFZ-01 → LFZ-12: lần thăm dò của topic 2026-12-24 (K, ý của kit): Toolshop release 2.5 (`sprint5-with-bugs`, `sprint5`), Schemathesis 4.36.5 bằng ảnh ghim digest, Hypothesis 6.178.0, pytest 9.2.0, httpx 0.29.0, Python 3.12, Docker Desktop trên Windows.
- Mục 2: [lessons-learned-core.md](lessons-learned-core.md), `lessons-learned-web-api-playwright.md`, `lessons-learned-database-sql.md`, `lessons-learned-api-contract-pact.md` của kit.
