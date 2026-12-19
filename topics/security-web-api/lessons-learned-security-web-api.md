# Bài học riêng kiểm thử bảo mật web và API (lessons-learned-security-web-api)

Các sự cố đã xảy ra ở đồ án thật mà bài học chỉ đúng với kiểm thử bảo mật web và API, mỗi sự cố một mã `LSEC-nn`.

- **Số mục**: 3 (`LSEC-01` → `LSEC-03`), theo ngày xảy ra
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Topic nền**: [lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md), đọc trước file này
- **Dùng khi**: qa-reviewer, test-design, executor-zap, script-gen-playwright đọc trước khi làm

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước"; mã `LSEC-nn` theo ngày xảy ra, cấp lúc đưa bài học về kit (luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9).
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn`, `PW-nn`, `SEC-nn` ở [rules-security-web-api.md](rules-security-web-api.md)); "chưa" là bài học chưa thành quy tắc.
- Sự cố thật đã có mã ở core hay topic nền không cấp mã mới; mục 2 trỏ mã cũ.

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|
| LSEC-01 | 2026-12-19 | Dựng bước 0 từ code mẫu của kit | Copy code mẫu của topic | Spec mẫu và danh sách lỗ hổng đã biết của code mẫu mang sẵn kết luận về lỗ hổng của chính hệ thống được test: oracle không còn độc lập | Đồ án xoá spec mẫu, làm rỗng danh sách trước khi thiết kế test; kit làm code mẫu trung tính | Code mẫu, tài liệu copy sang đồ án: không chứa kết luận nào về hệ thống được test (SEC-15) |
| LSEC-02 | 2026-12-19 | Quét thụ động và test có chủ đích cùng feature | Chạy quét thụ động chính thức, phân loại cảnh báo | Luật lộ lỗi ứng dụng của máy quét báo đạt, trong khi một endpoint trả trang lỗi có stack trace; chỉ test có chủ đích bắt được | Bug ghi từ test có chủ đích; triage ghi âm tính giả của lần quét | Kết luận "máy quét không báo": không phải bằng chứng không có lỗi; TC có lớp không 5xx, không stack trace (SEC-05, SEC-06) |
| LSEC-03 | 2026-12-19 | Quét thụ động chính thức | Chạy spider của baseline | Spider đi theo `robots.txt` vào khu vực chứa lời giải của ứng dụng huấn luyện và mở file ở đó | Review executor-zap phát hiện; ghi ở review | Lần quét thử: đọc danh sách URL, thêm dòng `OUTOFSCOPE` trước lần quét chính thức (SEC-05, SEC-15) |

## 2. Bài học đã có mã, áp cho topic này

| Mã | Nội dung | Áp ở topic này |
|---|---|---|
| LC-03 | AI bỏ sót lỗ hổng bảo mật ở lượt đầu, chỉ lộ khi review lại | Ma trận phân quyền đủ trục (SEC-07); review sau mỗi bước |
| LC-09 | Lỗi lộ dữ liệu chỉ được thử chiều đọc | Ma trận có chiều ghi, xoá và chiều ngược lại (SEC-07) |
| LC-13 | Không gian nhỏ mà chọn tay vài trường hợp | Ma trận nhỏ chạy hết bằng script (SEC-07) |
| LC-19 | Severity bị hạ vì là hệ thống demo | Không hạ severity vì là ứng dụng huấn luyện (SEC-09, SEC-15) |
| LPW-11 | Thử trường định danh trên dữ liệu người khác ở hệ thống dùng chung | Chỉ trên hệ thống cục bộ của RoE, tài khoản test tự tạo (SEC-01, SEC-07) |
| LPW-12 | Request thật sự gửi đi khác tham số truyền vào | Payload kiểm ở request thật (PW-13, SEC-03) |

## 3. Chi tiết

### LSEC-01. Code mẫu mang kết luận về hệ thống được test

- **Chuyện xảy ra**: code mẫu của topic có spec mẫu cho hệ thống mẫu và danh sách lỗ hổng đã biết ghi sẵn ba lỗ hổng "đã quan sát" trên đúng phiên bản đó. Đồ án dùng chính hệ thống đó nên expected và danh sách bug đã có từ trước khi thiết kế test.
- **Phát hiện**: AI tự ghi ở ai-log khi mở đồ án (rủi ro biết sẵn lời giải của ứng dụng huấn luyện).
- **Xử lý**: đồ án xoá spec mẫu, làm rỗng danh sách lỗ hổng đã biết; expected chỉ lấy từ câu yêu cầu bảo mật đã duyệt.
- **Bài học**: kiểm thử hộp đen cần code mẫu trung tính; kit chỉ đưa khung (ba lớp oracle, danh sách rỗng), không đưa kết luận về một hệ thống.
- **Quy tắc liên quan**: SEC-15; C-09
- **Nguồn**: S ai-log #3; S bài học 1

### LSEC-02. Quét thụ động báo đạt cho lỗi mà test có chủ đích bắt được

- **Chuyện xảy ra**: lần quét thụ động chính thức báo đạt luật lộ lỗi ứng dụng (luật 90022 của ZAP), trong khi một endpoint trả trang lỗi kèm stack trace khi nhận token sai dạng; lỗi này do test Playwright có chủ đích bắt.
- **Phát hiện**: triage của bước 4 so kết quả quét với kết quả test.
- **Xử lý**: bug ghi từ test có chủ đích; mục "Quét" của triage ghi âm tính giả của luật.
- **Bài học**: máy quét thụ động chỉ thấy trang mà spider đi tới, với request hợp lệ; "không cảnh báo" không chứng minh không có lỗi. Lớp "không 5xx, không stack trace" ở mọi TC phân quyền rẻ và bắt được loại lỗi này.
- **Quy tắc liên quan**: SEC-05, SEC-06
- **Nguồn**: S triage mục "Quét"; S bài học 10

### LSEC-03. Spider đi theo `robots.txt` vào khu vực lời giải

- **Chuyện xảy ra**: spider của baseline đọc `robots.txt`, đi vào đường dẫn được liệt kê ở đó và mở các file trong khu vực chứa lời giải thử thách của ứng dụng huấn luyện; danh sách URL của báo cáo quét có các file đó.
- **Phát hiện**: review executor-zap (Lớn), đối chiếu danh sách URL với SEC-15.
- **Xử lý**: ghi ở review; nội dung các file không dùng làm oracle.
- **Bài học**: phạm vi của spider không phải phạm vi của RoE; lần quét thử là lúc đọc danh sách URL và chặn khu vực ngoài phạm vi bằng dòng `OUTOFSCOPE` có lý do và người duyệt.
- **Quy tắc liên quan**: SEC-05, SEC-15
- **Nguồn**: S review executor-zap D1; S bài học 9

## Nguồn

- Mục 1, 3: nguồn S ([sources-core.md](sources-core.md) mục 1, 2.10): ai-log, triage, biên bản review của đồ án, viết gọn; tên feature, endpoint và chi tiết lỗ hổng của hệ thống được test không ghi vào kit.
- Mục 2: [lessons-learned-core.md](lessons-learned-core.md), [lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md); chọn theo hướng dẫn QA v0.2 mục 3.4 (bản lưu ở `reviews/`, chỉ ở kit).
- Ba sự cố đề xuất ở hướng dẫn QA v0.2 mục 3.4 không cấp mã ở đây: token suy ra không che đã có ở PW-26 và SEC-08; danh sách OWASP điền từ trí nhớ đã thành LC-20 ở core; phép đo trùng điểm mù xảy ra ở đồ án chatbot (nguồn B), ý đã vào SEC-06, mã bài học đặt ở topic `ai-chatbot-llm`.
