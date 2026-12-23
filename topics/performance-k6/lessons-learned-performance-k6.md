# Bài học riêng kiểm thử hiệu năng (lessons-learned-performance-k6)

Các sự cố đã xảy ra ở đồ án thật mà bài học chỉ đúng với kiểm thử hiệu năng và đo thời gian chạy dài, mỗi sự cố một mã `LPF-nn`.

- **Số mục**: 5 (`LPF-01` → `LPF-05`), theo ngày xảy ra
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Topic nền**: không có
- **Dùng khi**: qa-reviewer, test-design, script-gen-k6, executor-k6 đọc trước khi làm

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước"; mã `LPF-nn` theo ngày xảy ra, cấp lúc đưa bài học về kit (luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9).
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn`, `PF-nn` ở [rules-performance-k6.md](rules-performance-k6.md)); "chưa" là bài học chưa thành quy tắc.
- Sự cố thật đã có mã ở core không cấp mã mới; mục 2 trỏ mã cũ.
- LPF-01, LPF-02 là sự cố đo độ trễ của đồ án chatbot (nguồn B), đúng với mọi lần đo hiệu năng; LPF-03 → LPF-05 từ đồ án hiệu năng đầu tiên dựng từ kit (nguồn H).

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|
| LPF-01 | 2026-12-08 | Bật GPU tích hợp cho runtime của model (đồ án chatbot) | Đề xuất đổi cấu hình runtime | Cùng model, p50 đổi từ 68,5–76,4 giây xuống 12,3–18,2 giây: cấu hình runtime là một phần của môi trường | Ghi cấu hình vào thiết kế; kiểm cấu hình trước mỗi lần đo | Mỗi lần chạy ghi cấu hình runtime; chỉ so hai lần khi dấu vân tay môi trường khớp (PF-07) |
| LPF-02 | 2026-12-09 | Chạy đo dài ở chế độ nền (đồ án chatbot) | Khởi động lần chạy baseline | Lệnh chạy nền bị dừng 2 lần vì máy thiếu RAM | Chỉ giữ các model cần trong bộ nhớ; runner chạy tiếp được | Năng lực máy chạy đo (RAM, CPU) là điều kiện vào của lần chạy dài; runner có chạy tiếp được không (PF-09, PF-10) |
| LPF-03 | 2026-12-23 | Viết `nfr.csv` của feature đầu tiên | Chép khuôn của tooling: một dòng NFR cho nhiều hình tải | `build-slo` gộp mọi lần hợp lệ của một NFR: một lần stress hỏng làm kết luận ở tải mong đợi thành "chưa kết luận" | project-manager chấm Nghiêm trọng ở lượt soát kickoff; tách mỗi hình một nhóm NFR, ca đối chứng theo hình | Mỗi dòng NFR đã duyệt chấm một hình; mỗi hình có ca đối chứng và số lần riêng (PF-16) |
| LPF-04 | 2026-12-23 | Tính `maxVUs`, `preAllocatedVUs` cho stress, spike | Đặt `maxVUs` "dư" và cấp trước theo W của tải mong đợi | Stress chỉ chịu iteration 5–6 s trong khi ngưỡng của hình là 10 s; spike bỏ iteration ở 3 / 3 lần, số bị bỏ gần bằng số VU k6 khởi tạo giữa chừng, không tách được hệ thống chậm với cấp VU muộn | qa-reviewer bắt phần `maxVUs` trước lần chạy; phần spike chỉ ghi được là quan sát | `maxVUs`, `preAllocatedVUs` tính bằng nhịp đỉnh × W ở ngưỡng NFR của chính hình đó, kèm RAM ước của k6 (CK-PF-18) |
| LPF-05 | 2026-12-23 | Lập kịch bản trên hệ thống tự xoá dữ liệu khi chạm trần | Mô hình tải không có dòng cho trần dữ liệu | Bảng chạm trần 5 000 dòng giữa lần chạy (soak giây 500, stress giây 143, spike giây 120): phần sau của lần chạy đo hệ thống ở trạng thái khác | Hai lượt soát phát hiện muộn; người duyệt chấp nhận, ghi giới hạn ở báo cáo | Mỗi kịch bản ghi thời điểm chạm trần dữ liệu; chạm giữa lần chạy thì hỏi "nạp trước hay chấp nhận" (CK-PF-18) |

## 2. Bài học đã có mã, áp cho topic này

| Mã | Nội dung | Áp ở topic này |
|---|---|---|
| LC-02 | Kết luận "nhanh 18 lần" từ một lần đo | ≥ 3 lần mỗi kết luận (PF-04) |
| LC-05 | Đo thời gian cả test thay vì đúng bước mà ngưỡng áp vào | Threshold theo tag của từng request (PF-05) |
| LC-15 | Lần chạy thử đè kết quả thật | `--draft` ra thư mục nháp, chỉ executor-k6 chạy `--official` |
| LC-19 | Severity bị hạ vì là hệ thống demo | Severity theo khung PF-11, không hạ vì hệ thống mẫu |
| LC-22 | Đo độ trễ với đầu vào không đại diện | Payload cỡ thật, dữ liệu theo phân bố (PF-03) |
| LC-23 | Bộ nhớ đệm làm số đo độ trễ lạc quan | Đầu vào khác nhau, số chứng minh (PF-03) |

## 3. Chi tiết

### LPF-01. Cấu hình runtime đổi số đo nhiều lần

- **Chuyện xảy ra**: trong lúc đo độ trễ, bật GPU tích hợp cho runtime của model (một biến môi trường) đưa p50 của cùng model từ 68,5–76,4 giây xuống 12,3–18,2 giây. Không có thay đổi nào ở sản phẩm.
- **Phát hiện**: so số đo trước và sau khi đổi cấu hình.
- **Xử lý**: cấu hình runtime ghi vào thiết kế đo; kiểm cấu hình trước mỗi lần đo.
- **Bài học**: biến môi trường, cấu hình runtime, giới hạn container là một phần của môi trường; hai lần chạy khác cấu hình là hai môi trường, không so trực tiếp.
- **Quy tắc liên quan**: PF-07; C-07
- **Nguồn**: B ai-log #9

### LPF-02. Lần chạy dài bị dừng vì máy chạy đo thiếu RAM

- **Chuyện xảy ra**: lệnh chạy baseline dài ở chế độ nền bị hệ điều hành dừng 2 lần vì máy thiếu RAM.
- **Phát hiện**: lần chạy không ra kết quả, log dừng giữa chừng.
- **Xử lý**: giảm thứ giữ trong bộ nhớ (chỉ các model cần); runner có chế độ chạy tiếp.
- **Bài học**: năng lực của máy chạy đo là điều kiện vào của lần chạy dài, kiểm ở pre-flight; số đo khi máy chạy đo thiếu tài nguyên là `generator-saturated` hay `env-issue`, không phải số đo của hệ thống.
- **Quy tắc liên quan**: PF-09, PF-10
- **Nguồn**: B `docs/quy-trinh-du-an.md` mục 8

### LPF-03. Một dòng NFR cho nhiều hình tải trộn kết luận

- **Chuyện xảy ra**: bản đầu của `nfr.csv` cho các dòng NFR `load_type` gồm nhiều hình, theo ví dụ một dòng nhiều hình (`load;soak`, `*`) của khuôn ở tooling mục 5. `build-slo` gộp mọi lần chạy hợp lệ theo NFR, nên một lần stress hỏng làm kết luận ở tải mong đợi thành "chưa kết luận", trái PF-04 (≥ 3 lần cùng kịch bản).
- **Phát hiện**: project-manager ở lượt soát kickoff (mức Nghiêm trọng) và qa-reviewer kế hoạch test, khi đọc `build-slo.mjs`.
- **Xử lý**: mỗi hình tải một nhóm dòng NFR; mỗi nhóm một ca đối chứng cùng hình (30 giây, nhịp nhỏ, làm chậm và làm lỗi cùng lúc).
- **Bài học**: kết luận theo NFR thì dòng NFR chấm một hình; ví dụ của khuôn được chép nguyên văn nên phải đúng với luật kết luận.
- **Quy tắc liên quan**: PF-16; PF-04, PF-05
- **Nguồn**: H ai-log #3; H bài học 1, 2

### LPF-04. Số VU tính theo tải mong đợi không đủ cho hình có đỉnh

- **Chuyện xảy ra**: `maxVUs` của stress đặt "dư" (5 lần cấp trước) chỉ chịu iteration 5–6 giây trong khi ngưỡng NFR của stress là 10 giây, nên lần chạy sẽ thành `load-not-delivered` trước khi đo tới ngưỡng. Ở spike, `preAllocatedVUs` 120 tính theo tải mong đợi: ba lần chạy bỏ 150, 229, 218 iteration, gần bằng số VU k6 khởi tạo giữa chừng (147, 217, 209) trong khi CPU của container k6 thấp.
- **Phát hiện**: qa-reviewer ở lượt soát thiết kế (phần `maxVUs`, trước lần chạy); phần spike lộ ở lần chạy chính thức.
- **Xử lý**: `maxVUs` tính lại theo W ở ngưỡng của hình; spike giữ cấu hình đã duyệt, kết cục ghi là quan sát "không giữ được nhịp", đo lại với VU cấp trước lớn hơn đưa vào "Cải tiến trong tương lai". RAM của k6 đo được khoảng 0,75 MiB mỗi VU.
- **Bài học**: với executor arrival-rate, `preAllocatedVUs` và `maxVUs` của hình có đỉnh tính bằng nhịp đỉnh × W ở ngưỡng NFR của chính hình đó; không thì không tách được "hệ thống chậm" với "k6 cấp VU muộn".
- **Quy tắc liên quan**: PF-01, PF-09; CK-PF-18
- **Nguồn**: H bài học 4, 15

### LPF-05. Dữ liệu chạm trần giữa lần chạy

- **Chuyện xảy ra**: hệ thống tự xoá dữ liệu để giữ 5 000 dòng. Load 5 phút không chạm trần, nhưng soak chạm ở giây 500, stress ở giây 143, spike ở giây 120: phần sau của các lần chạy đó đo hệ thống có câu xoá chạy sau mỗi lần ghi.
- **Phát hiện**: lượt soát thiết kế test và lượt soát kịch bản, sau khi mô hình tải đã viết; khung mô hình tải không có dòng cho việc này.
- **Xử lý**: thêm giây chạm trần cho từng kịch bản; người duyệt chấp nhận chạm trần ở stress, spike, ghi giới hạn ở báo cáo; nạp trước dữ liệu đưa vào "Cải tiến trong tương lai".
- **Bài học**: hệ thống có trần dữ liệu thì mỗi kịch bản ghi thời điểm chạm trần; chạm giữa lần chạy là câu hỏi cho người duyệt (nạp trước hay chấp nhận), không để lộ ở lượt soát sau.
- **Quy tắc liên quan**: PF-12; CK-PF-18
- **Nguồn**: H bài học 5

## Nguồn

- Mục 1, 3: nguồn B ([sources-core.md](sources-core.md) mục 1), viết gọn; hai sự cố đề xuất thứ ba và thứ tư của hướng dẫn QA v0.2 mục 4.4 (bản lưu ở `reviews/`, chỉ ở kit) nhận mã chính thức LPF-01, LPF-02; hai sự cố đề xuất đầu đã ở core (LC-22, LC-23, theo G-08).
- Mục 2: [lessons-learned-core.md](lessons-learned-core.md), chọn theo hướng dẫn QA v0.2 mục 4.4.
- LPF-03 → LPF-05: nguồn H ([sources-core.md](sources-core.md) mục 1, 2.12), viết gọn; hiệu lực của phần thêm là Khuyến nghị.
