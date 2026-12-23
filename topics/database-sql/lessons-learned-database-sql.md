# Bài học riêng kiểm thử cơ sở dữ liệu (lessons-learned-database-sql)

Các sự cố đã xảy ra mà bài học chỉ đúng với kiểm thử cơ sở dữ liệu bằng SQL và psycopg, mỗi sự cố một mã `LDB-nn`.

- **Số mục**: 7 (`LDB-01` → `LDB-07`), theo ngày xảy ra
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Topic nền**: không có
- **Dùng khi**: qa-reviewer, test-design, script-gen-sql, executor-sql đọc trước khi làm

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước"; mã `LDB-nn` theo ngày xảy ra, cấp lúc đưa bài học về kit (luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9).
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn`, `DB-nn` ở [rules-database-sql.md](rules-database-sql.md)); "chưa" là bài học chưa thành quy tắc.
- Sự cố thật đã có mã ở core hay ở topic khác không cấp mã mới; mục 2 trỏ mã cũ.
- LDB-01, LDB-02 là sự cố gặp thật trong lần thử môi trường của topic (2026-12-23); LDB-03 → LDB-07 là sự cố của đồ án cơ sở dữ liệu đầu tiên dựng từ kit (nguồn D, [sources-core.md](sources-core.md) mục 2.14).
- Bẫy chưa xảy ra không thành bài học, nằm ở quy tắc và ở [pipeline-database-sql.md](pipeline-database-sql.md) mục 6.2.

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|
| LDB-01 | 2026-12-23 | Thử quyền của vai test trên CSDL mẫu, định rollback cuối cùng | Viết script bọc mỗi thao tác trong `with conn.transaction()` trên kết nối chưa có giao dịch | Mọi thao tác "được" đã commit: bảng thêm dòng, bảng thử còn lại; phải nạp lại CSDL | Phát hiện khi đếm lại số dòng; thêm phép so baseline sau = trước | Fixture có mở giao dịch ngoài và kiểm trạng thái không; lần chạy có so baseline không (DB-16, DB-17) |
| LDB-02 | 2026-12-23 | Nạp bản chụp vào ảnh PostgreSQL thiếu extension cần cho một bảng | Chạy `psql -f` không có `ON_ERROR_STOP` | psql chạy tiếp qua 9 lỗi; phần còn lại nạp được nên lần nạp trông như xong dù thiếu một bảng | Đọc log nạp; thêm `-v ON_ERROR_STOP=1` và kiểm mã thoát | Script nạp có dừng ở lỗi đầu và kiểm mã thoát không; đếm bảng so danh sách của bản chụp (DB-15) |
| LDB-03 | 2026-12-23 | CI của đồ án chạy nháp mọi feature | Bước CI đỏ khi lần nháp thoát khác 0 | Bug đang mở (`Deferred`) làm lần nháp luôn `failed`: CI luôn đỏ, lỗi mới không ai thấy | So lần nháp với lần chính thức từng test; CI xanh lần đầu | CI có so với lần chính thức không (pipeline mục 12) |
| LDB-04 | 2026-12-23 | Đối chứng âm trên bản chụp đã vi phạm bất biến | Gọi `neg` như với dữ liệu sạch | `neg` dừng ở bước 1; 3/6 bất biến không có bản ghi đối chứng | Review test-impl chấm Lớn; sửa tạm trong savepoint | Bản chụp có vi phạm không; test có `repair=` không (DB-03) |
| LDB-05 | 2026-12-23 | Đối chứng âm của bất biến tiền âm, thanh toán mồ côi | Câu phá chèn dòng vi phạm | Câu phá chỉ chạy vì CSDL thiếu ràng buộc; sửa bug xong thì hết đối chứng | Review chỉ ra; kiểm ràng buộc thay đối chứng | Câu phá có dựa vào lỗ hổng đang test không (DB-03) |
| LDB-06 | 2026-12-23 | Truy vấn vi phạm tham chiếu ba bảng, bảng phân vùng | Ba `NOT EXISTS` nối `OR` | 33 s mỗi lần, `neg` chạy ba lần | Viết lại bằng `LEFT JOIN … IS NULL`: dưới 1 s | Thời gian truy vấn vi phạm ở log lần nháp |
| LDB-07 | 2026-12-23 | Thêm script CI, sửa theo review sau lần chính thức | Sửa `scripts/` sau lần chính thức | `code_hash` đổi, RTM ghi mọi TC "Hết hiệu lực" | Đưa thay đổi code vào trước lần chính thức | Code đã xong trước lần chính thức chưa (pipeline mục 5.2) |

## 2. Bài học đã có mã, áp cho topic này

| Mã | Nội dung | Áp ở topic này |
|---|---|---|
| LPW-08 | Oracle luôn đúng hay luôn sai mà không ai thấy | Mỗi truy vấn vi phạm có đối chứng âm đã đỏ (DB-03) |
| LPW-15, LC-17 | File CRLF làm script đọc thiếu mà không báo lỗi | File SQL, CSV, khuôn của feature lưu LF; `check_docs.py` chạy trước khi nộp |
| LC-15 | Lần chạy thử đè kết quả thật | `--draft` ra thư mục nháp, chỉ executor-sql chạy `--official` (DB-20) |
| LC-19 | Severity bị hạ vì là hệ thống demo | Severity theo C-16, không hạ vì dữ liệu mẫu (DB-21) |
| LC-21 | Phiên đứt giữa chừng, agent chưa ghi file nên mất công | Agent ghi file từng phần; lần chạy dài ghi kết quả theo test |

## 3. Chi tiết

### LDB-01. `with conn.transaction()` commit khi chưa có giao dịch ngoài

- **Chuyện xảy ra**: script thử quyền của vai test bọc mỗi thao tác (chèn lượt thuê, chèn thanh toán, xoá dòng, tạo bảng thử) trong `with conn.transaction()` trên kết nối psycopg chưa mở giao dịch, định cuối cùng gọi `rollback()` để huỷ hết. Mọi thao tác thành công đã được commit: bảng lượt thuê và thanh toán mỗi bảng thêm một dòng, bảng diễn viên của phim bớt một dòng, bảng thử còn lại.
- **Phát hiện**: đếm lại số dòng sau lần thử.
- **Xử lý**: nạp lại CSDL; fixture mở giao dịch ngoài bằng một lệnh đầu và kiểm trạng thái kết nối trước khi đưa cho test; phiên bản "đỏ" của fixture (không mở giao dịch ngoài) cho test đạt nhưng phép so baseline ở teardown báo lỗi.
- **Bài học**: `transaction()` của psycopg tạo giao dịch thật và commit lúc ra khối khi chưa có giao dịch bên ngoài, chỉ là savepoint khi đã có; rollback của test phải do fixture giữ, và phép so baseline sau = trước là lưới cuối bắt rò.
- **Quy tắc liên quan**: DB-16, DB-17
- **Nguồn**: K lần thử môi trường của topic 2026-12-23; O psycopg 3 "Transactions management"

### LDB-02. Nạp không dừng ở lỗi đầu, thiếu bảng mà vẫn trông như xong

- **Chuyện xảy ra**: nạp schema và dữ liệu Pagila vào ảnh PostgreSQL 18.7 không có extension `vector`, bằng `psql -f` không đặt `ON_ERROR_STOP`. psql in 9 lỗi (đều về extension và bảng cần nó) rồi chạy tiếp; các bảng khác có đủ dòng.
- **Phát hiện**: đọc log nạp; đặt `-v ON_ERROR_STOP=1` thì psql dừng ngay ở lỗi đầu.
- **Xử lý**: chọn ảnh có extension, ghim digest; script nạp đặt `ON_ERROR_STOP=1` và kiểm mã thoát.
- **Bài học**: lần nạp dữ liệu mẫu phải dừng ở lỗi đầu và kiểm mã thoát; thiếu một bảng không làm hỏng các bảng khác nên không lộ khi chỉ nhìn vài bảng.
- **Quy tắc liên quan**: DB-15, DB-13
- **Nguồn**: K lần thử môi trường của topic 2026-12-23

### LDB-03. CI luôn đỏ khi feature có bug đang mở

- **Chuyện xảy ra**: bước CI chạy nháp mọi feature và đỏ khi lần nháp thoát khác 0. Feature tìm được bug trên dữ liệu mẫu không có đội sửa; bug giữ `Deferred`, test bắt bug luôn đỏ, nên CI luôn đỏ.
- **Phát hiện**: lúc dựng CI của đồ án, trước lần đẩy đầu.
- **Xử lý**: script so lần nháp với lần chính thức hợp lệ mới nhất từng test (cùng tập test, cùng kết cục, cùng chỗ hỏng, đủ bản ghi `neg`); chưa có lần chính thức thì lần nháp phải đạt. Commit test, chạy chính thức, commit kết quả rồi mới đẩy: CI xanh lần đầu.
- **Bài học**: CI luôn đỏ che lỗi mới như CI không chạy. Với bug đã duyệt, CI hỏi "lần nháp có tái hiện lần chính thức không", không hỏi "lần nháp có đạt không".
- **Quy tắc liên quan**: chưa; `scripts/compare_draft.py`, [pipeline-database-sql.md](pipeline-database-sql.md) mục 12
- **Nguồn**: D bài học 1, 14

### LDB-04. Đối chứng âm không chạy được trên bản chụp đã vi phạm

- **Chuyện xảy ra**: bản chụp Pagila vi phạm 3 trong 6 bất biến đã duyệt. `neg` chạy truy vấn trên dữ liệu trước, thấy dòng vi phạm và dừng (`InvariantViolated`). Câu phá không chạy; lần chạy không có bản ghi đối chứng âm cho 3 bất biến đó.
- **Phát hiện**: review test-impl (mức Lớn).
- **Xử lý**: test sửa tạm dòng vi phạm trong savepoint (câu sửa viết trong test), chạy `neg`, rollback, rồi chạy truy vấn trên dữ liệu gốc (đỏ, `data-issue`). Kit thêm tham số `repair=` cho `neg`.
- **Bài học**: truy vấn đỏ trên dữ liệu gốc chưa chứng minh nó bắt đúng lỗi. Phải thấy nó trả 0 dòng trên dữ liệu sạch và trả đúng dòng phá.
- **Quy tắc liên quan**: DB-03
- **Nguồn**: D bài học 5

### LDB-05. Câu phá dựa vào chính lỗ hổng đang test

- **Chuyện xảy ra**: đối chứng âm của bất biến "không có thanh toán mồ côi" và "tiền không âm" chèn được dòng vi phạm chỉ vì CSDL thiếu khoá ngoại, thiếu `CHECK`. Vai test không tắt được ràng buộc (không phải chủ bảng).
- **Phát hiện**: review test-impl và review cuối.
- **Xử lý**: ghi ở sổ truy vấn: khi lỗi được sửa, bất biến do ràng buộc bảo đảm; TC kiểm ràng buộc thay đối chứng âm.
- **Bài học**: câu phá phải còn chạy được sau khi lỗi được sửa; không thì đối chứng âm chỉ đúng khi lỗi còn.
- **Quy tắc liên quan**: DB-03
- **Nguồn**: D bài học 6

### LDB-06. Truy vấn vi phạm dạng `OR NOT EXISTS` chậm trên bảng phân vùng

- **Chuyện xảy ra**: truy vấn "thanh toán trỏ lượt thuê, khách, nhân viên có thật" viết bằng ba `NOT EXISTS` nối `OR` chạy 33 s mỗi lần trên bảng thanh toán phân vùng; `neg` chạy truy vấn ba lần.
- **Phát hiện**: đọc thời gian của lần nháp.
- **Xử lý**: viết lại bằng `LEFT JOIN` tới khoá chính của từng bảng, `WHERE … IS NULL`: dưới 1 s, cùng kết quả.
- **Bài học**: truy vấn vi phạm chạy nhiều lần mỗi test; dạng truy vấn quyết định thời gian lần chạy.
- **Quy tắc liên quan**: chưa; [template-casebook-database-sql.md](template-casebook-database-sql.md) mục "Cách dùng"
- **Nguồn**: D bài học 11

### LDB-07. Script thêm sau lần chạy chính thức làm kết quả hết hiệu lực

- **Chuyện xảy ra**: `code_hash` gồm cả `scripts/`. Script CI và bản sửa theo review thêm sau lần chính thức đổi `code_hash`; RTM ghi mọi TC "Hết hiệu lực".
- **Phát hiện**: sinh lại RTM sau khi thêm script.
- **Xử lý**: đưa script CI vào commit trước lần chính thức, chạy lại lần chính thức.
- **Bài học**: mọi thay đổi code (test, script, CI) xong trước lần chính thức; sửa code sau đó thì chạy lại lần chính thức.
- **Quy tắc liên quan**: DB-20; [pipeline-database-sql.md](pipeline-database-sql.md) mục 5.2
- **Nguồn**: D bài học 2

## Nguồn

- Mục 1, 3: LDB-01, LDB-02 từ lần thử môi trường của topic ngày 2026-12-23 (K, ý của kit).
- LDB-03 → LDB-07: đồ án cơ sở dữ liệu đầu tiên dựng từ kit (nguồn D, [sources-core.md](sources-core.md) mục 1, 2.14), viết gọn; hiệu lực của phần thêm là Khuyến nghị.
- Mục 2: [lessons-learned-core.md](lessons-learned-core.md) và bài học của topic `web-api-playwright` (mã gốc, không copy sang đồ án này).
- Ba đề xuất bài học của hướng dẫn QA v0.2 mục 5.4 (bản lưu ở `reviews/`, chỉ ở kit) không cấp mã ở đây: sự cố "báo lỗi mà vẫn ghi" đã thành CK-API-02 của topic web và DB-04; sự cố đếm bản ghi thay đơn vị là của một đồ án chưa đăng ký nguồn ở [sources-core.md](sources-core.md) mục 1; sự cố CRLF đã có mã LPW-15, LC-17.
