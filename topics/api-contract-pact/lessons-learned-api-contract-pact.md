# Bài học riêng kiểm thử hợp đồng (lessons-learned-api-contract-pact)

Các sự cố đã xảy ra mà bài học chỉ đúng với kiểm thử hợp đồng bằng Pact và phần chịu lỗi bằng Toxiproxy, mỗi sự cố một mã `LCDC-nn`.

- **Số mục**: 17 (`LCDC-01` → `LCDC-17`), theo ngày xảy ra
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Topic nền**: không có
- **Dùng khi**: qa-reviewer, test-design, script-gen-pact, executor-pact đọc trước khi làm

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước"; mã `LCDC-nn` theo ngày xảy ra, cấp lúc đưa bài học về kit (luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9).
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn`, `CDC-nn` ở [rules-api-contract-pact.md](rules-api-contract-pact.md)); "chưa" là bài học chưa thành quy tắc.
- Sự cố thật đã có mã ở core hay ở topic khác không cấp mã mới; mục 2 trỏ mã cũ.
- LCDC-01 → LCDC-08 là sự cố gặp thật trong lần thăm dò của topic, LCDC-09 → LCDC-12 trong lần chạy thử code mẫu (cùng 2026-12-24), trước đồ án thật; LCDC-13 → LCDC-17 từ đồ án đầu tiên dựng từ topic này (nguồn C, [sources-core.md](sources-core.md) mục 2.16), hiệu lực Khuyến nghị.
- Bẫy chưa xảy ra không thành bài học, nằm ở quy tắc và ở [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 6.2.

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|
| LCDC-01 | 2026-12-24 | Viết pact đầu tiên theo kế hoạch đồ án | Pact đòi 404 cho owner không tồn tại, `birthDate` dạng `yyyy-MM-dd` | Verify trên provider thật đỏ cả hai tương tác: 200 thân rỗng, `birthDate` ngày giờ UTC | Đối chiếu bằng request trực tiếp; chuyển hai điểm thành câu hỏi requirement | Hợp đồng có dựa trên giả định chưa quan sát, chưa hỏi không (CDC-07) |
| LCDC-02 | 2026-12-24 | Healthcheck của broker trong compose | Gọi `localhost` trong container | Container `unhealthy` liên tục dù từ máy gọi được 200; `compose up --wait` dừng | Đọc log healthcheck; đổi sang `127.0.0.1` | Healthcheck trong container gọi `127.0.0.1` không (CDC-04) |
| LCDC-03 | 2026-12-24 | Verify sau khi publish pact của đối chứng âm | Selector `{ latest: true }` | Lần verify thường cũng verify pact của nhánh NC và đỏ | Đọc danh sách pact được verify; đổi selector theo nhánh | Selector có `latest` trơn không; broker của lần chính thức có sạch không (CDC-11) |
| LCDC-04 | 2026-12-24 | Chạy lại consumer test sau khi sửa tương tác | Để nguyên thư mục `pacts/` | Pact JS gộp vào file có sẵn: tương tác cũ vẫn còn, cảnh báo nâng phiên bản đặc tả | Đọc file pact; xoá `pacts/` trước mỗi lần chạy | Script có xoá `pacts/` trước phần consumer không (CDC-11) |
| LCDC-05 | 2026-12-24 | Chạy consumer test bằng `node --test tests/consumer/` | Truyền thư mục cho `node --test` | Node 26 báo "1 test fail" (không tìm thấy module), không báo sai cách gọi; test thật không chạy | Đọc dòng lỗi; dùng glob trong dấu nháy | Số test thu có > 0 và khớp không (CDC-19) |
| LCDC-06 | 2026-12-24 | RS-6 mở circuit breaker | Đếm số lời gọi tới lúc mở từ lúc bắt đầu kịch bản | Bộ đếm đã có 16 lời gọi, 5 lỗi từ RS-2 → RS-4; số tới lúc mở khác cửa sổ 100 | Đọc `/actuator/circuitbreakers`; tính trên chênh lệch | RS-6 chạy trên gateway vừa restart hay có số trước / sau không (CDC-17) |
| LCDC-07 | 2026-12-24 | Đổi đường gateway → service về đường thẳng | Chờ Eureka báo instance mới `UP` | Gateway còn danh sách cũ: các lời gọi đầu trả 500 trong khoảng 40 giây | Đo độ trễ tới khi khớp đường mới | Script đổi đường có chứng minh gateway đi đường mới không (CDC-16) |
| LCDC-08 | 2026-12-24 | Thử NC-5 "phiên bản consumer mới chưa verify" | Publish phiên bản mới cùng nội dung pact | `can-i-deploy` mã thoát 0: broker cho phiên bản mới kế thừa kết quả verify của cùng nội dung | Đọc lại thiết kế NC-5; đổi nội dung pact | NC-5 có đổi nội dung pact không (CDC-14) |
| LCDC-09 | 2026-12-24 | Lần chạy thử code mẫu trên broker vừa dựng | Kiểm "broker sạch" bằng danh sách pacticipant | Ảnh broker tự nạp dữ liệu mẫu (pacticipant "Example App", "Example API") nên broker mới dựng không bao giờ rỗng | Đọc danh sách pacticipant; tắt dữ liệu mẫu, `run_tests.mjs` tạo môi trường `production` | Compose có `PACT_BROKER_SEED_EXAMPLE_DATA=false` không; môi trường của `can-i-deploy` có không (CDC-04) |
| LCDC-10 | 2026-12-24 | Dựng broker và PostgreSQL bằng `up --wait` | Healthcheck PostgreSQL bằng `pg_isready` qua socket | Socket trả sẵn sàng trong lúc PostgreSQL còn khởi tạo; broker kết nối sớm và lỗi | Đổi healthcheck sang TCP `pg_isready -h 127.0.0.1` | Healthcheck của CSDL có đi qua TCP không (CDC-04) |
| LCDC-11 | 2026-12-24 | Publish kết quả verify của gateway lên nhánh `main` | Dùng cùng nhánh cho phiên bản provider và consumer | Gateway vừa là provider (cặp A) vừa là consumer (cặp B): phiên bản provider thành bản mới nhất của nhánh `main` và che pact cặp B | Đặt nhánh provider riêng `petclinic-4.2.0` | Nhánh provider có khác nhánh consumer không (CDC-12) |
| LCDC-12 | 2026-12-24 | Lần chạy thật với state handler trỏ URL hỏng | Tin rằng Verifier làm đỏ tương tác khi handler lỗi | Verifier vẫn cho tương tác đạt khi handler ném lỗi hay dựng state trả lỗi; chỉ guard của code mẫu bắt được | Bọc `stateHandlers` bằng `guardStates()`, lỗi dựng state thành `run-error`; CC-12 | Provider test có bọc guard không; hồ sơ có `state_error` không (CDC-09) |
| LCDC-13 | 2026-12-24 | Thêm provider mới cho feature của đồ án | Thêm provider vào `PROVIDER_SERVICE` theo tooling mục 6 | `run_tests.mjs` gọi `record-deployment` cho mọi provider ghim; trên broker sạch, provider mà feature đang chạy không có pact tới trả 404, lần chạy `run-error`; kết quả tùy thứ tự chạy các feature | Dựng lại bộ sạch đúng điều kiện CI trước khi đẩy; đồ án gỡ bộ mẫu | Script chỉ ghi nhận provider có pact trong lần chạy không; đã thử trên broker sạch chưa (CDC-13) |
| LCDC-14 | 2026-12-24 | Viết RS trên proxy `customers` | Dựa vào chứng minh đường của code mẫu | `routeProof()` chỉ chứng minh `VISITS-SERVICE` đi qua Toxiproxy; RS trên `customers` có thể đỏ như bug thật khi toxic không tác động | Test tự đọc Eureka, `todo` khi app không chỉ dưới tên `toxiproxy`; oracle có ngưỡng dưới | RS trên proxy khác có tự chứng minh đường không (CDC-16) |
| LCDC-15 | 2026-12-24 | Tương tác "200 không thân" | Chỉ ghim `status: 200` | Pact không so thân khi tương tác không khai báo thân: provider trả `{}` vẫn verify xanh, consumer nhận object rỗng; orchestrator bỏ sót, reviewer thấy bằng thử riêng | Ghim `Content-Length` khớp `^0$`; thân JSON `null` ghi giới hạn | Tương tác không thân có ghim thân rỗng không (CDC-06, CC-13) |
| LCDC-16 | 2026-12-24 | Job CI tải nguồn ghim | Một lần tải mỗi file | Máy chủ file thô trả 503 cho 3/25 file; job đỏ dù nguồn đúng, chạy lại thì xanh | Chạy lại job; code mẫu thử lại 5xx, 429 và lỗi mạng | Script tải có thử lại lỗi tạm không, có tách lỗi tạm với sai SHA-256 không (CDC-03) |
| LCDC-17 | 2026-12-24 | Xếp quan sát ngoài phạm vi khi đóng đợt | Ghi lỗi hiển thị của consumer vào "Cải tiến trong tương lai" | Lỗi có thể có (ngày lùi một ngày ở múi giờ âm) đọc như đề xuất; người đọc hiểu là không có vấn đề | Review đóng đợt gọi lại là ứng viên bug của đợt kiểm thử giao diện | Quan sát ngoài phạm vi có ở bảng "Ứng viên bug ngoài phạm vi" không, hay lẫn vào cải tiến |

## 2. Bài học đã có mã, áp cho topic này

| Mã | Nội dung | Áp ở topic này |
|---|---|---|
| LPW-08 | Oracle luôn đúng hay luôn sai mà không ai thấy | Mỗi verify xanh có NC đã đỏ đúng chỗ (CDC-14) |
| LC-15 | Lần chạy thử đè kết quả thật | `--draft` ra `test-results/contract-draft/`, chỉ executor-pact chạy `--official` (CDC-18) |
| LC-19 | Severity bị hạ vì là hệ thống demo | Severity theo C-16, không hạ vì hệ thống mẫu (CDC-20) |
| LC-21 | Phiên đứt giữa chừng, agent chưa ghi file nên mất công | Agent ghi file từng phần; lần chạy dài ghi kết quả theo phần |
| LDB-02 | Lần dựng trông như xong dù thiếu một phần | `stack.mjs up` kiểm healthy và digest từng container, không chỉ mã thoát của compose |

## 3. Chi tiết

### LCDC-01. Pact theo giả định của kế hoạch đỏ khi verify trên provider thật

- **Chuyện xảy ra**: bản pact đầu viết theo kế hoạch đồ án: owner không tồn tại trả 404, `birthDate` khớp `\d{4}-\d{2}-\d{2}`. Publish và verify trên gateway thật: tương tác owner không tồn tại nhận 200, `birthDate` là `2010-09-07T00:00:00.000Z`.
- **Phát hiện**: verify báo hai lỗi; request trực tiếp tới gateway và customers-service xác nhận (customers-service trả 200 thân `null`, gateway trả 200 thân rỗng).
- **Xử lý**: pact của lần thăm dò viết theo hành vi quan sát; hai điểm thành câu hỏi requirement cho đồ án.
- **Bài học**: kế hoạch viết trước khi quan sát hệ thống chứa giả định; hợp đồng chỉ chốt sau khi lệch giữa giả định và hành vi thật đã thành câu hỏi có câu trả lời.
- **Quy tắc liên quan**: CDC-07
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LCDC-02. Healthcheck `localhost` của broker báo hỏng dù broker chạy

- **Chuyện xảy ra**: healthcheck `wget -qO- http://localhost:9292/diagnostic/status/heartbeat` trong container broker báo `Connection refused` liên tục; container `unhealthy`, `compose up --wait` dừng sau 130 giây, trong khi từ máy gọi được 200.
- **Phát hiện**: đọc log healthcheck của container.
- **Xử lý**: đổi sang `127.0.0.1`; lần dựng sau healthy sau 48 giây.
- **Bài học**: trong container, `localhost` có thể phân giải sang IPv6 `::1` trong khi tiến trình chỉ nghe IPv4; healthcheck ghi địa chỉ IPv4.
- **Quy tắc liên quan**: CDC-04
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LCDC-03. Selector `latest` trơn verify pact của nhánh đối chứng âm

- **Chuyện xảy ra**: sau khi publish pact NC-3 lên nhánh riêng, lần verify thường dùng `consumerVersionSelectors: [{ latest: true }]` cũng verify pact NC-3 và đỏ.
- **Phát hiện**: danh sách pact trong log verify có phiên bản của nhánh NC.
- **Xử lý**: selector theo nhánh chính hay theo nhánh của NC; broker của lần chính thức dựng sạch.
- **Bài học**: `latest` trơn lấy pact mới nhất của mọi nhánh; tài liệu Pact cũng không khuyến nghị selector này.
- **Quy tắc liên quan**: CDC-11, CDC-04
- **Nguồn**: K lần thăm dò của topic 2026-12-24; O tài liệu Pact "Consumer Version Selectors"

### LCDC-04. File pact cũ gộp với lần chạy mới

- **Chuyện xảy ra**: chạy lại consumer test khi `pacts/` còn file của lần trước; Pact JS in cảnh báo file có sẵn là đặc tả cũ hơn sẽ được nâng, và giữ tương tác cũ trong file.
- **Phát hiện**: đọc file pact sau lần chạy.
- **Xử lý**: lần thăm dò xoá `pacts/` trước mỗi lần chạy consumer; code mẫu ghi pact vào thư mục riêng của mỗi lần chạy và so với tương tác đã khai báo.
- **Bài học**: file pact là kết quả tích luỹ nếu không xoá; tương tác đã bỏ khỏi test vẫn được publish và verify.
- **Quy tắc liên quan**: CDC-11
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LCDC-05. `node --test <thư mục>` báo một test hỏng thay vì báo sai cách gọi

- **Chuyện xảy ra**: trên Node 26.1.0, lệnh `node --test tests/consumer/` báo `Cannot find module` và đếm là 1 test fail; không test consumer nào chạy.
- **Phát hiện**: đọc dòng lỗi.
- **Xử lý**: dùng glob trong dấu nháy (`node --test "tests/consumer/*.test.js"`).
- **Bài học**: kết quả "1 fail" trông như test hỏng thật; script chạy test phải đếm test thu được và so với số mong đợi.
- **Quy tắc liên quan**: CDC-19; C-04
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LCDC-06. Bộ đếm circuit breaker cộng dồn từ kịch bản trước

- **Chuyện xảy ra**: RS-6 tắt proxy visits và gọi 100 lần; circuit `getOwnerDetails` mở với `bufferedCalls 100, failedCalls 89, notPermittedCalls 16`. Lúc bắt đầu RS-6 bộ đếm đã có 16 lời gọi, 5 lỗi từ RS-2 → RS-4.
- **Phát hiện**: đọc `/actuator/circuitbreakers` trước và sau.
- **Xử lý**: đồ án restart gateway trước RS-6 hay tính trên chênh lệch trước / sau.
- **Bài học**: trạng thái circuit breaker sống theo phiên của gateway; kịch bản dựa vào nó phải bắt đầu từ trạng thái đã biết.
- **Quy tắc liên quan**: CDC-17
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LCDC-07. Gateway còn dùng danh sách instance cũ sau khi đổi đường

- **Chuyện xảy ra**: đổi customers-service, visits-service về đăng ký thẳng và restart gateway; Eureka đã báo instance mới `UP`, nhưng các lời gọi đầu qua gateway trả 500 trong khoảng 40 giây.
- **Phát hiện**: lời gọi thử sau khi chờ Eureka.
- **Xử lý**: script đổi đường chờ tới khi gateway thật sự đi đường mới, chứng minh bằng độ trễ thử.
- **Bài học**: đăng ký ở Eureka và danh sách gateway đang dùng là hai trạng thái khác nhau; chờ cái đầu không đủ.
- **Quy tắc liên quan**: CDC-16
- **Nguồn**: K lần thăm dò của topic 2026-12-24

### LCDC-08. Phiên bản consumer mới cùng nội dung kế thừa kết quả verify

- **Chuyện xảy ra**: thử NC-5 bằng cách publish phiên bản `0.4.0-samecontent` cùng nội dung với phiên bản đã verify, không verify lại; `can-i-deploy` trả "Computer says yes", mã thoát 0. Phiên bản không tồn tại trả mã thoát 1.
- **Phát hiện**: NC-5 xanh khi kế hoạch chờ đỏ.
- **Xử lý**: NC-5 đổi nội dung pact; ghi đây là hành vi theo thiết kế của broker, không phải lỗi.
- **Bài học**: broker gắn kết quả verify với nội dung pact, không chỉ với số phiên bản; đối chứng âm về phiên bản phải đổi nội dung.
- **Quy tắc liên quan**: CDC-14
- **Nguồn**: K lần thăm dò của topic 2026-12-24 (hành vi quan sát trên Pact Broker 2.125.0)

### LCDC-09. Broker mới dựng đã có dữ liệu mẫu

- **Chuyện xảy ra**: lần chạy thử code mẫu kiểm broker sạch trước lần chính thức bằng danh sách pacticipant; broker vừa dựng với volume rỗng đã có "Example App", "Example API" và các môi trường mặc định.
- **Phát hiện**: kiểm "broker sạch" luôn báo lỗi trên bộ vừa dựng.
- **Xử lý**: compose đặt `PACT_BROKER_SEED_EXAMPLE_DATA=false`; vì môi trường `production` không còn có sẵn, `run_tests.mjs` tạo môi trường khi broker chưa có.
- **Bài học**: ảnh broker có thể tự nạp dữ liệu; "broker sạch" phải định nghĩa và kiểm được, và mọi thứ lần chạy cần (môi trường) do script tạo.
- **Quy tắc liên quan**: CDC-04
- **Nguồn**: K lần chạy thử code mẫu của topic 2026-12-24

### LCDC-10. Healthcheck qua socket báo PostgreSQL sẵn sàng khi còn khởi tạo

- **Chuyện xảy ra**: healthcheck `pg_isready` không có `-h` đi qua socket Unix; trong lúc khởi tạo lần đầu, PostgreSQL mở socket trước khi nhận kết nối TCP nên container báo healthy sớm, broker kết nối qua mạng và lỗi.
- **Phát hiện**: lỗi chạy đua lúc khởi tạo trong lần chạy thử code mẫu: container CSDL đã healthy mà broker chưa kết nối được.
- **Xử lý**: healthcheck `pg_isready -h 127.0.0.1` (qua TCP).
- **Bài học**: healthcheck phải đi đúng đường mà bên gọi dùng; kiểm qua đường khác có thể đạt sớm.
- **Quy tắc liên quan**: CDC-04
- **Nguồn**: K lần chạy thử code mẫu của topic 2026-12-24

### LCDC-11. Phiên bản provider trên nhánh của consumer che pact của chính dịch vụ đó

- **Chuyện xảy ra**: gateway là provider của cặp A và consumer của cặp B. Kết quả verify của gateway publish phiên bản provider lên nhánh `main`; phiên bản đó thành bản mới nhất của gateway trên `main`, nên pact cặp B (gateway là consumer) không còn được chọn theo nhánh.
- **Phát hiện**: pact cặp B không được chọn khi verify theo nhánh.
- **Xử lý**: phiên bản provider publish lên nhánh riêng `petclinic-4.2.0` (`QA_PROVIDER_BRANCH`).
- **Bài học**: broker gắn phiên bản và nhánh theo pacticipant, không theo vai; dịch vụ có hai vai cần nhánh tách cho vai provider.
- **Quy tắc liên quan**: CDC-12
- **Nguồn**: K lần chạy thử code mẫu của topic 2026-12-24

### LCDC-12. Verifier của Pact không làm đỏ tương tác khi state handler lỗi

- **Chuyện xảy ra**: vòng sửa sau soát cho state handler của provider test trỏ tới URL hỏng để thử gác mới; handler ném lỗi, nhưng Verifier vẫn báo tương tác đạt.
- **Phát hiện**: guard `guardStates()` mới thêm ghi `state_error`, lần chạy thành `run-error`; không có guard thì lần chạy đã `passed`.
- **Xử lý**: `stateHandlers` phải bọc bằng `guardStates()`; luật CC-12 của `check_contract.mjs` đòi guard; tài liệu sửa câu "lỗi state handler làm lần chạy `run-error`" thành cơ chế có thật.
- **Bài học**: lỗi dựng state không tự lộ qua kết quả verify; phải ghi riêng và chặn lần chạy, không tin vào hành vi mặc định của công cụ.
- **Quy tắc liên quan**: CDC-09
- **Nguồn**: K lần chạy thử code mẫu của topic 2026-12-24 (vòng sửa sau soát, `reviews/review-kit-v0.3-9a.md` R9A-13, chỉ ở kit)

### LCDC-13. `record-deployment` cho provider ngoài feature làm lần chạy hỏng trên broker sạch

- **Chuyện xảy ra**: đồ án thêm cặp mới tới `customers-service` cho feature của mình, nên thêm provider đó vào `PROVIDER_SERVICE` (tooling mục 6). `run_tests.mjs` gọi `record-deployment` cho mọi provider ghim, kể cả provider mà feature đang chạy không có pact tới.
- **Phát hiện**: trên broker vừa dựng sạch, lần nháp của bộ mẫu `example` (không có pact tới `customers-service`) thành `run-error` mã 3, `record-deployment` trả HTTP 404; trên broker đã có `customers-service` (sau lần nháp của feature kia) lại `passed`. CI chạy nháp mọi feature theo thứ tự tên trên broker sạch nên sẽ đỏ.
- **Xử lý**: đồ án gỡ bộ mẫu (tooling mục 6 cho phép). Code mẫu: `recordTargets()` chỉ trả provider ghim có pact trong lần chạy; ca đỏ FG-32.
- **Bài học**: bước ghi nhận lên broker lấy danh sách từ chính lần chạy, không từ cấu hình toàn đồ án; kết quả phụ thuộc thứ tự chạy là dấu hiệu trạng thái dùng chung bị rò.
- **Quy tắc liên quan**: CDC-13
- **Nguồn**: C bài học 1

### LCDC-14. Chứng minh đường của code mẫu chỉ phủ proxy `visits`

- **Chuyện xảy ra**: đồ án viết RS-5 (độ trễ trên proxy `customers`). `stack.mjs routeProof()` và `run_tests.mjs` chỉ chứng minh `VISITS-SERVICE` đi qua Toxiproxy (`RS.app` của `env.mjs` có một app).
- **Phát hiện**: lúc thiết kế RS-5, `routeVerdict()` của `lib/eureka.mjs` có mặc định `app = 'VISITS-SERVICE'`.
- **Xử lý**: test của đồ án đọc Eureka, `CUSTOMERS-SERVICE` phải `UP` chỉ dưới tên `toxiproxy`, không thì `todo` (không kết luận); oracle của RS-5 có ngưỡng dưới nên tự chứng minh toxic tác động. Kit: CDC-16 ghi RS trên proxy khác tự chứng minh đường; tổng quát hoá `routeProof()` hoãn ở BL-81 (chỉ ở kit).
- **Bài học**: một chốt chứng minh đường chỉ đúng cho đường nó kiểm; kịch bản trên đường khác phải tự mang bằng chứng.
- **Quy tắc liên quan**: CDC-16
- **Nguồn**: C bài học 3

### LCDC-15. Pact không so thân khi tương tác không khai báo thân

- **Chuyện xảy ra**: tương tác "owner không tồn tại, 200 không thân" chỉ ghim `status: 200`. Bộ mẫu `example` của code mẫu có cùng tương tác IA-02 với cùng lỗ hổng.
- **Phát hiện**: review bước 1 thử riêng một provider trả `{}`: verify vẫn xanh, trong khi `requireObject({})` của `client.js` không ném và trang hiện owner rỗng.
- **Xử lý**: ghim header `Content-Length` khớp `regex('^0$', '0')`; thân JSON `null` của cặp B không ghim được, ghi giới hạn và cho handler của state kiểm thân. Code mẫu: IA-02 của bộ mẫu ghim `Content-Length`; luật CC-13 của `check_contract.mjs` (ca đỏ FG-33; chạy trên bộ mẫu trước khi sửa báo đúng IA-02).
- **Bài học**: "không khai báo" trong Pact nghĩa là "không kiểm", không phải "phải trống"; điều kiện phủ định phải ghim bằng thứ Pact so được.
- **Quy tắc liên quan**: CDC-06
- **Nguồn**: C bài học 9

### LCDC-16. Máy chủ file thô trả 503 làm job CI đỏ

- **Chuyện xảy ra**: job dựng bộ của CI cho một commit chỉ đổi tài liệu đỏ ở bước tải nguồn: 3/25 file `HTTP 503` từ máy chủ file thô của GitHub; commit trước xanh với cùng nguồn; chạy lại job thì hết.
- **Phát hiện**: log CI `không tải được (HTTP 503)` ở ba file.
- **Xử lý**: code mẫu: `fetch_sources.mjs` thử lại lỗi 5xx, 429 và lỗi mạng, tổng 3 lần, giãn cách tăng dần hay theo `Retry-After`; lỗi 4xx khác và sai SHA-256 không thử lại (lần chạy thử của kit gặp 429 ở một file, lần thử lại đạt); tin nhắn in đủ hai giá trị SHA-256 (ca kiểm âm của bước 0 in hai giá trị cắt 12 ký tự trông giống nhau).
- **Bài học**: bước tải nguồn ghim chạy mỗi lần CI; lỗi tạm của máy chủ ngoài được thử lại, còn lỗi nội dung (SHA-256) dừng ngay.
- **Quy tắc liên quan**: CDC-03
- **Nguồn**: C bài học 8, 4

### LCDC-17. Quan sát ngoài phạm vi bị ghi như cải tiến

- **Chuyện xảy ra**: hàm định dạng ngày của consumer hiển thị lùi một ngày ở múi giờ âm với dữ liệu provider trả; đây là hiển thị, ngoài phạm vi hợp đồng, nhưng báo cáo ghi vào "Cải tiến trong tương lai" như một đề xuất. Một quan sát khác (gateway trả 500 khi customers-service trả 400) cùng dạng.
- **Phát hiện**: review đóng đợt.
- **Xử lý**: review và báo cáo gọi lại là ứng viên bug của đợt kiểm thử giao diện. Kit: mục 7 "Ứng viên bug ngoài phạm vi" của khung `contract-plan.md`, mục 10 của khung báo cáo hoàn tất; pipeline bước 1 ghi kiểm tra hiển thị của consumer không vào phần consumer.
- **Bài học**: phạm vi quyết định đợt có kiểm hay không, không quyết định hành vi có lỗi hay không; lỗi có thể có cần nhãn riêng để người đọc không hiểu là không có vấn đề.
- **Quy tắc liên quan**: chưa (khung báo cáo, khung kế hoạch hợp đồng)
- **Nguồn**: C bài học 13, 6

## Nguồn

- Mục 1, 3, LCDC-13 → LCDC-17: bài học đồ án C ([sources-core.md](sources-core.md) mục 2.16).
- Mục 1, 3, LCDC-01 → LCDC-12: lần thăm dò và lần chạy thử code mẫu của topic 2026-12-24 (K, ý của kit): Spring PetClinic Microservices 4.2.0, Pact JS 17.1.6, pact-cli 19.0.1, Pact Broker 2.125.0, Toxiproxy 2.13.0, Node 26.1.0 và Node 24.
- Mục 2: [lessons-learned-core.md](lessons-learned-core.md), `lessons-learned-web-api-playwright.md`, `lessons-learned-database-sql.md` của kit.
