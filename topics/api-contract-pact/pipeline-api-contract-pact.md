# Pipeline kiểm thử hợp đồng bằng Pact (pipeline-api-contract-pact)

Các bước, agent, cổng duyệt và điều kiện xong của pipeline kiểm thử hợp đồng bằng Pact, kèm phần chịu lỗi bằng Toxiproxy.

- **Agent tham gia**: test-design, test-impl, script-gen-pact, executor-pact, bug-reporter, qa-reviewer, project-manager + lệnh `/qa-orchestrator`
- **Bước**: `[0a]`, `[0]` → `[9]`; HITL #0 → #3, commit / push
- **Mã topic**: `CDC-nn` (quy tắc), `LCDC-nn` (bài học)
- **Tác động lên đích**: có (state handler ghi dữ liệu, toxic); đích chỉ cục bộ
- **Nguyên tắc chung**: [pipeline-principles-core.md](pipeline-principles-core.md)

## Quy ước

- Câu không gắn nhãn là quy tắc của kit đã chốt (quyết định chủ kit 45) hoặc luật chung của core; câu từ nguồn O hay ý của kit chưa chạy ở đồ án thật gắn nhãn cuối câu `(Khuyến nghị; <nguồn>)`.
- **Số bước** theo khung chung ([pipeline-principles-core.md](pipeline-principles-core.md) mục 10); topic không có bước phụ. Bước `[5]` là vòng sửa code test của script-gen-pact (không có healer).
- Lệnh, thư mục là của code mẫu ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 2, 3, 4). Hệ thống mẫu là Spring PetClinic Microservices 4.2.0 chạy bằng ảnh Docker ghim digest; tên dịch vụ, cổng, owner mẫu là "Ví dụ (PetClinic)".
- Topic không có topic nền: không copy Playwright, quy tắc `PW-nn` hay code mẫu web; quy tắc cần dùng đã viết lại trong `rules-api-contract-pact.md`.
- "Lần thăm dò" là lần thử môi trường của topic ngày 2026-12-24 (K, ý của kit): bộ PetClinic tối thiểu, Pact Broker, Toxiproxy trên một máy Windows có Docker Desktop.
- Mức phát hiện của review viết bằng chữ (Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ); severity của bug (Critical / High / Medium / Low) là thang khác.
- **Hình khối trong sơ đồ**: chữ nhật = agent, script, dịch vụ; bo tròn = qa-reviewer; hình thoi = cổng của người; lục giác = rẽ nhánh do orchestrator hay script quyết; hình bình hành = file, broker.

## 1. Tóm tắt; vai trò và mục tiêu của AI

Pipeline gồm agent `intake` ở `[0a]`, 5 agent theo bước (test-design, test-impl, script-gen-pact, executor-pact, bug-reporter), qa-reviewer soát sau mỗi bước, project-manager soát cấp dự án lúc mở đồ án và cuối đợt, và lệnh `/qa-orchestrator`; agent chỉ trao đổi qua file trong `qa-runs/<feature>/`.

Khác topic web ở sáu chỗ:

1. Test basis là hợp đồng giữa hai bên (consumer, provider) ghi ở `contract-plan.md`; mỗi tương tác `IA-nn`, `IB-nn` có nguồn ở code consumer (file, dòng) và câu trả lời đã duyệt (CDC-06, CDC-08).
2. Consumer test chạy chính code consumer đã tải theo commit ghim (cặp A); cặp B viết tay từ code Java, ghi rõ giới hạn (CDC-05, CDC-08).
3. Provider verify trên ảnh ghim digest, kết quả ghi vào Pact Broker cục bộ; `can-i-deploy` là kết luận về việc đưa phiên bản lên môi trường (CDC-11 → CDC-13).
4. Năm đối chứng âm `NC-1` → `NC-5` phải đỏ đúng chỗ trước khi tin cái xanh (CDC-14).
5. Phần chịu lỗi `RS-1` → `RS-6` đặt Toxiproxy trên đường gateway → service; oracle đọc từ code nguồn đã ghim, kết quả báo x/N (CDC-15 → CDC-17).
6. Không có trình duyệt, không có MCP: khám phá bằng request `GET` tới đích đã duyệt, đọc code nguồn đã tải.

### Vai trò và mục tiêu

Vai của AI: **QA tích hợp kiêm Automation Engineer** (nắm tài liệu Pact về consumer test, provider state, selector, `can-i-deploy`; tài liệu Toxiproxy và Resilience4j). Mục tiêu của một feature:

1. Hợp đồng có nguồn, kế hoạch hợp đồng đã duyệt, test case truy vết được tới AC và tương tác.
2. Pact sinh từ code consumer thật, verify đạt hay đỏ có lý do trên provider ghim digest; đối chứng âm đã đỏ đúng chỗ; kịch bản chịu lỗi có oracle từ code và x/N.
3. Kết luận từ một lần chạy chính thức hợp lệ (cổng đã chốt, broker sạch, toxic đã gỡ, hồ sơ đủ); bug tái hiện được bằng request tối thiểu.

Phạm vi: tương tác HTTP/JSON giữa frontend và gateway, giữa gateway và service; trạng thái provider; đường lỗi consumer xử lý thật; tương thích phiên bản qua broker; chịu lỗi của một đường gọi (độ trễ, mất kết nối, circuit breaker). Ngoài phạm vi: test chức năng sâu của provider, tải và hiệu năng, gRPC, message queue, dịch vụ trả phí (PactFlow), hệ thống thật hay dùng chung.

## 2. Sơ đồ luồng

### 2.1 Luồng chính

Sơ đồ cho thấy thứ tự bước, cổng của người và vòng sửa code test.

```mermaid
flowchart TD
    IN["[0a] intake"]
    H0{"HITL #0<br/>đích, bản ghim, cặp"}
    S0["[0] dựng dự án<br/>tải nguồn, dựng bộ"]
    TD["[1] test-design<br/>câu hỏi, tương tác nháp"]
    H1{"HITL #1<br/>câu trả lời, quy ước"}
    TI["[2] test-impl<br/>TC, contract-plan"]
    H2{"HITL #2<br/>TC, NC, RS, N"}
    SG["[3] script-gen-pact<br/>NC đỏ ở bản nháp"]
    LR{{"Luật trước lần<br/>chạy chính thức"}}
    EX["[4] executor-pact<br/>một lần chính thức"]
    FX["[5] script-gen-pact<br/>sửa code test"]
    H3{"HITL #3<br/>bug, spec-gap"}
    BR["[6] bug-reporter<br/>request tái hiện"]
    RT["[7] RTM"]
    RV(["[8] review cuối"])
    CM{"Commit / push"}
    IN --> H0
    H0 -- "duyệt" --> S0
    S0 --> TD --> H1 --> TI --> H2 --> SG --> LR
    LR -- "không còn Nghiêm trọng / Lớn" --> EX
    EX -. "script-issue" .-> FX
    FX -. "nháp lại" .-> EX
    EX -- "real-bug, spec-gap" --> H3 --> BR --> RT
    EX -- "không có bug" --> RT
    RT --> RV --> CM

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class IN,S0,TD,TI,SG,EX,FX,BR,RT,LR agent
    class RV review
    class H0,H1,H2,H3,CM human
```

Đọc sơ đồ:

- Không request nào tới hệ thống trước dòng `Chốt HITL #0` (C-47); `run_tests.mjs --official` kiểm lại ba nhãn `Chốt HITL #0`, `#1`, `#2` trước khi chạy (mục 5.1).
- Vòng sửa code test tối đa 2 vòng mỗi TC ([pipeline-principles-core.md](pipeline-principles-core.md) mục 12.4); qa-reviewer soát sau mỗi bước, sơ đồ không vẽ để gọn.
- Lần chạy `run-error` hay `invalid-env` không chấm test nào; xử lý nguyên nhân rồi chạy lần mới (mục 6.1).

### 2.2 Thứ tự của lần chạy chính thức

Sơ đồ cho thấy `run_tests.mjs --official` đi qua bốn phần theo thứ tự cố định, cùng broker và Toxiproxy.

```mermaid
sequenceDiagram
    participant RT as run_tests.mjs
    participant CT as consumer test
    participant BK as Pact Broker
    participant GW as provider (ảnh ghim)
    participant TX as Toxiproxy
    RT->>RT: kiểm cổng, cây sạch, version = SHA commit
    RT->>BK: dựng lại bộ sạch, broker chưa có pacticipant
    RT->>CT: node --test (glob), số test > 0
    CT-->>RT: pact vào thư mục của lần chạy
    RT->>BK: publish qua API HTTP, có nhánh
    RT->>GW: restart gateway, verify, publish kết quả
    RT->>BK: record-deployment provider, can-i-deploy
    RT->>RT: NC-1 → NC-5, mỗi ca tiến trình con, nhánh riêng
    RT->>TX: đổi đường qua proxy, chứng minh bằng độ trễ
    RT->>GW: đọc /actuator/circuitbreakers trước
    RT->>TX: RS-1 → RS-6, mỗi kịch bản N lời gọi
    RT->>GW: đọc /actuator/circuitbreakers sau
    RT->>TX: gỡ mọi toxic (cả khi lỗi)
    RT->>RT: ghi run-UTC.json, kết cục, mã thoát
```

Đọc sơ đồ:

- Thứ tự và điều kiện của từng bước là hợp đồng của `run_tests.mjs` ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4); kết cục và mã thoát ở mục 6.1. Publish, `record-deployment`, `can-i-deploy` đi qua API HTTP của broker; pact-cli chỉ để tra tay.
- Phiên bản provider publish lên nhánh `petclinic-4.2.0`, khác nhánh consumer, vì gateway vừa là provider vừa là consumer (CDC-12; LCDC-11).
- Đối chứng âm chạy sau `can-i-deploy` của bản chính thức và dùng nhánh riêng, nên không làm bẩn nhánh mà selector của verify đọc (CDC-11, CDC-14).
- Toxic còn sót sau lần chạy làm lần chạy `invalid-env` (CDC-16).

### 2.3 Đường gọi và chỗ đặt Toxiproxy

Sơ đồ cho thấy đường gọi của feature mẫu, chỗ Toxiproxy đứng khi chạy phần chịu lỗi và các đích được phép.

```mermaid
flowchart LR
    CT["consumer test<br/>client.js thật"]
    MS["mock server Pact"]
    VF["Verifier<br/>state handler"]
    GW["api-gateway :8080<br/>circuit breaker"]
    EU["discovery-server<br/>Eureka"]
    TX["Toxiproxy :8474<br/>proxy visits, customers"]
    CU["customers-service :8081"]
    VS["visits-service :8082"]
    BK[/"Pact Broker :9292<br/>PostgreSQL"/]
    QT{{"qa-targets.json<br/>127.0.0.1"}}
    CT -- "request" --> MS
    MS -- "pact" --> BK
    BK -- "pact theo selector" --> VF
    VF -- "verify" --> GW
    GW -- "tra instance" --> EU
    GW -- "chế độ chịu lỗi" --> TX
    TX --> CU
    TX --> VS
    GW -. "đường thẳng" .-> CU
    GW -. "đường thẳng" .-> VS
    QT -. "kiểm trước mọi request" .-> VF

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class CT,MS,VF,GW,EU,TX,CU,VS,QT agent
    class BK file
```

Đọc sơ đồ:

- Chế độ chịu lỗi: customers-service, visits-service đăng ký Eureka bằng tên máy `toxiproxy` (biến `EUREKA_INSTANCE_PREFERIPADDRESS=false`, `EUREKA_INSTANCE_HOSTNAME=toxiproxy`); proxy nghe đúng cổng của service nên không đổi cổng đăng ký (lần thăm dò).
- Gateway giữ danh sách instance trong bộ nhớ đệm: sau khi đổi đường, script chờ tới khi gateway thật sự đi đường mới, chứng minh bằng độ trễ thử, không chỉ chờ Eureka (CDC-16; LCDC-07).
- Cặp B verify thẳng customers-service, visits-service; cặp A verify gateway, gateway gọi tiếp hai service thật.

## 3. Agent tham gia và bảng vai

Bảng này là danh sách agent phải copy sang đồ án, cùng agent `intake` luôn copy. Việc chi tiết ở file agent (`.claude/agents/<tên>.md`); thẻ bước ở mục 4 nêu phần riêng của topic cho agent chung.

| Bước | Agent | Vào | Ra | Kiểm trước khi giao | Không được |
|---|---|---|---|---|---|
| 0a | intake | lời yêu cầu, tài liệu | `intake.md`, `q-and-a.md` mục "Tiếp nhận" | Đích dạng `host:cổng` cục bộ; ảnh có tag và digest; nguồn consumer có URL ghim commit, giấy phép | Gửi request tới hệ thống, chép bí mật |
| 1 | test-design | requirement, `intake.md`, code nguồn đã tải | `spec-review.md`, `viewpoint.csv` (cột `pair`), `contract-plan.md` mục cặp và tương tác nháp, `q-and-a.md` | Mỗi trường đòi hỏi có nguồn ở code consumer; lệch giữa giả định và hành vi quan sát thành câu hỏi | Ghi vào hệ thống; tự chốt hành vi lệch là bug |
| 2 | test-impl | câu trả lời đã duyệt, `viewpoint.csv` | `test-cases.csv` (cột `part`, `pair`, `contract_ref`), `contract-plan.md` đủ: tương tác, state, NC, RS, N | Mỗi tương tác có ≥ 1 TC; mỗi NC có chỗ đỏ mong đợi; mỗi RS có oracle từ code và N | Lấy kết quả chạy làm oracle |
| 3 | script-gen-pact | TC, `contract-plan.md` đã duyệt | `tests/consumer/`, `tests/provider/`, `tests/negative/`, `tests/resilience/` của feature; ghi chép lần nháp | Test đơn vị, `check_contract.mjs`, `check_docs.mjs` 0 lỗi; lần nháp: NC đỏ đúng chỗ | Chạy `--official`; sửa file nguồn đã tải; đổi kỳ vọng |
| 4 | executor-pact | test, phạm vi do orchestrator giao | `run-results/run-<UTC>.json`, `pacts/`, `triage.md` | Ba nhãn cổng đã điền; broker sạch; số test thu khớp; toxic đã gỡ | Sửa test, sửa kỳ vọng, viết bug report |
| 5 | script-gen-pact | TC `script-issue` | code test đã sửa, mục "Sửa code test" của `triage.md` | Lần nháp lại; `check_contract.mjs` 0 lỗi | Đổi kỳ vọng, bỏ đối chứng âm |
| 6 | bug-reporter | bug đã duyệt ở HITL #3 | `defects.md`, bằng chứng tái hiện | Tái hiện ≥ 2 lần bằng request viết tay khác code test | Đổi severity đã duyệt |
| 7 | orchestrator | `test-cases.csv`, `run-results/`, `defects.md` | `rtm.md` (`node scripts/build_rtm.mjs <feature>`) | Không TC nào "đạt" khi không có lần chạy chính thức hợp lệ | Làm RTM bằng tay |
| sau mỗi bước, 8, 9 | qa-reviewer | đầu ra của bước | `reviews/review-<bước>.md` | Họ chung và họ `CK-CDC` | Sửa file của bước khác |
| mở đồ án, 9 | project-manager | kế hoạch test, báo cáo | `reviews/pm/<yyyymmdd>-<chủ đề>.md` | Phạm vi, rủi ro dự án, nhất quán tài liệu | Sửa file của bước |

- Topic không có healer: lỗi testware về script-gen-pact, tối đa 2 vòng mỗi TC ([pipeline-principles-core.md](pipeline-principles-core.md) mục 12.4).
- Gợi ý model theo loại việc: [pipeline-principles-core.md](pipeline-principles-core.md) mục 1.2.

## 4. Các bước

Mỗi bước gọi qa-reviewer sau khi xong, theo [pipeline-principles-core.md](pipeline-principles-core.md) mục 4; máy kiểm của topic (`node scripts/check_docs.mjs`, `node scripts/check_contract.mjs`) chạy trước mỗi lượt soát.

### Bước 0a: intake → HITL #0

| Trường | Nội dung |
|---|---|
| Agent | intake (luật cổng: [pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2; khung: [template-intake-core.md](template-intake-core.md)) |
| Đầu ra | `intake.md`, `q-and-a.md` mục "Tiếp nhận"; mục đích và nguồn của `intake.md` theo [setup-env-api-contract-pact.md](setup-env-api-contract-pact.md) mục 1, 2 |
| Orchestrator kiểm | Đích chỉ loopback (`localhost`, `127.0.0.1`, `[::1]`); tên dịch vụ Docker chỉ dùng bên trong compose, không là đích của script; ảnh có tag và digest; nguồn consumer, cấu hình có URL ghim commit, SHA-256, giấy phép; cặp consumer → provider trong phạm vi |
| Review | `reviews/review-intake.md` (CK-INT) |
| Cổng | HITL #0; feature sau cùng đích, cùng bản ghim, không câu blocking: gộp vào HITL #1 |
| Xong khi | `intake.md` có `Chốt HITL #0`; đích vào `qa-targets.json` |

- Hai dòng hệ thống được test: repo công khai của hệ thống mẫu để người đọc tham khảo (repo, tag, giấy phép) và môi trường chạy test (bộ ảnh ghim digest chạy cục bộ) ([doc-standard-core.md](doc-standard-core.md) mục 15 quy tắc 6).

### Bước 0: Dựng dự án

| Trường | Nội dung |
|---|---|
| Việc | Copy kit; `npm ci`; tải và kiểm nguồn ghim; dựng bộ bằng `docker-compose.yml` (ảnh ghim digest, cổng chỉ trên `127.0.0.1`); chỉnh code mẫu theo [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 6 |
| Lệnh | `npm ci`, `npm test`; `node scripts/fetch_sources.mjs`; `node scripts/stack.mjs up --via-proxy` (cần `QA_BROKER_DB_PASSWORD`); hai máy kiểm; smoke `node scripts/run_tests.mjs example --draft` (tooling mục 3, 4) |
| Xong khi | SHA-256 khớp; `stack.mjs up` thoát 0 (digest từng container, cổng chỉ `127.0.0.1`, healthy); `--via-proxy` chứng minh gateway đi qua proxy; lần nháp `example` `passed`, NC của bộ mẫu đỏ đúng chỗ; một host ngoài `qa-targets.json` bị từ chối; máy kiểm 0 lỗi |

- Ca kiểm âm của bước 0: trong một bản sao tạm của đồ án, sửa một ký tự SHA-256 ở `sut/sources.json` thì `fetch_sources.mjs` thoát 1 và xoá file tạm (CDC-03).
- Lần thăm dò: kéo 7 ảnh khoảng 4 phút (4,4 GB); khởi động bộ khi ảnh có sẵn khoảng 48 giây; RAM dùng thật khoảng 1,7 GB. Lần chạy thử code mẫu: `stack.mjs up --via-proxy` 72 giây; nháp `example` 11/11. (Khuyến nghị; K lần thăm dò và lần chạy thử 2026-12-24)
- config-server chạy profile `native` với file cấu hình đã tải theo commit, không clone repo cấu hình lúc khởi động (CDC-02).

### Bước 1: test-design → HITL #1

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Phân tích test (CTFL v4.0.1 mục 1.4.1) |
| Đầu ra | `spec-review.md` (luồng, trường consumer đọc kèm file và dòng, hành vi quan sát `O-xx`), `viewpoint.csv` (cột `pair`), `contract-plan.md` mục 1 → 3 theo [template-contract-plan-api-contract-pact.md](template-contract-plan-api-contract-pact.md), `q-and-a.md` |
| Khám phá | Đọc code nguồn đã tải (consumer, client Java, cấu hình); request `GET` tới đích trong `qa-targets.json` sau khi kiểm bằng `scripts/check_target.mjs`; không `POST`, không đổi đường, không toxic |
| Máy kiểm | `node scripts/check_docs.mjs` 0 lỗi |
| Orchestrator kiểm | Mỗi trường đòi hỏi có nguồn ở code consumer; mọi lệch giữa requirement, kế hoạch và hành vi quan sát thành câu hỏi `Qn` |
| Review | `reviews/review-test-design.md` (CK-CDC-01, 02, 03) |
| Cổng | HITL #1: người duyệt requirement trả lời câu hỏi, chốt quy ước (mã trạng thái, định dạng ngày, thời gian chờ) |
| Xong khi | `q-and-a.md` có `Chốt HITL #1` |

Câu hỏi requirement có sẵn từ lần thăm dò (Ví dụ (PetClinic); đồ án hỏi lại trên bản đang test):

- Owner không tồn tại: `GET /api/gateway/owners/9999` trả 200 thân rỗng (customers-service trả 200 thân `null`); `client.js` ném `ApiError('Owner not found.')` có `status` = `null`. Requirement muốn 404 hay giữ hành vi này?
- `birthDate` trả ngày giờ ISO UTC (`2010-09-07T00:00:00.000Z`), `visits[].date` chỉ có ngày: định dạng nào là hợp đồng, trang hiển thị theo múi giờ nào?
- Customers chậm: đường `/api/gateway/owners/*` không có giới hạn thời gian (chờ đủ độ trễ), đường `/api/customer/**` trả 503 sau 10 giây; frontend tự huỷ sau 15 giây. Hành vi mong đợi là gì?
- Time limiter 10 giây của circuit breaker `getOwnerDetails` có hợp trải nghiệm người dùng không; trang hiển thị gì khi lượt khám rơi vào fallback rỗng?
- Dữ liệu seed: owner 1 có pet không có lượt khám; lượt khám seed chỉ ở owner 6. State "có lượt khám" dựng bằng API hay dùng seed là quyết định của kế hoạch (CDC-10).

- Hành vi quan sát lệch kế hoạch là quan sát `O-xx` và câu hỏi, không phải bug, cho tới khi người duyệt trả lời (C-09; CDC-07).
- Bảng phủ: tương tác × loại kiểm (trường, đường lỗi, trạng thái provider, tương thích phiên bản, chịu lỗi); ô ngoài phạm vi ghi lý do (quyết định chủ kit 36; CK-CDC-03).
- Cách consumer hiển thị hay xử lý dữ liệu ngoài tương tác (định dạng ngày theo múi giờ, mã lỗi consumer không rẽ nhánh) không thuộc hợp đồng: không thêm test vào phần consumer, vì consumer test đỏ chặn mọi phần sau. (Khuyến nghị; C bài học 6)
- Quan sát lệch hành vi mong đợi nhưng ngoài phạm vi ghi vào mục "Ứng viên bug ngoài phạm vi" của `contract-plan.md` (quan sát, vì sao ngoài phạm vi, đợt hay topic nên nhận), không ghi là cải tiến. (Khuyến nghị; C bài học 13; LCDC-17)

### Bước 2: test-impl → HITL #2

| Trường | Nội dung |
|---|---|
| Đầu ra | `test-cases.csv` (khuôn ở [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 5), `contract-plan.md` đủ: tương tác `IA-nn`, `IB-nn` (request, response, matcher, state, nguồn), handler mong đợi, NC-1 → NC-5, RS-1 → RS-6 kèm oracle và N |
| Máy kiểm | `node scripts/check_docs.mjs` 0 lỗi |
| Orchestrator kiểm | Mỗi tương tác có ≥ 1 TC; mỗi NC ghi tương tác và đường mismatch mong đợi; mỗi RS có oracle trỏ file nguồn và N định trước; cặp B ghi giới hạn |
| Review | `reviews/review-test-impl.md` (CK-CDC-04 → 08, 13) |
| Cổng | HITL #2: QA lead duyệt TC, kế hoạch hợp đồng, oracle RS, N |
| Xong khi | `contract-plan.md` có `Chốt HITL #2`; mọi TC có `status` = `approved` |

- Matcher theo kiểu cho trường consumer chỉ cần kiểu; giá trị cố định chỉ khi consumer rẽ nhánh theo giá trị (CDC-06).
- Tương tác không thân ghim thân rỗng (CDC-06, CC-13): Pact không so thân mà tương tác không khai báo (LCDC-15).
- Oracle RS đọc từ code đã ghim và câu trả lời của người duyệt, không từ kết quả lần thăm dò (CDC-15).

### Bước 3: script-gen-pact → luật trước lần chạy chính thức

| Trường | Nội dung |
|---|---|
| Đầu ra | `tests/consumer/<feature>/*.pact.test.mjs`, `tests/provider/<feature>/*.verify.test.mjs`, `tests/negative/<feature>/*.nc.test.mjs`, `tests/resilience/<feature>/*.rs.test.mjs` |
| Máy kiểm | Test đơn vị của script, `node scripts/check_contract.mjs`, `node scripts/check_docs.mjs` 0 lỗi |
| Chạy thử | `node scripts/run_tests.mjs <feature> --draft [--part=…]` (hồ sơ ở `test-results/contract-draft/<feature>/`; phụ thuộc giữa các phần ở tooling mục 4): mỗi NC đỏ đúng chỗ, RS ra x/N; tối đa 2 lần mỗi TC, liệt kê trong báo cáo giao việc |
| Review | `reviews/review-script-gen.md` (CK-CDC-09 → 12, 14 → 17) |
| Cổng | Luật trước lần chạy chính thức (mục 5.2) |
| Xong khi | Luật mục 5.2 cho phép chạy chính thức |

- Consumer test cặp A import `request`, `requireObject`, `ApiError` từ `sut/downloads/vendor/client.js` và gọi URL của mock server; không gọi `fetch` trực tiếp (CDC-05).
- Mỗi `given(...)` có handler cùng tên ở provider; `stateHandlers` bọc bằng `guardStates()`; handler dựng dữ liệu qua API công khai (CDC-09, CDC-10).

### Bước 4: executor-pact

| Trường | Nội dung |
|---|---|
| Điều kiện vào | Luật mục 5.2 cho phép; `run_tests.mjs --official` kiểm lại nhãn cổng, digest, cây sạch, dựng broker sạch |
| Lệnh | `node scripts/run_tests.mjs <feature> --official` (đủ bốn phần, một lần) |
| Đầu ra | `run-results/run-<UTC>.json`; `pacts/` của lần chính thức; mục mới của `triage.md` (nhãn mục 6.1, `can-i-deploy`, NC, x/N của RS, bộ đếm circuit breaker trước / sau) |
| Review | `reviews/review-executor.md` (CK-CDC-10, 15, 16, 18) |
| Rẽ nhánh | `script-issue` → bước 5; `real-bug`, `spec-gap` → HITL #3; `run-error`, `invalid-env` → tạm dừng (mục 8 của core) |
| Xong khi | Mọi TC tự động hoá có kết quả từ lần chạy chính thức hợp lệ hay lý do; mọi kết quả có nhãn |

- Một lần chính thức cho mỗi phiên bản code; không chạy lại để lấy lần đẹp (C-49; CDC-18).
- RS báo x/N, không chạy thêm ngoài N đã duyệt; RS "không kết luận" làm lần chạy `incomplete` (CDC-15).

### Bước 5: script-gen-pact (sửa code test)

- Chỉ TC `script-issue`, tối đa 2 vòng mỗi TC; quá 2 vòng thì `needs-manual-fix`, đưa vào "Cần người dùng quyết" ([pipeline-principles-core.md](pipeline-principles-core.md) mục 12.4).
- Không đổi kỳ vọng, không bỏ đối chứng âm, không nới matcher để verify xanh; thấy provider làm sai thì chuyển `real-bug` hay câu hỏi (C-48).

### Bước 6: bug-reporter

- Tái hiện độc lập: request viết tay (`curl` hay `fetch` tối thiểu) khác code test, trên bộ vừa dựng lại, ≥ 2 lần (CDC-20).
- Bug ghi cặp, tương tác `IA-nn` / `IB-nn` hay `RS-n`, phiên bản consumer, provider (tag + digest), SHA-256 của `client.js`, đường mismatch của verify hay x/N; vài dòng thân đã che.
- Bằng chứng ở `qa-runs/<feature>/evidence/bugs/<BUG>/`, chạy lại bằng `node scripts/repro.mjs <feature> <BUG-nn> [--times=N]` ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4).
- Lệch giữa hai bên khi chưa có câu trả lời requirement là `spec-gap`, không phải bug của bên nào (CDC-07).

### Bước 7, 8, 9

- RTM bằng `node scripts/build_rtm.mjs <feature>` ra `rtm.md`: AC → TC → tương tác / NC / RS → lần chạy chính thức hợp lệ → kết quả → bug.
- TC chỉ "đạt" khi đạt ở lần chạy chính thức hợp lệ của code hiện tại; TC của tương tác chỉ "đạt" khi NC liên quan đã đỏ đúng chỗ ở cùng lần chạy; TC không có lần chạy hợp lệ ghi "Chưa chạy" (C-05, C-15).
- Review cuối thêm họ `CK-CDC`; cổng commit: không file nguồn tải về, `pacts/` chỉ của lần chính thức, kết quả đã che.
- Hoàn tất: báo cáo mở đầu bằng bảng môi trường (ảnh và digest, phiên bản Pact, broker, Toxiproxy, SHA-256 nguồn), bảng phủ tương tác × loại kiểm, kết quả `can-i-deploy`, NC, RS, mục "Cải tiến trong tương lai" ([template-test-completion-report-core.md](template-test-completion-report-core.md) mục 9) và mục "Ứng viên bug ngoài phạm vi" (mục 10 của khung, lấy từ mục 7 của `contract-plan.md`).

### Đối chứng âm NC-1 → NC-5

Mỗi NC chạy trong tiến trình con, dùng nhánh và phiên bản riêng, chỉ đạt khi đỏ đúng tương tác và đúng đường mismatch ghi ở `contract-plan.md` (CDC-14). Cột "Code mẫu": ca có sẵn trong bộ mẫu `example` hay ca đồ án thêm (lần chạy thử code mẫu 2026-12-24).

| Mã | Phá gì | Phải thấy | Lần thăm dò | Code mẫu |
|---|---|---|---|---|
| NC-1 | Bản sao tạm của `client.js` đổi path (`/api/gateway/owner/`) | Consumer test đỏ, mock server báo request không khớp | Đỏ đúng, mã thoát 1 | Có |
| NC-2 | Proxy đột biến trước provider đổi tên hay bỏ trường (`firstName` → `first_name`, bỏ `pets`) | Verify đỏ, chỉ tương tác liên quan | Chưa thử | Đồ án thêm |
| NC-3 | Pact đòi thêm trường provider không có (`email`) | Verify đỏ đúng một tương tác; `can-i-deploy` mã thoát 1 | Đỏ đúng | Có |
| NC-4 | Proxy đột biến đổi kiểu `id` sang chuỗi | Matcher kiểu bắt được, verify đỏ | Chưa thử | Đồ án thêm |
| NC-5 | Phiên bản consumer mới có **nội dung pact đổi**, chưa verify | `can-i-deploy` mã thoát khác 0 | Cùng nội dung thì xanh (LCDC-08) | Có, kèm đối chứng cùng nội dung |

- NC-5 phải đổi nội dung pact: broker cho phiên bản mới cùng nội dung kế thừa kết quả verify, nên "phiên bản mới chưa verify" cùng nội dung là xanh đúng thiết kế (lần thăm dò; LCDC-08).
- NC không sửa file nguồn đã tải ở `sut/downloads/`; sửa bản sao tạm (CDC-03).
- NC-2, NC-4 cần proxy đột biến nhỏ (Node) đứng trước provider; code mẫu chưa có, đồ án thêm ở `tests/negative/<feature>/` và ghi đường mismatch mong đợi ở `contract-plan.md`; chưa chạy ở lần thăm dò. (Khuyến nghị; K kế hoạch đồ án)

### Kịch bản chịu lỗi RS-1 → RS-6

Oracle đọc từ code nguồn ở commit ghim và câu trả lời của người duyệt; cột "Lần thăm dò" chỉ để đối chiếu, không phải oracle (CDC-15). Bộ mẫu `example` có RS-2, RS-3, RS-NC; RS-1, RS-4, RS-5, RS-6 là ca đồ án thêm, oracle theo bảng (lần chạy thử code mẫu 2026-12-24).

| Mã | Toxic | Oracle (nguồn ở code) | Lần thăm dò |
|---|---|---|---|
| RS-1 | `latency` 500 ms trên visits | 200, đủ lượt khám; dưới time limiter 10 s (`ApiGatewayApplication`) | 200, 546 ms |
| RS-2 | `latency` 12 000 ms trên visits | 200 sau khoảng 10 s, `visits: []` (fallback `emptyVisitsForPets` của `ApiGatewayController`); dưới 15 s của `client.js` | 200, rỗng, 10 029 ms |
| RS-3 | Tắt proxy visits | 200 ngay, `visits: []` | 200, rỗng, ≤ 40 ms |
| RS-4 | `reset_peer` (timeout 0) trên visits | 200, `visits: []` | 200, rỗng |
| RS-5 | `latency` 12 000 ms trên customers | `/api/gateway/owners/*`: không circuit breaker (`CustomersServiceClient`), chờ đủ độ trễ; `/api/customer/**`: 503 thân fallback sau 10 s (`FallbackController`) | 200 sau 12 077 ms; 503 sau 10,03 s |
| RS-6 | Tắt proxy visits, N lời gọi | Circuit `getOwnerDetails` mở theo mặc định Resilience4j (cửa sổ đếm 100, tối thiểu 100, ngưỡng 50 %); sau đó fallback không gọi visits | `OPEN` sau 100 lời gọi; bộ đếm cộng dồn (LCDC-06) |
| RS-NC | `latency` 12 000 ms trên proxy không nằm trên đường gọi (code mẫu: `visits-offroute`, cổng 18082) | Kết quả giống nền (200, đủ lượt khám, nhanh): chứng minh toxic chỉ tác động khi proxy trên đường | 200, 35–42 ms (lần thăm dò dùng đường thẳng) |

- Thời gian dưới 2 s của RS-1 và hành vi của RS-5 là câu hỏi cho người duyệt, không phải ngưỡng có sẵn (C-09).
- RS-6: restart gateway trước kịch bản hay đọc `/actuator/circuitbreakers` trước và sau; báo bộ đếm (`bufferedCalls`, `failedCalls`, `notPermittedCalls`, `state`) và x/N từ số liệu đó (CDC-17). Số lời gọi tới lúc mở với gateway vừa restart chưa đo ở lần thăm dò. (Khuyến nghị; K lần thăm dò 2026-12-24)
- Không chạy tải; mỗi kịch bản một số lời gọi định trước ở `contract-plan.md`.
- RS trên proxy khác `visits` (vd RS-5 trên `customers`) tự chứng minh đường trong test: chứng minh đường của `run_tests.mjs` chỉ phủ `visits` (CDC-16, LCDC-14).

## 5. Điểm duyệt của người (HITL)

### 5.1 Bảng cổng

| Điểm | Vị trí | Người quyết | Loại | Người quyết gì | Kết quả ghi vào |
|---|---|---|---|---|---|
| HITL #0 | Sau `[0a]` + review; trước mọi request | Chủ hệ thống hay chủ đồ án | Cổng của người | Đích, ảnh và digest, nguồn ghim và giấy phép, cặp trong phạm vi, broker cục bộ | `Chốt HITL #0` ở `intake.md`; `qa-targets.json` |
| Luật đích | Mọi request, mọi lệnh Toxiproxy | orchestrator, script | Luật | Đích trong danh sách, bộ dựng lại được | Dừng; HITL #0 bổ sung |
| HITL #1 | Sau `[1]` + review | Người duyệt requirement | Cổng của người | Câu trả lời cho lệch quan sát (mã trạng thái, định dạng, thời gian chờ), trường trong hợp đồng | Nhãn `- **Chốt HITL #1**: <ngày>, <người duyệt>` ở `q-and-a.md` |
| HITL #2 | Sau `[2]` + review | QA lead | Cổng của người | TC, tương tác, state, NC, oracle và N của RS | `Chốt HITL #2` ở `contract-plan.md`; `status` của `test-cases.csv` |
| Luật trước lần chạy chính thức | Sau `[3]` + review | orchestrator; `run_tests.mjs --official` kiểm | Luật | Còn Nghiêm trọng / Lớn thì chưa chạy; thiếu nhãn cổng, cây bẩn, sai digest thì script dừng | `reviews/review-script-gen.md` |
| HITL #3 | Sau `[4]` + review | QA lead (severity); người duyệt requirement cho `spec-gap` | Cổng của người | Bug, severity, bên chịu (consumer hay provider), câu hỏi `spec-gap` | Mục "Quyết định HITL #3" của `triage.md`; câu trả lời ở `q-and-a.md` |
| Commit / push | Sau `[8]` | Chủ repo | Cổng của người | Danh sách commit; không file nguồn tải về; `pacts/` chỉ của lần chính thức | lịch sử git |

- Ba nhãn `Chốt HITL #0` (`intake.md`), `Chốt HITL #1` (`q-and-a.md`), `Chốt HITL #2` (`contract-plan.md`) là mốc máy đọc: `run_tests.mjs --official` dừng (mã 2) khi một nhãn chưa điền (CDC-18).
- Ủy quyền cổng ghi theo bảng "Cổng ủy quyền" của `q-and-a.md` ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3).

Phiếu HITL #0 của topic thêm:

```
Hệ thống: [repo | tag | commit | giấy phép | ảnh:tag@digest từng dịch vụ]
Nguồn consumer: [file | URL ghim commit | SHA-256 | giấy phép]
Cặp: [consumer → provider | cách viết: chạy code thật / viết tay từ nguồn]
Đích: [host:cổng cục bộ cho gateway, service, broker, Toxiproxy]
```

### 5.2 Luật trước lần chạy chính thức

- Như [pipeline-principles-core.md](pipeline-principles-core.md) mục 4.3, thay `qa-runs/` và lệnh chạy thử bằng `run-results/` và `--draft`; thêm: `check_contract.mjs` 0 lỗi, mỗi NC đã đỏ đúng chỗ ở lần nháp, RS có x/N ở lần nháp, ảnh ghim digest, nguồn khớp SHA-256.
- Mọi thay đổi code đã xong và đã commit (test, `scripts/`, `docker-compose.yml`, `toxiproxy.json`, `sut/sources.json`): consumer version của lần chính thức là SHA commit trên cây sạch (CDC-12, CDC-18).

## 6. Phân loại kết quả

### 6.1 Nhãn phân loại và kết cục

| Nhãn | Nhóm chung ([pipeline-principles-core.md](pipeline-principles-core.md) mục 11) | Nghĩa | Đi tiếp |
|---|---|---|---|
| `real-bug` | Lỗi sản phẩm (ứng viên) | Provider không đáp ứng tương tác đã duyệt; consumer xử lý sai phản hồi đã duyệt; hành vi chịu lỗi khác oracle đã duyệt | HITL #3; ghi bên chịu |
| `script-issue` | Lỗi testware | Consumer test, state handler, pact, kịch bản sai; NC không đỏ đúng chỗ | Bước 5 |
| `env-issue` | Môi trường | Container sai digest, broker không sạch, proxy không trên đường, toxic sót, gateway còn danh sách instance cũ | Tạm dừng, dựng lại, chạy lần mới |
| `spec-gap` | Thiếu đặc tả | Lệch giữa consumer và provider chưa có câu trả lời (mã trạng thái, định dạng, thời gian chờ) | Câu hỏi mới, HITL #3; không gọi là bug khi chưa có oracle |

- Không có nhãn `flaky`: RS báo x/N với N định trước; lỗi 1/N là ứng viên bug (C-49).
- Kỳ vọng của pact viết sai so với `contract-plan.md` đã duyệt là lỗi bộ đo: về test-impl qua HITL #2 thu nhỏ ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3.1), không nới matcher cho khớp (C-48).

Kết cục của một lần chạy (`run_tests.mjs`, ghi ở `run-<UTC>.json`):

| Kết cục | Khi nào | Mã thoát | Hợp lệ |
|---|---|---|---|
| `run-error` | Không test nào chạy, số test thu khác số báo, lỗi setup, lỗi dựng state (`state_error`), provider khai báo không ghim hay không có dòng ma trận verify trong lần chạy, verify kế thừa, tiến trình test thoát bất thường, thiếu hồ sơ | 3 | Không |
| `invalid-env` | Sai digest, cổng ngoài `127.0.0.1`, broker không sạch, proxy không trên đường khi chạy RS, toxic còn sót sau lần chạy | 3 | Không |
| `failed` | Có test hỏng (consumer hay provider đỏ: các bước sau bỏ qua, ghi ở `steps.skipped`), `can-i-deploy` nói không với bản chính thức, đối chứng âm **xanh** | 1 | Có |
| `incomplete` | Có test skipped / todo, RS "không kết luận" | 1 | Có |
| `passed` | Mọi thứ đạt, đối chứng âm đỏ đúng chỗ | 0 | Có |

- Consumer test đỏ: không publish, không verify, không `can-i-deploy`, không chạy phần negative. Provider verify đỏ: không `record-deployment`, không `can-i-deploy`, không chạy phần negative (CDC-13); NC của lần chạy đó không có kết quả, xử lý ở mục 11.
- Mã 2: đầu vào sai hay cổng chưa mở (thiếu `qa-runs/<feature>/`, `check_contract.mjs` lỗi, đích ngoài `qa-targets.json`, nguồn sai SHA-256); không chạy test nào.
- RTM chỉ tính lần chính thức hợp lệ (`passed`, `failed`, `incomplete`).

### 6.2 Cách một lần chạy có thể báo đạt sai

Mỗi dòng là một cách lần chạy ra "đạt" mà không chứng minh gì, và chỗ máy bắt cách đó. Mỗi cách có ca đỏ `FG-nn` ở `tests/unit/false-green.test.mjs` (bảng ở `readme-starter-api-contract-pact.md`); luật `CC-n` của `check_contract.mjs` ở [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4.

| Cách báo đạt sai | Hậu quả | Máy bắt |
|---|---|---|
| Consumer test không dùng `client.js` thật (gọi `fetch` thẳng, chép lại hàm) | Pact mô tả code test, không phải consumer; đổi ở consumer không làm đỏ | `check_contract.mjs` CC-1, CC-2 (CDC-05) |
| File pact cũ gộp với lần chạy mới (LCDC-04) | Tương tác đã bỏ vẫn được publish và verify | `run_tests.mjs`: thư mục pact riêng mỗi lần chạy; pact có tương tác không khai báo hay cũ hơn lần chạy là `run-error` (CDC-11) |
| Selector `latest` trơn lấy pact mới nhất của mọi nhánh (LCDC-03) | Verify pact của nhánh NC hay nhánh khác; kết quả lẫn | `check_contract.mjs` CC-5; lần chính thức dựng broker sạch (CDC-11) |
| Toxic còn sót sau lần chạy trước | Kịch bản sau, lần verify sau đo trên đường đã bị phá | `run_tests.mjs` gỡ mọi toxic ở cuối, kể cả khi lỗi; toxic sót thì `invalid-env` (CDC-16) |
| Proxy không nằm trên đường gọi | Toxic không tác động; RS "đạt" mà không chứng minh gì | `stack.mjs up --via-proxy` chứng minh bằng Eureka và độ trễ thử; RS-NC; sai thì `invalid-env` (CDC-16) |
| Bộ đếm circuit breaker cộng dồn từ kịch bản trước (LCDC-06) | RS-6 mở sớm hay muộn; x/N sai | Đọc `/actuator/circuitbreakers` trước và sau; breaker đã mở trước ca thì ca thành `todo`, kết cục `incomplete` (CDC-17) |
| `can-i-deploy` kế thừa verify của phiên bản cùng nội dung (LCDC-08) | NC-5 xanh, tưởng gác không hoạt động hay tưởng bản mới đã verify | NC-5 đổi nội dung pact; `can-i-deploy` chỉ tính kết quả verify của chính lần chạy, không thì `run-error` (CDC-13, CDC-14) |
| Pact tới một provider không có dòng ma trận (không ghim, không `record-deployment`) | `can-i-deploy` đạt mà pact đó chưa từng verify | `run_tests.mjs` kiểm từng provider pact khai báo: ghim và có dòng verify trong lần chạy, không thì `run-error` (CDC-13) |
| `node --test` nhận thư mục thay glob, hay lọc hết test (LCDC-05) | Không test nào chạy mà vẫn có dòng "fail" lạ hay thoát 0 | `run_tests.mjs` kiểm số test thu > 0 và khớp số báo; sai thì `run-error` (CDC-19) |
| `given(...)` không có handler cùng tên | Verify chạy trên dữ liệu ngẫu nhiên; đạt hay đỏ không do hợp đồng | `check_contract.mjs` CC-4 (CDC-09) |
| State handler ném lỗi mà Verifier vẫn cho tương tác đạt (LCDC-12) | Tương tác đạt trên state chưa dựng | `guardStates()` ghi `state_error`, lần chạy `run-error`; CC-12 đòi bọc guard (CDC-09) |
| Response có giá trị cứng, `equal()`, mảng literal, biến hay spread | Pact chặt hơn consumer hay bỏ qua matcher | `check_contract.mjs` CC-3; giới hạn ở tooling mục 4 (CDC-06) |
| NC sửa file nguồn đã tải | Lần chạy sau dùng `client.js` đã bị phá | `check_contract.mjs` CC-6; `fetch_sources.mjs --check` kiểm SHA-256 (CDC-03) |
| Đối chứng âm xanh, hay đỏ vì lý do khác, đỏ nhiều tương tác | Gác không bắt được thay đổi phá hợp đồng | `lib/nc.mjs`; kết cục `failed` (CDC-14) |
| Biến móc đột biến của NC lọt vào phần thường | Phần thường chạy trên consumer đã bị phá | `run_tests.mjs` gỡ biến móc khỏi phần thường (CDC-14) |
| Tương tác không khai báo thân (LCDC-15) | Provider trả `{}` hay thân bất kỳ vẫn verify xanh; consumer nhận object rỗng thay vì "không có" | `check_contract.mjs` CC-13 đòi ghim thân rỗng hay lý do `// CC-13:` (CDC-06) |
| Lần chạy chính thức khi cổng chưa chốt | Kết quả trên hợp đồng, TC chưa duyệt | `run_tests.mjs --official` dừng, mã 2 (CDC-18) |

## 7. Bắt đầu feature mới, đặt tên, đánh số

- Tên feature `<hệ thống>-<luồng>` (vd `petclinic-owner-details`); test ở `tests/<phần>/<feature>/`.
- Feature đầu tiên của đồ án hợp đồng (Ví dụ (PetClinic)): trang chi tiết chủ nuôi, cặp A `petclinic-web` → `api-gateway`, cặp B `api-gateway` → `customers-service`, `visits-service`, kèm RS trên đường gateway → visits-service (quyết định chủ kit 45).
- Mã của feature: `AC-n`, `IA-nn` (tương tác cặp A), `IB-nn` (cặp B), `NC-n`, `RS-n`, `TC-xxx`, `run-<UTC>`, cùng `Qn`, `O-xx`, `TD-xx`, `BUG-xx` như core; `Qn`, `BUG-xx` chạy tiếp số khi thêm feature.
- Requirement viết AC dạng `- **AC-n**: …` ở `qa-runs/<feature>/requirement/requirement.md`; hệ thống mẫu không có requirement nên đồ án viết ticket mô phỏng, nguồn của hợp đồng là code consumer và câu trả lời `Qn`.
- Tên pacticipant giữ cố định giữa các lần chạy (vd `petclinic-web`, `api-gateway`); đổi tên là mất lịch sử ở broker.
- Cột `contract_ref` của `test-cases.csv` nhận một hay nhiều mã ngăn bằng `;` (vd `IA-01;IA-02`) khi một TC phủ nhiều tương tác ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 5).
- Bộ mẫu `example` của code mẫu: cặp B chỉ có `api-gateway` → `visits-service`; đồ án thêm `customers-service` khi trong phạm vi.

## 8. Nơi lưu kết quả, trạng thái, chạy tiếp

### 8.1 Nơi lưu

- Tài liệu của feature ở `qa-runs/<feature>/` (`intake.md`, `q-and-a.md`, `requirement/requirement.md`, `contract-plan.md`, `test-cases.csv`, `triage.md`, `defects.md`, `rtm.md`); review ở `qa-runs/<feature>/reviews/`.
- Kết quả lần chính thức ở `run-results/`, pact của lần chính thức ở `pacts/`; hồ sơ nháp ở `test-results/contract-draft/<feature>/`; cây đầy đủ ở [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 2.

### 8.2 Chạy tiếp

Đọc từ trên xuống, dòng đầu tiên khớp quyết định việc tiếp theo; không dòng nào bỏ qua review hay cổng.

| Có gì trong `qa-runs/<feature>/` | Nghĩa | Việc tiếp theo |
|---|---|---|
| `.qa-state.json` có `hitl_pending != null` | Chờ người duyệt | Nhắc người duyệt |
| Chưa có `intake.md` mang `Chốt HITL #0` | Chưa tiếp nhận hay chờ HITL #0 | `[0a]` |
| Có `Chốt HITL #0`, chưa có `requirement/requirement.md` | HITL #0 xong | Requirement; lần đầu: copy kit, bước 0 |
| Chỉ có requirement | Chưa bắt đầu | Bước 1 |
| `contract-plan.md` có tương tác nháp, chưa có `reviews/review-test-design.md` | Bước 1 xong | Soát bước 1 |
| `q-and-a.md` chưa có `Chốt HITL #1` | Chờ HITL #1 | HITL #1 |
| Chưa có `test-cases.csv` | HITL #1 xong | Bước 2 |
| Có `test-cases.csv`, chưa có `reviews/review-test-impl.md` | Bước 2 xong | Soát bước 2 |
| `contract-plan.md` chưa có `Chốt HITL #2` | Chờ HITL #2 | HITL #2 |
| Chưa có test của feature trong `tests/` | HITL #2 xong | Bước 3 |
| Có test, chưa có `reviews/review-script-gen.md` | Bước 3 xong | Soát bước 3, luật mục 5.2 |
| Chưa có lần chạy chính thức hợp lệ trong `run-results/` | Luật mục 5.2 đã cho | Bước 4 |
| Lần chạy mới nhất `run-error` hay `invalid-env` | Tạm dừng | Kiểm môi trường, chạy lần mới |
| `triage.md` còn `script-issue` | Vòng sửa | Bước 5 |
| Có lần chạy, chưa có `reviews/review-executor.md` | Bước 4 xong | Soát bước 4 |
| Có `real-bug` hay `spec-gap` chưa có "Quyết định HITL #3" | Chờ HITL #3 | HITL #3 |
| Bug đã duyệt chưa có trong `defects.md` | HITL #3 xong | Bước 6 |
| Chưa có `rtm.md` hay `rtm.md` cũ hơn lần chạy mới nhất | Bước 6 xong | Bước 7 |
| Chưa có `reviews/review-defects.md` | Bước 7 xong | Soát bước 6 + 7 |
| Chưa có `reviews/review-final.md` | Chờ review cuối | Bước 8 |
| Review cuối đã xử lý, commit chưa duyệt | Chờ cổng commit | Trình danh sách commit |
| Commit đã duyệt | Feature hoàn tất | Feature sau hay bước 9 |

- Mốc cổng nằm trong file có commit (`intake.md`, `q-and-a.md`, `contract-plan.md`, `triage.md`), nên mất `.qa-state.json` thì bảng vẫn không nhảy qua cổng.
- Bảng này là bảng chạy tiếp duy nhất của topic; lệnh điều phối trỏ tới đây.

## 9. Test lại

- Sản phẩm thật: bug `Fixed` đi luồng test lại có cổng "Test lại" (khuôn trạng thái ở [pipeline-principles-core.md](pipeline-principles-core.md) mục 7): verify lại pact đã publish trên phiên bản provider có bản sửa, `can-i-deploy` của cặp liên quan, NC liên quan, RS liên quan.
- Hệ thống mẫu không có đội sửa: bug giữ `Deferred` có quyết định của người duyệt ở HITL #3.
- Verify cùng pact với ảnh provider đời trước để xem trôi hợp đồng giữa các bản là quan sát, không phải bug. (Khuyến nghị; K kế hoạch đồ án)

## 10. Hoàn tất đợt test

- Như [pipeline-principles-core.md](pipeline-principles-core.md) mục 9; báo cáo hoàn tất thêm bảng môi trường ở đầu, bảng phủ tương tác × loại kiểm, kết quả `can-i-deploy`, NC, RS (x/N, bộ đếm), giới hạn của cặp B, mục "Cải tiến trong tương lai".
- Gỡ bộ bằng `node scripts/stack.mjs down` (container, volume, mạng); giữ ảnh khi còn đồ án dùng; `pacts/` của lần chính thức giữ lại để người đọc xem hợp đồng.

## 11. Định nghĩa xong cho một feature

**Nhóm 1 (quy trình)**:

- [ ] `qa-runs/<feature>/` đủ tài liệu của mục 4; review của mọi bước đã chạy; `check_docs.mjs`, `check_contract.mjs` 0 lỗi.
- [ ] Mọi tương tác trong phạm vi có nguồn ở code consumer, có TC, có pact sinh từ consumer test; cặp B ghi giới hạn.
- [ ] Verify chạy trên ảnh ghim digest, kết quả ghi vào broker; `can-i-deploy` của bản chính thức có kết quả và mã thoát.
- [ ] NC-1 → NC-5 đỏ đúng chỗ ở lần chính thức; RS-1 → RS-6 có x/N hay "không kết luận" kèm lý do; toxic đã gỡ.
- [ ] Ngoại lệ của dòng trên: provider verify đỏ vì bug đã duyệt ở HITL #3 thì phần negative không chạy (CDC-13); NC ghi "không kết luận" kèm mã bug ở `triage.md` và báo cáo hoàn tất, TC của NC là "Chưa chạy" ở RTM. (Khuyến nghị; C bài học 5)
  - Feature xong với bug mở; NC chạy lại ở lần chính thức của lần test lại (mục 9); hệ thống mẫu không có bản sửa thì NC giữ "không kết luận" và báo cáo nêu rõ.
  - Không gỡ tương tác có bug khỏi hợp đồng để lấy NC.
- [ ] Một lần chạy chính thức hợp lệ; số test thu khớp số TC tự động hoá; RTM không còn TC "đạt" không có lần chạy hợp lệ.
- [ ] Quét riêng tư sạch; cổng ủy quyền (nếu có) đã có ngày xác nhận.

**Nhóm 2 (sẵn sàng phát hành, chỉ với sản phẩm thật)**: `can-i-deploy` đạt cho môi trường đích; không còn bug High trở lên đang mở trừ chấp nhận rủi ro ghi rõ; thời gian chờ của đường không có circuit breaker đã được chốt.

## 12. CI

- Code mẫu có `.github/workflows/checks.yml` với ba job:
  - `checks`: Node 24, `npm ci`, `npm test`, `check_contract.mjs`, `check_docs.mjs`; không hệ thống được test.
  - Bộ thật trên runner (ảnh ghim digest, broker rỗng, mật khẩu ngẫu nhiên): lần nháp mọi feature của `qa-runs/` so với lần chính thức hợp lệ mới nhất, RTM sinh lại so bản commit; `qa-runs/` rỗng thì không dựng bộ.
  - Gitleaks, ảnh ghim digest.
- CI không bao giờ tạo lần chính thức (cần cổng của người và cây sạch ở máy), nên lần chạy của CI không vào RTM.
- CI xanh nghĩa là lần nháp tái hiện lần chính thức: `node scripts/compare_draft.mjs <feature>` so từng test (0 khớp, 1 khác, 2 đầu vào sai).
- Broker trong CI là broker tạm trên runner, không phải dịch vụ ngoài; kéo ảnh khoảng 4 phút mỗi lần nếu không có cache (BL-78). Lần thăm dò và lần chạy thử đã chạy test trên Node 24 Linux với lockfile sinh trên Windows. (Khuyến nghị; K lần thăm dò và lần chạy thử 2026-12-24)

## Nguồn

- Khung pipeline: [pipeline-principles-core.md](pipeline-principles-core.md) mục 3, 10, 11, 12; thứ tự mục theo topic `database-sql` của kit.
- Quyết định chủ kit 45 (topic viết trước đồ án, SUT PetClinic 4.2.0 qua ảnh Docker, Pact Broker OSS, `node:test`, cặp B viết tay, chịu lỗi bằng Toxiproxy); quyết định chủ kit 36 (giảm trước điểm yếu).
- Tài liệu Pact (consumer test, provider state, selector, phiên bản, `can-i-deploy`), README Toxiproxy, tài liệu Resilience4j: nguồn O đọc 2026-12-24 ([sources-core.md](sources-core.md) mục 2.15).
- Oracle RS, câu hỏi requirement, thời gian, RAM, mục 6.2: lần thăm dò của topic 2026-12-24 (K, ý của kit); code nguồn PetClinic 4.2.0 đọc ở commit ghim.
- Phạm vi bộ mẫu, nhánh provider, API HTTP của broker, CI, ca đỏ của mục 6.2: lần chạy thử code mẫu trên bản copy 2026-12-24 (K).
