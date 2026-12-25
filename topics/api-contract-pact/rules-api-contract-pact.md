# Quy tắc riêng kiểm thử hợp đồng bằng Pact (rules-api-contract-pact)

Quy tắc riêng của kiểm thử hợp đồng bằng Pact và phần chịu lỗi bằng Toxiproxy, mỗi quy tắc một mã `CDC-nn`; đọc sau `rules-core.md`.

- **Áp dụng cho**: orchestrator, agent của topic `api-contract-pact`, người làm cùng
- **Mã**: `CDC-01` → `CDC-20`
- **Hiệu lực**: Bắt buộc hoặc Khuyến nghị (cách đọc ở [rules-core.md](rules-core.md) mục 1)
- **Topic nền**: không có; topic tự đủ
- **Khi trái quy tắc core**: quy tắc này thắng, lý do ghi trong khối

## 1. Cách đọc

- Khối `### CDC-nn. <tên>` có 5 nhãn như quy tắc core: **Quy tắc**, **Vì sao**, **Kiểm bằng**, **Hiệu lực**, **Nguồn** ([rules-core.md](rules-core.md) mục 1).
- Mã nguồn P, L, O, K ở [sources-core.md](sources-core.md) mục 1; trang chính thức của nguồn O (tài liệu Pact, README Toxiproxy, tài liệu Resilience4j, repo PetClinic) và ngày đọc ở [sources-core.md](sources-core.md) mục 2.15. "K lần thăm dò" là lần thử môi trường của topic ngày 2026-12-24.
- Topic chưa có đồ án thật (quyết định chủ kit 45: topic viết trước đồ án): phần lấy từ quyết định 45 và C-47 là Bắt buộc; phần từ nguồn O và lần thăm dò là Khuyến nghị tới khi đồ án dùng thật.
- Không lặp quy tắc core: chỗ đã có (C-02 test phải fail được, C-04 đối chiếu số test, C-09 oracle từ yêu cầu, C-47 đích được phép, C-48 không nới oracle, C-49 kết quả không tất định) thì khối ở đây trỏ mã và chỉ thêm phần riêng của kiểm thử hợp đồng.
- Mã theo luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9; tiền tố `CDC` (consumer-driven contract) chọn vì `CT-` trùng tên chứng chỉ ISTQB và tiền tố topic dài 2–3 chữ.
- Lệnh, tên file của code mẫu theo [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 2, 4, 5; luật `CC-0` → `CC-13` của `check_contract.mjs` và quy tắc mỗi luật gác ở tooling mục 4; cách một lần chạy có thể báo đạt sai và máy bắt từng cách: [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 6.2.

## 2. Đích, môi trường và nguồn

### CDC-01. Chỉ gửi request, lệnh Toxiproxy tới đích trong danh sách; ghi dữ liệu chỉ trên bộ dựng lại được
- **Quy tắc**:
  - Mọi request (consumer test tới mock server, verify, state handler, khám phá, RS) và mọi lệnh API của Toxiproxy chỉ tới URL có trong `qa-targets.json`; ngoài danh sách thì script từ chối, không hỏi lại, không đổi danh sách.
  - State handler và kịch bản chịu lỗi chỉ ghi dữ liệu, chèn lỗi trên bộ chạy cục bộ dựng lại được từ ảnh ghim; không bao giờ trên hệ thống thật hay dùng chung.
  - Mọi cổng của `docker-compose.yml` chỉ mở trên `127.0.0.1`; broker không mở ra ngoài máy.
- **Vì sao**: state handler ghi dữ liệu, toxic phá kết nối; chạy nhầm đích là tác động hệ thống không được phép (C-47).
- **Kiểm bằng**: máy: `run_tests.mjs` từ chối đích ngoài danh sách (mã 2); `stack.mjs up` kiểm cổng chỉ `127.0.0.1`; `scripts/check_target.mjs` trước công cụ khác; qa-reviewer CK-CDC-19.
- **Hiệu lực**: Bắt buộc
- **Nguồn**: C-47, C-45; quyết định chủ kit 45

### CDC-02. Ảnh ghim digest; cấu hình đọc từ file đã ghim, không tải lúc chạy; ghi môi trường vào mỗi lần chạy
- **Quy tắc**:
  - Mọi dịch vụ của bộ (config, discovery, service, gateway, broker, PostgreSQL của broker, Toxiproxy) chạy bằng ảnh có tag số bản và digest; `stack.mjs up` kiểm digest từng container.
  - config-server chạy profile `native` với file cấu hình tải theo commit và kiểm SHA-256; không để config-server clone repo cấu hình lúc khởi động.
  - Mỗi lần chạy chính thức ghi digest từng ảnh, phiên bản Pact JS và pact-cli, SHA-256 của nguồn consumer và cấu hình.
- **Vì sao**: compose gốc của hệ thống mẫu clone nhánh chính của repo cấu hình mỗi lần khởi động, nên cùng ảnh có thể chạy với cấu hình khác và cần mạng ngoài lúc chạy; kết quả không gắn môi trường thì không tái hiện được (C-05, C-08).
- **Kiểm bằng**: máy: `stack.mjs up`, `run_tests.mjs --official` (sai digest là `invalid-env`); qa-reviewer CK-CDC-19.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: K lần thăm dò 2026-12-24 (compose gốc, profile `native`); C-05, C-08

### CDC-03. Nguồn consumer và cấu hình tải theo URL ghim commit, kiểm SHA-256; không commit, không sửa bản tải về
- **Quy tắc**:
  - `sut/sources.json` ghi URL theo commit, SHA-256 của từng file (code consumer, file cấu hình); `fetch_sources.mjs` tải vào `sut/downloads/`, sai SHA-256 thì xoá file tạm và thoát 1.
  - File tải về không commit (hệ thống mẫu theo Apache-2.0; đồ án chỉ ghi URL, commit, SHA-256).
  - Đối chứng âm cần sửa code consumer thì sửa bản sao tạm, không sửa `sut/downloads/`.
- **Vì sao**: consumer test chạy chính file này; file đổi âm thầm là pact đổi mà không ai biết; bản tải về bị sửa làm mọi lần chạy sau đo trên consumer khác.
- **Kiểm bằng**: máy: `fetch_sources.mjs` (ca kiểm âm ở bước 0; `--check` trước mỗi lần chạy), `check_contract.mjs` CC-6; qa-reviewer CK-CDC-14, CK-CDC-19.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: K lần thăm dò 2026-12-24 (cách làm như Pagila của topic `database-sql`); O giấy phép Apache-2.0 của repo hệ thống mẫu

### CDC-04. Pact Broker OSS chạy cục bộ; broker sạch cho lần chính thức; không dùng dịch vụ trả phí
- **Quy tắc**:
  - Broker là ảnh `pactfoundation/pact-broker` ghim digest, chạy kèm PostgreSQL trong compose của đồ án, mật khẩu CSDL từ `QA_BROKER_DB_PASSWORD`; CI dùng broker tạm trên runner.
  - Broker dựng không có dữ liệu mẫu (`PACT_BROKER_SEED_EXAMPLE_DATA=false`); môi trường `production` do `run_tests.mjs` tạo khi chưa có (LCDC-09).
  - Lần chạy chính thức dựng lại bộ sạch (`stack.mjs up --fresh`) và kiểm broker chưa có pacticipant nào trước khi publish; không dùng PactFlow hay broker dùng chung.
  - Healthcheck của broker gọi `127.0.0.1`, không `localhost` (LCDC-02); healthcheck của PostgreSQL đi qua TCP (`pg_isready -h 127.0.0.1`), không qua socket (LCDC-10).
- **Vì sao**: `can-i-deploy` cần broker thật; broker mang pact, kết quả verify hay dữ liệu mẫu của lần trước thì kết luận lẫn giữa các lần (LCDC-03, LCDC-09).
- **Kiểm bằng**: máy: `run_tests.mjs --official` dựng bộ sạch, broker có pacticipant thì `invalid-env`; qa-reviewer CK-CDC-18.
- **Hiệu lực**: Bắt buộc cho broker OSS cục bộ (quyết định chủ kit 45); Khuyến nghị cho phần còn lại
- **Nguồn**: quyết định chủ kit 45; O README `pact-broker-docker`; K lần thăm dò 2026-12-24

## 3. Consumer test và hợp đồng

### CDC-05. Consumer test chạy code consumer thật; không tự viết file pact
- **Quy tắc**:
  - Cặp có code consumer chạy được trên Node (cặp A): test import hàm gọi HTTP của consumer (`request`, `requireObject`, `ApiError` từ `sut/downloads/vendor/client.js`) và gọi URL của mock server Pact; không gọi `fetch` trực tiếp, không chép lại hàm.
  - File pact chỉ do Pact JS sinh khi test chạy; không viết tay, không sửa file pact.
  - Runner là `node:test` (quyết định chủ kit 45).
- **Vì sao**: tài liệu Pact đòi consumer test đi qua code consumer thật; gọi thẳng `fetch` thì pact mô tả code test, đổi ở consumer không làm đỏ test nào.
- **Kiểm bằng**: máy: `check_contract.mjs` CC-0, CC-1, CC-2; qa-reviewer CK-CDC-09.
- **Hiệu lực**: Bắt buộc cho runner (quyết định chủ kit 45); Khuyến nghị cho phần còn lại
- **Nguồn**: O tài liệu Pact "Consumer Tests" (best practices); quyết định chủ kit 45; K lần thăm dò 2026-12-24

### CDC-06. Chỉ đòi trường consumer đọc; matcher theo kiểu, giá trị cố định chỉ khi consumer rẽ nhánh theo giá trị
- **Quy tắc**:
  - Mỗi trường của response có nguồn ở code consumer (file, dòng nơi đọc trường, vd template của trang); trường consumer không đọc thì không đưa vào hợp đồng.
  - Trường chỉ cần kiểu dùng matcher kiểu (`like`, `eachLike`, `integer`); `regex` chỉ khi consumer phụ thuộc định dạng; giá trị cố định chỉ khi giá trị đổi hành vi của consumer.
  - Mỗi tương tác một mô tả và một state; một test một tương tác.
  - Response không có thân vẫn ghim thân rỗng (header `Content-Length` khớp `regex('^0$', '0')`): Pact không so thân mà tương tác không khai báo, nên provider trả `{}` vẫn verify xanh. Thân không ghim được bằng matcher (JSON `null`) ghi lý do ở test và ở mục "Giới hạn đã biết" của `contract-plan.md`. (Khuyến nghị; C bài học 9, LCDC-15)
- **Vì sao**: hợp đồng chặt hơn cách consumer dùng làm đỏ giả khi provider đổi thứ consumer không đọc; lỏng hơn thì không bắt được đổi phá consumer.
- **Kiểm bằng**: máy: `check_contract.mjs` CC-13 (thân rỗng), CC-3 (chuỗi, số, `true` / `false` / `null` ngoài matcher, `equal()`, mảng literal, biến trơn, spread biến là lỗi). Giới hạn của máy kiểm tĩnh: không lần theo giá trị của biến; `includes()` vẫn được nhận; chuỗi đứng ngay trước dấu `:` của toán tử ba ngôi có thể bị đọc như khoá. Phần còn lại do qa-reviewer CK-CDC-01, CK-CDC-08.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Pact "Consumer Tests" (chỉ đưa dữ liệu consumer dùng; matcher vừa đủ chặt)

### CDC-07. Hợp đồng viết theo hành vi đã quan sát hay câu trả lời đã duyệt; lệch thành câu hỏi requirement
- **Quy tắc**:
  - Mã trạng thái, định dạng ngày, thân rỗng, thời gian chờ của tương tác lấy từ requirement hay câu trả lời `Qn` đã duyệt; chưa có thì ghi hành vi quan sát `O-xx` và hỏi trước HITL #1.
  - Consumer test viết theo câu trả lời đã chốt; trả lời "giữ hành vi hiện tại" thì pact theo hành vi quan sát, trả lời khác thì pact theo câu trả lời và verify đỏ là ứng viên bug.
  - Lệch giữa hai bên khi chưa có câu trả lời là `spec-gap`, không gán bug cho bên nào.
- **Vì sao**: ở lần thăm dò, pact viết theo giả định của kế hoạch (owner không tồn tại trả 404, `birthDate` chỉ ngày) đỏ khi verify trên provider thật; đó là câu hỏi requirement, không phải bug tự kết luận (LCDC-01).
- **Kiểm bằng**: qa-reviewer CK-CDC-02; HITL #1.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-09; K lần thăm dò 2026-12-24

### CDC-08. Cặp consumer không chạy được: viết tay từ code nguồn, mỗi tương tác ghi file và dòng, ghi rõ giới hạn
- **Quy tắc**:
  - Consumer không chạy được trên máy test (cặp B: gateway Java, máy không có JDK) thì QA đọc client và DTO của consumer rồi viết tương tác bằng Pact JS; mỗi tương tác có chú thích `file:dòng` của code Java ở commit ghim.
  - README, `contract-plan.md` và báo cáo hoàn tất ghi giới hạn: hợp đồng cặp B **mô tả** consumer, không do code consumer sinh; đổi ở consumer không tự làm đỏ test.
- **Vì sao**: người đọc thấy pact cặp B cùng dạng với cặp A sẽ tin bằng nhau nếu không ghi giới hạn.
- **Kiểm bằng**: máy: `check_contract.mjs` CC-0, CC-8 (dòng có trong file Java đã tải); qa-reviewer CK-CDC-05.
- **Hiệu lực**: Bắt buộc (quyết định chủ kit 45)
- **Nguồn**: quyết định chủ kit 45

### CDC-09. Mô tả tương tác duy nhất; state đặt tên theo trạng thái provider; mỗi state có handler cùng tên
- **Quy tắc**:
  - Mô tả (`uponReceiving`) duy nhất trong một cặp; state (`given`) mô tả dữ liệu hay hành vi của provider, không mô tả request hay consumer.
  - Mỗi `given(...)` có handler cùng tên ở provider verify.
  - `stateHandlers` bọc bằng `guardStates()` của `scripts/lib/contract.mjs`: handler ném lỗi hay dựng state trả lỗi thì guard ghi `state_error`, lần chạy là `run-error`, không chấm tương tác.
  - Verifier của Pact không làm đỏ tương tác khi handler của nó lỗi (LCDC-12); không có guard thì tương tác đạt trên dữ liệu chưa dựng.
- **Vì sao**: broker gộp tương tác theo mô tả và state, nên trùng mô tả làm mất test âm thầm; state không có handler thì verify chạy trên dữ liệu ngẫu nhiên.
- **Kiểm bằng**: máy: `check_contract.mjs` CC-4 (handler cùng tên), CC-12 (bọc `guardStates`); `run_tests.mjs` (`state_error` → `run-error`); qa-reviewer CK-CDC-04, CK-CDC-10.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Pact "Provider states", "Consumer Tests" (mô tả duy nhất); K lần chạy thử code mẫu 2026-12-24 (LCDC-12)

## 4. Provider verify, broker, phiên bản

### CDC-10. State handler dựng dữ liệu hộp đen qua API công khai; không sửa code provider
- **Quy tắc**:
  - Handler dựng trạng thái bằng API công khai của provider (vd `POST` lượt khám qua route của gateway); không sửa code, cấu hình hay CSDL của provider.
  - Dữ liệu seed chỉ dùng khi tên state nói rõ "seed"; dữ liệu handler tạo không tự dọn (CSDL trong bộ nhớ của hệ thống mẫu mất khi restart), nên lần chính thức chạy trên bộ vừa dựng lại.
  - Cặp A verify gateway thật (gateway gọi tiếp service thật); cặp B verify thẳng service.
- **Vì sao**: sửa provider để verify xanh là đo một hệ thống khác; seed không khớp state (owner 1 không có lượt khám ở hệ thống mẫu) làm verify đỏ vì dữ liệu.
- **Kiểm bằng**: qa-reviewer CK-CDC-10, CK-CDC-13.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Pact "Provider states", "Provider verification" (verify provider chạy cục bộ); K lần thăm dò 2026-12-24

### CDC-11. Selector theo nhánh hay môi trường; không dùng `latest` trơn; xoá pact cũ trước mỗi lần chạy consumer
- **Quy tắc**:
  - Verify chọn pact bằng `{ mainBranch: true }`, `{ branch: '<nhánh>' }` hay `{ deployedOrReleased: true }`; không `consumerVersionSelectors: [{ latest: true }]`.
  - Đối chứng âm publish lên nhánh riêng, không lên nhánh chính mà verify đọc.
  - Mỗi lần chạy ghi pact vào thư mục riêng và so pact với tương tác đã khai báo (`lib/pactfiles.mjs`); lần chính thức chép pact vào `pacts/`; hồ sơ lần nháp ở `test-results/contract-draft/<feature>/`.
- **Vì sao**: `latest` trơn lấy pact mới nhất của mọi nhánh nên verify cả pact của NC (LCDC-03); Pact JS gộp tương tác mới vào file pact có sẵn nên tương tác đã bỏ vẫn được publish (LCDC-04).
- **Kiểm bằng**: máy: `check_contract.mjs` CC-5; `run_tests.mjs` (pact thừa hay cũ hơn lần chạy là `run-error`); qa-reviewer CK-CDC-11.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Pact "Consumer Version Selectors"; K lần thăm dò 2026-12-24

### CDC-12. Phiên bản gắn commit hay digest, có nhánh; không dùng lại số phiên bản cho nội dung khác
- **Quy tắc**:
  - Consumer version của lần chính thức là SHA commit trên cây sạch, nhánh là nhánh git hiện tại; lần nháp là `<sha7>-draft.<UTC>` trên nhánh `draft`; publish luôn ghi nhánh.
  - Provider version là tag ảnh kèm 8 ký tự đầu của digest (vd `4.2.0@f33b7363`), trên nhánh riêng của provider (`petclinic-4.2.0`, biến `QA_PROVIDER_BRANCH`), khác nhánh của consumer.
  - Pacticipant vừa là provider vừa là consumer (gateway): phiên bản provider không publish lên nhánh của consumer, vì nó thành bản mới nhất của nhánh và che pact của vai consumer (LCDC-11).
  - Một số phiên bản chỉ cho một nội dung; nội dung pact đổi thì phiên bản đổi.
- **Vì sao**: tài liệu Pact đòi phiên bản là hay chứa commit và là duy nhất; số phiên bản dùng lại làm ma trận của broker chỉ sai phiên bản.
- **Kiểm bằng**: máy: `run_tests.mjs --official` (cây sạch, phiên bản = SHA; sai thì mã 2); qa-reviewer CK-CDC-12, CK-CDC-18.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Pact "Versioning in the Pact Broker"; K lần thăm dò và lần chạy thử code mẫu 2026-12-24

### CDC-13. Chỉ lần chính thức ghi kết quả verify; `record-deployment` trước `can-i-deploy`; `can-i-deploy` là kết luận
- **Quy tắc**:
  - Kết quả verify ghi vào broker (`publishVerificationResult`) ở lần chính thức; lần nháp không làm bẩn broker của lần chính thức (lần chính thức dựng broker sạch, CDC-04).
  - Provider được ghi là đang chạy ở môi trường (`record-deployment`) trước khi hỏi `can-i-deploy` cho consumer; chưa ghi thì `can-i-deploy` trả "No deployable version found", mã thoát 1. Chỉ ghi provider có pact trong lần chạy: broker sạch chưa biết provider mà feature không có pact tới, `record-deployment` của nó trả 404 (Khuyến nghị; C bài học 1, LCDC-13).
  - Script gọi publish, `record-deployment`, `can-i-deploy` qua API HTTP của broker (`scripts/lib/broker.mjs`); pact-cli ghim trong `package.json` chỉ để tra tay (`npx pact broker <lệnh>`).
  - Mọi provider mà pact của lần chạy khai báo phải được ghim (có trong bộ) và có dòng ma trận đã verify trong chính lần chạy; provider không ghim được báo trước khi publish. Thiếu một trong hai, hay đạt nhờ kết quả kế thừa từ lần khác, là `run-error` (LCDC-08).
  - Consumer test đỏ: kết cục `failed`, không publish, không verify, không `can-i-deploy`, không chạy phần negative; provider verify đỏ: không `record-deployment`, không `can-i-deploy`, không chạy phần negative. Bước bỏ qua ghi ở `steps.skipped`.
  - Provider đỏ vì bug đã duyệt ở HITL #3 thì NC của lần chạy đó là "không kết luận"; cách xử lý ở định nghĩa xong ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 11). (Khuyến nghị; C bài học 5)
  - `can-i-deploy` nói không với bản chính thức (mà không có lỗi trên) thì lần chạy `failed`.
- **Vì sao**: `can-i-deploy` đọc ma trận phiên bản × kết quả verify × môi trường; thiếu một phần thì kết luận sai hay không có kết luận.
- **Kiểm bằng**: máy: thứ tự và các kiểm của `run_tests.mjs` ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4); qa-reviewer CK-CDC-12, CK-CDC-18.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Pact "Can I Deploy", "Recording deployments and releases"; K lần thăm dò 2026-12-24

## 5. Đối chứng âm

### CDC-14. Mỗi đối chứng âm đỏ đúng chỗ; chạy riêng, nhánh riêng; NC-5 đổi nội dung pact
- **Quy tắc**:
  - NC-1 → NC-5 ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 4) mỗi ca chạy trong tiến trình con, chỉ đạt khi đỏ đúng tương tác và đúng đường mismatch ghi ở `contract-plan.md`; đỏ ở chỗ khác là `script-issue`.
  - Đối chứng âm xanh làm lần chạy `failed`.
  - NC-5 (phiên bản consumer mới chưa verify) phải đổi nội dung pact; phiên bản mới cùng nội dung kế thừa kết quả verify, `can-i-deploy` trả 0 (LCDC-08).
  - NC dùng nhánh, phiên bản riêng; sửa bản sao tạm của nguồn (CDC-03).
- **Vì sao**: verify xanh chỉ có nghĩa khi đã thấy nó đỏ với thay đổi phá hợp đồng (C-02); đỏ ở chỗ khác chứng minh một lỗi khác.
- **Kiểm bằng**: máy: `run_tests.mjs` phần negative (`lib/nc.mjs`: đỏ đúng chỗ, đúng số tương tác), `check_contract.mjs` CC-10; qa-reviewer CK-CDC-06, CK-CDC-14.
- **Hiệu lực**: Bắt buộc cho ý chung (C-02); Khuyến nghị cho cách làm
- **Nguồn**: C-02; K lần thăm dò 2026-12-24 (NC-1, NC-3, NC-5 đã thử)

## 6. Chịu lỗi

### CDC-15. Oracle chịu lỗi đọc từ code đã ghim và câu trả lời đã duyệt; N định trước, báo x/N
- **Quy tắc**:
  - Mỗi RS ghi oracle kèm nguồn: file và giá trị ở commit ghim (time limiter, fallback, cấu hình circuit breaker, timeout của consumer) hay câu trả lời `Qn`; không lấy kết quả của lần chạy hay lần thăm dò làm oracle.
  - Mỗi RS có N lời gọi định trước ở `contract-plan.md`; kết quả báo x/N; không chạy thêm để lấy lần đẹp (C-49).
  - RS không kết luận được (oracle chưa chốt, số đo nằm giữa hai ngưỡng) ghi "không kết luận" kèm lý do; lần chạy `incomplete`.
  - Không chạy tải: mỗi kịch bản vài lời gọi tuần tự.
- **Vì sao**: oracle lấy từ kết quả chạy thì RS luôn đạt; độ trễ, timeout dao động nên một lần đo không đủ.
- **Kiểm bằng**: máy: `check_contract.mjs` CC-7 (test chịu lỗi ghi x/N); qa-reviewer CK-CDC-07, CK-CDC-15.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-09, C-49; O tài liệu Resilience4j (giá trị mặc định của circuit breaker); K lần thăm dò 2026-12-24 (code PetClinic 4.2.0)

### CDC-16. Toxic chỉ tính khi proxy nằm trên đường gọi; gỡ mọi toxic ở cuối lần chạy
- **Quy tắc**:
  - Trước RS, script chứng minh gateway thật sự đi qua proxy (độ trễ thử có tác động), không chỉ chờ đăng ký ở Eureka; gateway giữ danh sách instance cũ một lúc sau khi đổi đường (LCDC-07).
  - Chứng minh đường của code mẫu (`stack.mjs routeProof()`) chỉ phủ proxy `visits`; RS trên proxy khác (vd `customers`) tự chứng minh đường trong test: app chỉ `UP` dưới tên `toxiproxy` ở Eureka (`routeVerdict` của `lib/eureka.mjs` với tham số `app`), không thì `todo` (không kết luận), hay oracle có ngưỡng chỉ đạt khi toxic tác động. (Khuyến nghị; C bài học 3, LCDC-14)
  - Feature có RS-NC: cùng toxic khi proxy không trên đường phải cho kết quả như nền.
  - Cuối lần chạy, kể cả khi lỗi, script gỡ mọi toxic và bật lại mọi proxy (API `POST /reset` của Toxiproxy); toxic còn sót làm lần chạy `invalid-env`.
- **Vì sao**: proxy không trên đường thì toxic không tác động và RS "đạt" vô nghĩa; toxic sót làm lần chạy sau đo trên đường đã bị phá.
- **Kiểm bằng**: máy: `stack.mjs up --via-proxy`, `run_tests.mjs` phần resilience; qa-reviewer CK-CDC-16.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O README Toxiproxy (toxic, `/reset`, tắt proxy bằng `enabled`); K lần thăm dò 2026-12-24

### CDC-17. Circuit breaker: đọc trạng thái trước và sau; bộ đếm không mang từ kịch bản trước
- **Quy tắc**:
  - RS dựa vào circuit breaker (RS-6) chạy trên gateway vừa restart, hay đọc `/actuator/circuitbreakers` trước và sau rồi tính trên phần chênh.
  - Báo `state`, `bufferedCalls`, `failedCalls`, `notPermittedCalls` trước / sau cùng x/N.
  - Oracle mở circuit lấy từ cấu hình của provider (hệ thống mẫu: `CircuitBreakerConfig.ofDefaults()`, cửa sổ đếm 100 lời gọi, tối thiểu 100, ngưỡng 50 %, mở 60 s).
- **Vì sao**: bộ đếm cộng dồn mọi lời gọi trong phiên gateway, nên số lời gọi tới lúc mở phụ thuộc kịch bản chạy trước (LCDC-06).
- **Kiểm bằng**: máy: `run_tests.mjs` phần resilience (đọc actuator trước và sau); qa-reviewer CK-CDC-15.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: O tài liệu Resilience4j "CircuitBreaker" (giá trị mặc định); K lần thăm dò 2026-12-24

## 7. Lần chạy chính thức và bug

### CDC-18. Lần chạy chính thức do script kiểm cổng, môi trường, broker; một lần, thứ tự cố định
- **Quy tắc**:
  - Chỉ executor-pact chạy `run_tests.mjs <feature> --official`; script kiểm nhãn `Chốt HITL #0`, `#1`, `#2`, digest, cây sạch, dựng broker sạch rồi mới chạy.
  - Thứ tự cố định: consumer → publish → verify → `record-deployment` → `can-i-deploy` → đối chứng âm → chịu lỗi ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4).
  - Một lần chính thức cho mỗi phiên bản code; mọi lần chính thức đều vào RTM.
- **Vì sao**: lần chính thức là bằng chứng của kết luận; cổng chưa chốt, broker bẩn hay chạy lại để lấy lần đẹp đều làm bằng chứng mất giá trị (C-48, C-49).
- **Kiểm bằng**: máy: `run_tests.mjs --official` (mã 2 khi cổng chưa mở, mã 3 khi môi trường sai); qa-reviewer CK-CDC-18.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-48, C-49; quy tắc cùng ý của topic `database-sql` (DB-20, không copy sang đồ án này); K lần thăm dò 2026-12-24

### CDC-19. Script chạy test kiểm số test thu được; lệnh `node --test` dùng glob trong dấu nháy
- **Quy tắc**:
  - `run_tests.mjs` đếm test thu được của từng phần, so với số báo; 0 test hay lệch là `run-error`.
  - Lệnh `node --test` nhận glob trong dấu nháy (`"tests/consumer/<feature>/*.pact.test.mjs"`), không nhận thư mục.
  - Script không gọi `process.exit()` ngay sau `fetch`; đặt `process.exitCode` để tiến trình tự thoát.
- **Vì sao**: trên Node 26, `node --test <thư mục>` báo "1 test fail" chứ không báo sai cách gọi (LCDC-05); không test nào chạy mà script thoát 0 là xanh giả (C-04).
- **Kiểm bằng**: máy: `run_tests.mjs` (`lib/record.mjs`), `check_contract.mjs` CC-9 (tên test có `TC-nnn`), CC-11 (`test.only`); qa-reviewer CK-CDC-17.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-04; K lần thăm dò 2026-12-24

### CDC-20. Bug hợp đồng kèm request tái hiện tối thiểu, phiên bản hai bên, bên chịu
- **Quy tắc**:
  - Bug ghi cặp, tương tác (`IA-nn`, `IB-nn`) hay kịch bản (`RS-n`), consumer version, provider version (tag + digest), SHA-256 nguồn consumer, đường mismatch của verify hay x/N.
  - Tái hiện bằng request viết tay khác code test, ≥ 2 lần, trên bộ vừa dựng lại; bằng chứng ở `evidence/bugs/<BUG>/`, chạy lại bằng `repro.mjs`.
  - Ghi bên chịu (consumer hay provider) theo câu trả lời requirement; chưa có câu trả lời thì là `spec-gap`.
  - Severity theo C-16, không hạ vì là hệ thống mẫu.
- **Vì sao**: verify đỏ chỉ nói hai bên lệch; người sửa cần biết lệch ở đâu, với phiên bản nào, bên nào phải đổi.
- **Kiểm bằng**: qa-reviewer CK-CDC-20; CK-DEF-03.
- **Hiệu lực**: Khuyến nghị
- **Nguồn**: C-16; K lần thăm dò 2026-12-24

## Đã bỏ

Chưa có quy tắc bỏ.

## Nguồn

- Quyết định chủ kit 45 (topic viết trước đồ án `qa-api-contract-testing-pact`; SUT PetClinic Microservices 4.2.0 qua ảnh Docker; Pact Broker OSS; `node:test`; cặp B viết tay; chịu lỗi bằng Toxiproxy).
- Tài liệu Pact, README Toxiproxy, tài liệu Resilience4j, repo PetClinic: nguồn O đọc 2026-12-24 ([sources-core.md](sources-core.md) mục 2.15).
- Hành vi của hệ thống mẫu, bẫy của Pact JS trên Node 26, Toxiproxy qua Eureka: lần thăm dò của topic 2026-12-24 (K, ý của kit).
- Hiệu lực: CDC-01 theo C-47; phần Bắt buộc của CDC-04, CDC-05, CDC-08 theo quyết định chủ kit 45; phần chung của CDC-14 theo C-02; còn lại Khuyến nghị tới khi đồ án thật dùng.
