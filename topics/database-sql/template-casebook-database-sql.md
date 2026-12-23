# Khung sổ truy vấn đối soát (template-casebook-database-sql)

Khung `qa-runs/<feature>/casebook.md`: mỗi bất biến một mục gồm nguồn, truy vấn vi phạm, truy vấn kỳ vọng độc lập và đối chứng âm.

- **Ai điền**: test-design (bất biến, bước 1); test-impl (truy vấn, đối chứng âm, bước 2); script-gen-sql dùng ở bước 3
- **Duyệt**: bất biến ở HITL #1; truy vấn và đối chứng âm ở HITL #2
- **Quy tắc**: DB-03, DB-08, DB-09, DB-19 ở [rules-database-sql.md](rules-database-sql.md)
- **Máy đọc**: mục `INV-nn` và khối `sql` đầu tiên theo [tooling-database-sql.md](tooling-database-sql.md) mục 4, 5

## Cách dùng

- Chép phần trong khối khung sang `qa-runs/<feature>/casebook.md`, thay mọi `<…>`; mỗi bất biến một mục `## INV-nn`.
- Bất biến không có nguồn đã duyệt thì để trạng thái `Chờ Qn`, không viết truy vấn kiểm như oracle (C-09).
- Khối `sql` đầu tiên của mục là truy vấn vi phạm: không tham số, chạy trên toàn bản sao; fixture `neg` chạy đúng khối này, RTM so SHA-256 của nó. Không chép giá trị cố định của dữ liệu mẫu vào câu kiểm (DB-08).
- Truy vấn kỳ vọng độc lập (khối thứ hai) dùng tham số `%s` khi test gọi bằng `q.oracle`.
- Truy vấn kỳ vọng độc lập đi đường khác đối tượng đang test (DB-19); không cần khi kỳ vọng là "0 dòng vi phạm" và truy vấn vi phạm chỉ đọc bảng gốc.
- Đối chứng âm chạy bằng `neg(conn, "INV-nn", câu phá, tham số)` trong giao dịch của test, rollback savepoint; phải thử cả miền dữ liệu gốc không có (DB-03).
- Bản chụp đã vi phạm bất biến: thêm câu sửa tạm `neg(…, repair=<câu sửa>)`. Fixture chạy đối chứng trên dữ liệu đã sửa trong savepoint, ghi bản ghi, rollback, rồi báo vi phạm của dữ liệu gốc (test đỏ, nhãn `data-issue` hay `real-bug`). Câu sửa ghi ở hàng "Sửa tạm" của bảng đối chứng (LDB-04).
- Câu sửa là một lệnh `UPDATE`, `DELETE` hay `INSERT` chỉ trên dòng vi phạm: số dòng đổi không vượt số dòng truy vấn vi phạm trả về. Không gọi `neg` trong `try` hay `pytest.raises`: test vẫn đỏ, `check_sql.py` từ chối.
- Bất biến do ràng buộc của CSDL bảo đảm (khoá ngoại, `CHECK`, `UNIQUE`): vai test không chèn được dòng vi phạm, nên không có câu phá. Kiểm ràng buộc thay cho đối chứng âm: thao tác vi phạm bị từ chối đúng SQLSTATE, đọc lại không có dòng ghi (DB-03, LDB-05).
- Điều kiện tham chiếu nhiều bảng: viết `LEFT JOIN … WHERE <khoá chính> IS NULL` tới khoá chính, không nối nhiều `NOT EXISTS` bằng `OR`. Trên bảng phân vùng, dạng `OR NOT EXISTS` có thể chậm hàng chục lần (LDB-06).

## Khung

````markdown
# Sổ truy vấn đối soát: <feature>

- **Bản chụp**: <DS-xx>, SHA-256 <8 ký tự đầu>…
- **Engine**: PostgreSQL <bản>
- **Trạng thái**: <nháp | Chốt HITL #1 (bất biến) | Chốt HITL #2 (truy vấn)>

## INV-<nn>. <câu bất biến kiểm được>

- **Nguồn**: <AC-n | Qn | quy ước đã duyệt>
- **Đối tượng**: <bảng, view, function, trigger, migration>
- **Đơn vị đếm**: <dòng | khoá nghiệp vụ>; join: <COUNT(DISTINCT khoá) | không join>
- **Trạng thái**: <Đã duyệt | Chờ Qn>

Truy vấn vi phạm (trả chỉ dòng sai; 0 dòng là đạt):

```sql
<SELECT … WHERE <điều kiện vi phạm> ;>
```

Truy vấn kỳ vọng độc lập (khi kỳ vọng là một giá trị):

```sql
<SELECT … từ bảng gốc, đường khác đối tượng đang test ;>
```

Đối chứng âm (fixture `neg` trong giao dịch của test, rollback savepoint):

| Bước | Thao tác | Mong đợi |
|---|---|---|
| Sửa tạm | <chỉ khi bản chụp đã vi phạm: câu sửa trong savepoint, tham số `repair=`> | 0 dòng sau câu sửa |
| 1 | Chạy truy vấn vi phạm trên dữ liệu | 0 dòng |
| 2 | <câu phá: tạo dòng vi phạm, giá trị ngoài miền dữ liệu gốc>, chạy lại truy vấn | Trả đúng dòng của câu phá |
| 3 | Rollback savepoint, chạy lại truy vấn | 0 dòng; baseline không đổi |

- **TC**: <TC-xxx (kiểm trên dữ liệu), TC-yyy (đối chứng âm)>
- **Kết quả gần nhất**: <run-UTC, số dòng vi phạm | chưa chạy>
````

## Ví dụ (Chinook)

Ví dụ một mục đã điền cho bộ dữ liệu Chinook `v1.4.5`; số dòng là của bản chụp đó.

- **INV-01**: tổng `invoice.total` của mỗi hoá đơn bằng tổng `unit_price × quantity` các dòng `invoice_line` của nó.
- **Nguồn**: quy ước của đồ án được duyệt ở HITL #1 (dữ liệu mẫu không có requirement).
- **Đơn vị đếm**: hoá đơn (`invoice_id`); join một-nhiều nên gom theo `invoice_id` trước khi so.
- Trên bản chụp gốc truy vấn vi phạm trả 0 / 412 hoá đơn; mọi `quantity` bằng 1, nên đối chứng âm thêm một dòng `quantity` = 2 vào một hoá đơn mà không đổi `total`, và thấy truy vấn trả đúng hoá đơn đó.

## Nguồn

- Khung: hướng dẫn PM v0.2 mục 2.3 (e) (oracle, đối soát), hướng dẫn QA v0.2 mục 5.2.1, 5.2.5 (bản lưu ở `reviews/`, chỉ ở kit); ý sổ truy vấn đối soát lấy từ tài liệu tham khảo cùng chủ đề, viết lại bằng lời của kit (quyết định chủ kit 4).
- Sửa tạm khi bản chụp đã vi phạm, kiểm ràng buộc thay đối chứng âm, dạng `LEFT JOIN`: bài học đồ án D ([sources-core.md](sources-core.md) mục 2.14), hiệu lực Khuyến nghị.
- Số liệu Chinook: đếm trên file `Chinook_PostgreSql.sql` v1.4.5 và kiểm lại sau khi nạp ở lần thử môi trường 2026-12-23 ([sources-core.md](sources-core.md) mục 2.13).
