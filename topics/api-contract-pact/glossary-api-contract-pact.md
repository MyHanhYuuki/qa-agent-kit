# Thuật ngữ kiểm thử hợp đồng bằng Pact (glossary-api-contract-pact)

Thuật ngữ riêng của topic `api-contract-pact`; thuật ngữ chung ở `glossary-core.md`.

- **Dùng khi**: gặp thuật ngữ lạ trong quy tắc, pipeline, checklist của topic
- **Nguồn**: trang chính thức ghi ở [sources-core.md](sources-core.md) mục 2.15; định nghĩa viết lại bằng lời của kit
- **Phiên bản công cụ**: Pact JS 17, Pact Broker 2.125, Toxiproxy 2.13 (bản ghim ở [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 1)

## Thuật ngữ

| Thuật ngữ | Nghĩa trong kit | Ví dụ trong topic |
|---|---|---|
| Kiểm thử hợp đồng do phía gọi API dẫn dắt (consumer-driven contract testing) | Bên gọi (consumer) ghi lại cách nó dùng bên được gọi (provider) thành hợp đồng; provider chứng minh đáp ứng hợp đồng đó. Mã quy tắc `CDC-nn` lấy từ tên này | Frontend ghi cách gọi gateway |
| Consumer | Bên gửi request và đọc response | `petclinic-web` (frontend), `api-gateway` ở cặp B |
| Provider | Bên nhận request và trả response | `api-gateway` ở cặp A; `customers-service`, `visits-service` ở cặp B |
| Pacticipant | Tên một bên (consumer hay provider) ở broker; giữ cố định giữa các lần chạy | `petclinic-web` |
| Cặp | Một consumer với một provider trong phạm vi; cặp A chạy code consumer thật, cặp B viết tay từ code nguồn | `contract-plan.md` mục 1 |
| Tương tác (interaction) | Một request mẫu và response mong đợi, kèm mô tả và state | `IA-01` chi tiết owner có lượt khám |
| File pact | File JSON Pact JS sinh khi consumer test chạy, chứa mọi tương tác của một cặp | `pacts/petclinic-web-api-gateway.json` |
| Mock server | Server giả do Pact dựng trong consumer test, trả response theo tương tác và báo request không khớp | URL `mock.url` trong test |
| Provider state | Trạng thái provider cần có trước tương tác (dữ liệu tồn tại, hành vi); consumer đặt tên bằng `given`, provider dựng bằng handler cùng tên | "owner 1 exists with a pet that has a visit" |
| State handler | Hàm phía provider verify dựng state trước tương tác; ở kit dựng hộp đen qua API công khai | `POST` lượt khám qua gateway |
| Matcher | Luật so khớp của Pact thay cho giá trị cứng: theo kiểu (`like`), mảng (`eachLike`), số nguyên (`integer`), biểu thức (`regex`) | `regex` cho `birthDate` |
| Nguyên tắc Postel | Bên gửi chặt, bên nhận rộng; trong Pact: consumer chỉ đòi trường nó đọc, provider thêm trường không làm vỡ hợp đồng | CDC-06 |
| Verify (provider verification) | Phát lại từng tương tác của pact vào provider thật, so response với matcher | `Verifier` của Pact JS |
| Pact Broker | Dịch vụ lưu pact, kết quả verify, phiên bản, nhánh, môi trường; ở kit là bản OSS chạy cục bộ | `127.0.0.1:9292` |
| Consumer version selector | Luật chọn pact để verify: theo nhánh chính, theo nhánh, theo phiên bản đang chạy ở môi trường | `{ mainBranch: true }` (CDC-11) |
| Ma trận (Pact Matrix) | Bảng phiên bản consumer × phiên bản provider × kết quả verify mà broker giữ | Nền của `can-i-deploy` |
| `record-deployment` | Lệnh (hay API HTTP của broker) ghi một phiên bản đang chạy ở một môi trường | Provider `4.2.0@f33b7363` ở `production` |
| `can-i-deploy` | Lệnh hỏi broker: phiên bản này đưa lên môi trường được không, theo ma trận; mã thoát 0 là được | NC-5 phải ra khác 0 |
| Kế thừa kết quả verify | Phiên bản consumer mới có nội dung pact giống phiên bản đã verify được tính là đã verify | LCDC-08 |
| Toxiproxy | Proxy TCP có API HTTP để chèn lỗi mạng vào một đường gọi | Proxy `visits` trước visits-service |
| Toxic | Một loại lỗi gắn vào proxy: `latency` (độ trễ), `timeout`, `reset_peer` (đóng kết nối kiểu TCP reset), `bandwidth`, tắt proxy (`enabled` = false) | RS-1 → RS-4 |
| Circuit breaker | Cơ chế ngừng gọi một dịch vụ đang lỗi nhiều và trả fallback ngay; trạng thái đóng, mở, nửa mở | `getOwnerDetails` của gateway |
| Time limiter | Giới hạn thời gian chờ một lời gọi trong circuit breaker; hết giờ thì tính lỗi và trả fallback | 10 s ở hệ thống mẫu |
| Fallback | Phản hồi thay thế khi lời gọi lỗi hay circuit mở | Danh sách lượt khám rỗng; 503 của `FallbackController` |
| Eureka | Dịch vụ đăng ký của hệ thống mẫu: service đăng ký tên máy, cổng; gateway tra danh sách để gọi | Đăng ký tên `toxiproxy` để đi qua proxy |
| RS-NC | Đối chứng âm của phần chịu lỗi: cùng toxic khi proxy không trên đường phải cho kết quả như nền | CDC-16 |
| Đối chứng âm (NC) | Thay đổi cố ý phá hợp đồng để chứng minh gác đỏ đúng chỗ | NC-1 → NC-5 |

## Nguồn

- Định nghĩa Pact, broker, selector, `can-i-deploy`: O tài liệu Pact; toxic: O README Toxiproxy; circuit breaker, time limiter: O tài liệu Resilience4j (đọc 2026-12-24, [sources-core.md](sources-core.md) mục 2.15).
- Ví dụ, kế thừa kết quả verify: lần thăm dò của topic 2026-12-24 (K).
