# Khung kế hoạch hợp đồng (template-contract-plan-api-contract-pact)

Khung `qa-runs/<feature>/contract-plan.md`: cặp consumer → provider, tương tác và nguồn từng trường, state, đối chứng âm, kịch bản chịu lỗi kèm oracle và N.

- **Ai viết**: test-design (mục 1 → 3 nháp, bước 1); test-impl (đủ mọi mục, bước 2)
- **Ai duyệt**: người duyệt requirement ở HITL #1 (trường, mã trạng thái); QA lead ở HITL #2 (cả file)
- **Ai đọc**: script-gen-pact, executor-pact, bug-reporter, qa-reviewer
- **Mốc máy đọc**: nhãn `Chốt HITL #2` ở đầu file ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 5)

## Cách dùng

- Một file mỗi feature; mã `IA-nn` (cặp A), `IB-nn` (cặp B), `NC-n`, `RS-n`, `RS-NC` dùng trong cột `contract_ref` của `test-cases.csv`; một TC phủ nhiều mã thì ngăn bằng `;` (vd `IA-01;IA-02`).
- Mỗi trường của response ghi nguồn ở code consumer (file, dòng ở commit ghim) và lý do chọn matcher (CDC-06); trường không có nguồn thì không đưa vào.
- Mã trạng thái, định dạng, thời gian chờ chưa có trong requirement thì trỏ câu hỏi `Qn`; tương tác chỉ chốt khi `Qn` đã có câu trả lời (CDC-07).
- Cặp viết tay ghi giới hạn ở mục 1 và `file:dòng` của code consumer ở từng tương tác (CDC-08).
- Oracle RS trỏ file và giá trị ở commit ghim hay câu trả lời `Qn`, không trỏ kết quả chạy (CDC-15).
- Mục 7 tách quan sát ngoài phạm vi khỏi phần cải tiến của báo cáo hoàn tất: báo cáo chép bảng này vào mục 10 của [template-test-completion-report-core.md](template-test-completion-report-core.md) (pipeline của topic bước 1; Khuyến nghị; C bài học 6, 13).
- Sửa sau HITL #2 thì ghi lý do ở mục "Lịch sử thay đổi" và mở HITL #2 thu nhỏ ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3.1).

## Khung

````markdown
# Kế hoạch hợp đồng: <feature>

Cặp, tương tác, state, đối chứng âm và kịch bản chịu lỗi của feature `<feature>`.

- **Chốt HITL #2**: <YYYY-MM-DD, người duyệt>
- **Hệ thống**: <repo, tag, commit; ảnh và digest ở setup-env>
- **Nguồn consumer**: <file, commit, SHA-256>
- **Câu hỏi liên quan**: <Qn, …>

## 1. Cặp

| Cặp | Consumer | Provider | Cách viết | Nguồn consumer | Giới hạn |
|---|---|---|---|---|---|
| A | <pacticipant> | <pacticipant> | chạy code consumer thật | <file, commit, SHA-256> | |
| B | <pacticipant> | <pacticipant> | viết tay từ code nguồn | <file Java, commit> | Hợp đồng mô tả consumer, không do code consumer sinh |

## 2. Tương tác

### IA-<nn>. <mô tả uponReceiving, duy nhất trong cặp>

- **State**: <tên state, mô tả trạng thái provider>
- **Request**: <phương thức, path, header consumer gửi; nguồn file:dòng>
- **Trạng thái mong đợi**: <mã; nguồn: requirement hay Qn>
- **Consumer xử lý**: <hàm của consumer, nhánh nào chạy; nguồn file:dòng>

| Trường | Matcher | Ví dụ | Nguồn (file:dòng) | Lý do matcher |
|---|---|---|---|---|
| <đường JSON> | <like / eachLike / integer / regex / giá trị> | <giá trị ví dụ> | <file:dòng nơi consumer đọc> | <chỉ cần kiểu / consumer rẽ nhánh theo giá trị> |

## 3. State và handler

| State | Dựng thế nào (API công khai) | Seed hay tạo | Tương tác dùng |
|---|---|---|---|
| <tên state> | <request dựng dữ liệu> | <seed / tạo> | <IA-nn, IB-nn> |

## 4. Đối chứng âm

| NC | Phá gì | Tương tác phải đỏ | Phải thấy (đường mismatch, mã thoát) | Nhánh, phiên bản |
|---|---|---|---|---|
| NC-1 | <bản sao tạm của code consumer đổi …> | <IA-nn> | <mock server báo request không khớp> | <nhánh riêng> |
| NC-5 | <phiên bản consumer mới, nội dung pact đổi …> | | <can-i-deploy mã thoát khác 0> | <nhánh riêng> |

## 5. Chịu lỗi

| RS | Proxy, toxic | Đường gọi | Oracle | Nguồn oracle | N | Không kết luận khi |
|---|---|---|---|---|---|---|
| RS-<n> | <proxy, toxic, thuộc tính> | <path qua gateway> | <mã, thân, thời gian> | <file, giá trị ở commit ghim; Qn> | <N> | <điều kiện> |
| RS-NC | <proxy không trên đường, cùng toxic> | | <như nền> | <cấu hình đường gọi> | <N> | |

## 6. Giới hạn đã biết

- <giới hạn của cặp viết tay, phần chưa phủ, câu hỏi còn mở; thân không ghim được (CC-13)>

## 7. Ứng viên bug ngoài phạm vi

| Quan sát | Vì sao ngoài phạm vi | Đợt / topic nên nhận |
|---|---|---|
| <O-xx: hành vi lệch mong đợi của consumer hay provider ngoài tương tác của hợp đồng> | <consumer không rẽ nhánh theo giá trị này; thuộc hiển thị …> | <đợt kiểm thử giao diện, topic `web-api-playwright` …> |

## Lịch sử thay đổi

| Ngày | Thay đổi | Lý do | Cổng |
|---|---|---|---|
````

## Ví dụ (PetClinic)

Trích một tương tác của lần thăm dò để minh họa cách điền; giá trị là hành vi quan sát, đồ án chốt lại theo câu trả lời của người duyệt.

| Trường | Matcher | Ví dụ | Nguồn (file:dòng) | Lý do matcher |
|---|---|---|---|---|
| `$.firstName` | `like` | `"Jean"` | template của `OwnerDetailsPage.js` (dòng ghi ở đồ án) | Chỉ hiển thị, cần kiểu chuỗi |
| `$.pets[].birthDate` | `regex` ngày giờ ISO UTC | `"2010-09-07T00:00:00.000Z"` | như trên | Định dạng là câu hỏi requirement (LCDC-01) |
| `$.pets[].visits[].date` | `regex` ngày | `"2013-01-01"` | như trên | Chỉ có ngày |

- Tương tác "owner không tồn tại" của lần thăm dò: trạng thái 200, không thân; `requireObject` của `client.js` ném `ApiError` có `status` = `null`. Đồ án hỏi lại trước khi chốt (CDC-07); thân rỗng ghim bằng header `Content-Length` (CDC-06, CC-13).

## Nguồn

- Khung theo `template-casebook-database-sql.md` của kit (một file mỗi feature, nhãn cổng máy đọc).
- Mục tương tác, state: O tài liệu Pact "Consumer Tests", "Provider states" ([sources-core.md](sources-core.md) mục 2.15).
- NC, RS, ví dụ: lần thăm dò của topic 2026-12-24 (K); quyết định chủ kit 45.
- Mục 7, ghim thân rỗng ở ví dụ: bài học đồ án C ([sources-core.md](sources-core.md) mục 2.16; bài học 6, 9, 13).
