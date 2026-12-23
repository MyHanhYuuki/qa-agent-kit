# Sổ truy vấn đối soát: example

Bất biến của feature mẫu theo khung `template-casebook-database-sql.md`: truy vấn vi phạm mong đợi 0 dòng và đối chứng âm đã đỏ.

- **Bản chụp**: DS-02, SHA-256 e3fde5c1…
- **Engine**: PostgreSQL 18.7
- **Trạng thái**: mẫu của code mẫu; test ở `tests/test_reconciliation_example.py`

## INV-01. Tổng của mỗi hoá đơn bằng tổng unit_price × quantity các dòng của nó

- **Nguồn**: AC-2
- **Đối tượng**: bảng `invoice`, `invoice_line`
- **Đơn vị đếm**: hoá đơn (`invoice_id`); join một-nhiều nên gom theo `invoice_id` trước khi so
- **Trạng thái**: Đã duyệt

Truy vấn vi phạm (trả chỉ dòng sai; 0 dòng là đạt; hằng `INV_01` của test):

```sql
select i.invoice_id, i.total, sum(l.unit_price * l.quantity) as lines_total
from public.invoice i
join public.invoice_line l on l.invoice_id = i.invoice_id
group by i.invoice_id, i.total
having i.total <> sum(l.unit_price * l.quantity)
```

Đối chứng âm (trong savepoint của test, rollback ngay sau khi chạy):

| Bước | Thao tác | Mong đợi |
|---|---|---|
| 1 | Đặt `quantity` = 2 cho dòng `invoice_line` đầu tiên (mọi `quantity` của bản chụp là 1: giá trị ngoài miền dữ liệu gốc) | Ghi được |
| 2 | Chạy truy vấn vi phạm | Trả đúng hoá đơn của dòng ở bước 1 |
| 3 | Rollback savepoint | Truy vấn vi phạm lại trả 0 dòng; baseline không đổi |

- **TC**: TC-003 (kiểm trên dữ liệu và đối chứng âm trong cùng test)
- **Kết quả gần nhất**: chưa chạy
