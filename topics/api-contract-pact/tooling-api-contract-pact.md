# Công cụ và cấu trúc của đồ án kiểm thử hợp đồng bằng Pact (tooling-api-contract-pact)

Công nghệ, cây thư mục, môi trường, lệnh, hợp đồng script, khuôn file, việc cần chỉnh và công cụ agent của code mẫu topic `api-contract-pact`.

- **Topic nền**: không có; code mẫu Node tự đủ
- **Công cụ**: Pact JS 17.1.6, pact-cli 19.0.1, Pact Broker 2.125.0, Toxiproxy 2.13.0, Node ≥ 22, `node:test`
- **Hệ thống mẫu**: Spring PetClinic Microservices 4.2.0, ảnh ghim digest (phiếu [setup-env-api-contract-pact.md](setup-env-api-contract-pact.md))
- **Lần thăm dò**: 2026-12-24, bộ tối thiểu, consumer, verify, `can-i-deploy`, NC-1, NC-3, NC-5, RS-1 → RS-6

## Quy ước

- Lệnh, đường dẫn là của code mẫu; giá trị chỉ đúng với hệ thống mẫu ghi "Ví dụ (PetClinic)".
- Mục 2, 4 là hợp đồng giữa tài liệu và code mẫu của topic; bảng biến môi trường, bảng file, ca đỏ `FG-nn` của test đơn vị ở `readme-starter-api-contract-pact.md` (README của code mẫu sau khi copy). Chỗ nào tài liệu và code mẫu khác nhau thì code mẫu là hành vi thật, tài liệu sửa cùng commit (C-31).
- Đổi hợp đồng ở mục 4, 5 (tên file đầu ra, cột CSV, nhãn cổng, kết cục, mã thoát) là đổi số phụ của kit: sửa script, agent và máy kiểm cùng lúc.
- Số đo là của lần thăm dò trên một máy; chúng minh họa cách đọc, không phải ngưỡng.

## 1. Công nghệ ghim bản

| Thành phần | Bản ghim | Giấy phép | Ghi chú |
|---|---|---|---|
| Pact JS `@pact-foundation/pact` | 17.1.6 | MIT | `PactV3`, `MatchersV3`, `Verifier`; lõi Rust qua FFI dựng sẵn (`pact-core` 20.3.0), không cần Ruby, JDK; đặc tả pact V3 |
| Pact CLI `@pact-foundation/pact-cli` | 19.0.1 | MIT | Chỉ để tra tay (`npx pact broker …`); script gọi API HTTP của broker (`scripts/lib/broker.mjs`); bin `pact-broker` cũ báo lỗi thời |
| Pact Broker | `pactfoundation/pact-broker:3.3.1-pactbroker2.125.0`, digest `sha256:ed3a285d1e54559d5883cec9300f9e7b710cd695827c7de6afbaea040887ce5b` | MIT | Chạy kèm PostgreSQL; `PACT_BROKER_SEED_EXAMPLE_DATA=false`; healthcheck gọi `127.0.0.1` |
| PostgreSQL của broker | `postgres:18.7`, digest `sha256:5bf055c7e002b432aea71501b03b09c53097f68e4456a87529efb48637fae579` | PostgreSQL License | Cùng digest với topic `database-sql`; healthcheck qua TCP (`pg_isready -h 127.0.0.1`) |
| Toxiproxy | `ghcr.io/shopify/toxiproxy:2.13.0`, digest `sha256:5d3dae09bc185dcc5ff6cf43abf6062a4a720aff0c4306a471e773acdcd107aa` | MIT | API ở cổng 8474; ba proxy tạo sẵn từ `toxiproxy.json` |
| config-server | `springcommunity/spring-petclinic-config-server:4.2.0`, `sha256:63d14a47978ef804cf46d67e46a425d7eb022a2991e2a44aadb5939ae951d6f0` | Apache-2.0 | Profile `native`, đọc file cấu hình đã ghim |
| discovery-server | `…-discovery-server:4.2.0`, `sha256:b91c005b563c4c67aa66c5ff5f42bd7ed1a96d6b201e36ef1fe3e332c047b29a` | Apache-2.0 | Eureka |
| customers-service | `…-customers-service:4.2.0`, `sha256:ea4071abbc15d7aa2ecd0753b860220647d0742957afb7ee24db3c3422f42d55` | Apache-2.0 | HSQLDB trong bộ nhớ |
| visits-service | `…-visits-service:4.2.0`, `sha256:a23330bd7f868739bafa960532b5471733d80bd9dfca9c0935454b682107cf26` | Apache-2.0 | HSQLDB trong bộ nhớ |
| api-gateway | `…-api-gateway:4.2.0`, `sha256:f33b7363c66538ef9bea970c42a2464fcf410bdccc315fa5f42911402421fc8a` | Apache-2.0 | Có `client.js` của frontend; actuator mở hết |
| Node | ≥ 22 (lần thăm dò: 26.1.0 trên máy, 24.24.0 trong container Linux) | MIT | `engines` của Pact JS là `>=22` |
| Docker, Docker Compose | Docker Desktop hay Docker Engine có Docker Compose | | Lần thăm dò: Docker Desktop 29.4.2, context `default` |

- Không bundle code nguồn hay ảnh vào đồ án: chỉ ghi URL theo commit, SHA-256, tên ảnh và digest (CDC-02, CDC-03).
- Tiền tố `…` ở bảng là `springcommunity/spring-petclinic`.

## 2. Cấu trúc thư mục

- **Thư mục bỏ qua**: `node_modules`, `test-results`, `sut/downloads` (gói npm, lần nháp và log, file nguồn tải về)

```
docker-compose.yml          bộ tối thiểu: digest ghim; cổng 127.0.0.1; mật khẩu PostgreSQL của broker từ QA_BROKER_DB_PASSWORD
qa-targets.json             đích được phép: http://127.0.0.1:{8080,8081,8082,8761,8474,9292} (8761: Eureka, chỉ đọc)
package.json  package-lock.json
sut/sources.json            URL theo commit + SHA-256 của client.js và file cấu hình
sut/downloads/              file tải về (không commit): vendor/client.js, cfg/*.yml
toxiproxy.json              proxy tạo sẵn: visits, customers (trên đường gọi), visits-offroute :18082 (RS-NC)
scripts/
  fetch_sources.mjs  stack.mjs  run_tests.mjs  check_contract.mjs  check_docs.mjs  check_target.mjs
  compare_draft.mjs  build_rtm.mjs  repro.mjs
  lib/{env,gates,record,reporter,nodetest,pactfiles,broker,toxi,eureka,nc,docker,contract,csv}.mjs
tests/
  consumer/<feature>/*.pact.test.mjs     cặp A (import sut/downloads/vendor/client.js), cặp B (ghi file:dòng Java)
  provider/<feature>/*.verify.test.mjs   Verifier + state handler hộp đen
  resilience/<feature>/*.rs.test.mjs     RS-n, x/N
  negative/<feature>/*.nc.test.mjs       NC-n, mỗi ca chạy tiến trình con, chỉ đạt khi đỏ đúng tương tác, đúng đường mismatch
  unit/                                  test đơn vị của script (ca đỏ của máy kiểm)
pacts/                      pact của lần chạy chính thức (commit, để đọc)
test-results/contract-draft/<feature>/   hồ sơ lần nháp (không commit)
.github/workflows/checks.yml             CI: test đơn vị, máy kiểm, bộ thật trên runner, nháp so chính thức, Gitleaks
qa-runs/<feature>/
  intake.md  q-and-a.md  contract-plan.md  viewpoint.csv  test-cases.csv  requirement/requirement.md
  triage.md  defects.md  evidence/bugs/<BUG>/repro.json  rtm.md (sinh)  run-results/  reviews/
```

- Bảng file đầy đủ (gồm `.gitignore`, `.gitattributes`, feature mẫu `example`, test đơn vị): `readme-starter-api-contract-pact.md`.

## 3. Dựng môi trường

- Cài gói: `npm ci` (lockfile sinh trên Windows có mục nhị phân Linux; lần thăm dò cài được trong `node:24-bookworm-slim`).
- Tải nguồn: `node scripts/fetch_sources.mjs` (cần mạng ngoài một lần mỗi file; sau đó chạy offline).
- Dựng bộ: `node scripts/stack.mjs up` (đường thẳng) hay `node scripts/stack.mjs up --via-proxy` (customers-service, visits-service đăng ký Eureka bằng tên `toxiproxy`); `--fresh` gỡ volume trước (broker rỗng); `node scripts/stack.mjs status`; gỡ bằng `node scripts/stack.mjs down`.
- Bí mật: `QA_BROKER_DB_PASSWORD` (mật khẩu PostgreSQL của broker) bắt buộc cho `stack.mjs up` và lần chính thức; gõ ở dòng lệnh hay CI đặt, compose dừng khi thiếu; không file nào có commit chứa mật khẩu. Broker không có xác thực, chỉ mở trên `127.0.0.1`.
- Biến môi trường khác (địa chỉ của bộ, Docker context, nhánh provider, môi trường của `can-i-deploy`) và biến do script đặt cho tiến trình test: bảng ở `readme-starter-api-contract-pact.md`.
- Docker gọi bằng context đã định; trên Git Bash, tham số có đường dẫn trong container có thể bị đổi (như topic `database-sql`). (Khuyến nghị; K lần thăm dò 2026-12-24)
- Script Node đặt `process.exitCode` thay `process.exit()` ngay sau `fetch`: Node 26 trên Windows từng in lỗi khẳng định của libuv khi thoát như vậy (CDC-19).

Ví dụ (PetClinic) đo ở lần thăm dò: kéo 7 ảnh 244 giây; `up --wait` 48 giây; restart gateway tới healthy 13 giây; đổi đăng ký hai service 27 giây; gateway đi đúng đường mới sau khoảng 40 giây (LCDC-07).

## 4. Lệnh và hợp đồng script

| Việc | Lệnh | Ai chạy |
|---|---|---|
| Tải, kiểm nguồn | `node scripts/fetch_sources.mjs [--check]` | orchestrator (bước 0), khi đổi nguồn; `--check` chỉ kiểm (`stack.mjs`, `run_tests.mjs` gọi) |
| Dựng, gỡ bộ | `node scripts/stack.mjs up [--via-proxy] [--fresh] \| down \| status` | orchestrator; `run_tests.mjs` tự gọi |
| Kiểm đích trước công cụ khác | `node scripts/check_target.mjs <url> [<url> …]` | mọi agent, trước `curl` hay công cụ khác |
| Máy kiểm test hợp đồng | `node scripts/check_contract.mjs [file…]` | script-gen-pact, qa-reviewer; `run_tests.mjs` tự gọi |
| Máy kiểm tài liệu | `node scripts/check_docs.mjs [feature]` | mọi agent viết tài liệu, qa-reviewer |
| Lần nháp | `node scripts/run_tests.mjs <feature> --draft [--part=consumer\|provider\|resilience\|negative]` | script-gen-pact, qa-reviewer |
| Lần chính thức | `node scripts/run_tests.mjs <feature> --official` (đủ bốn phần) | chỉ executor-pact, sau cổng HITL |
| So nháp với chính thức | `node scripts/compare_draft.mjs <feature>` | CI; script-gen-pact trước khi đẩy |
| RTM | `node scripts/build_rtm.mjs <feature>` | orchestrator, sau lần chính thức |
| Tái hiện bug | `node scripts/repro.mjs <feature> <BUG-nn> [--times=N]` | bug-reporter |

Mã thoát:

| Script | Mã thoát |
|---|---|
| `fetch_sources.mjs` | 0 xong; 1 sai SHA-256 (xoá file tạm, in đủ hai giá trị 64 ký tự) hay không tải được; lỗi 5xx, 429 và lỗi mạng thử lại, tổng 3 lần, giãn cách tăng dần hay theo `Retry-After` (tối đa 30 s); lỗi 4xx khác và sai SHA-256 không thử lại (LCDC-16) |
| `stack.mjs up` | 0 / 1 / 2; `up` kiểm digest từng container, cổng chỉ `127.0.0.1`, chờ healthy; với `--via-proxy` chờ Eureka và chứng minh gateway đi qua proxy bằng độ trễ thử |
| `check_target.mjs` | 0 mọi URL trong `qa-targets.json`; 1 có URL ngoài danh sách; 2 thiếu tham số, danh sách sai dạng |
| `check_contract.mjs` | 1 khi có lỗi |
| `check_docs.mjs` | 1 khi có lỗi; luật 12 đo phần mở đầu như `wc -w`: `README.md` trên 85 từ là lỗi, trên 80 là cảnh báo; `docs/*.md` (trừ `docs/qa-kit/`) trên 85 là cảnh báo |
| `compare_draft.mjs` | 0 khớp; 1 khác; 2 đầu vào sai. Chưa có lần chính thức: lần nháp phải đủ bốn phần (không `--part`) và `passed` |
| `run_tests.mjs` | Theo bảng kết cục ở [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 6.1; 2 khi đầu vào sai hay cổng chưa mở |

**`run_tests.mjs`**:

- Đúng một trong `--draft` / `--official`. Mã 2 khi thiếu `qa-runs/<feature>/`, `check_contract.mjs` lỗi, đích ngoài `qa-targets.json`, nguồn sai SHA-256.
- `--official` thêm: nhãn cổng `Chốt HITL #0`, `#1`, `#2` đã điền; file quyết định đã commit; consumer version = SHA commit trên cây sạch; dựng lại bộ sạch (`stack.mjs up --fresh --via-proxy`), kiểm container đúng digest và broker chưa có pacticipant nào.
- Thứ tự: thư mục pact riêng của lần chạy → consumer (glob, kiểm số test > 0) → publish (có nhánh) → restart gateway, provider verify với `publishVerificationResult` → `record-deployment` các provider có pact trong lần chạy → `can-i-deploy` → negative → resilience.
  - Negative: từng ca, nhánh riêng, không làm bẩn nhánh của lần chạy.
  - Resilience: đọc `/actuator/circuitbreakers` trước và sau, gỡ mọi toxic ở cuối, kể cả khi lỗi.
  - Lần chính thức chép pact của lần chạy vào `pacts/`.
- Publish, `record-deployment`, `can-i-deploy` đi qua API HTTP của broker (`scripts/lib/broker.mjs`), không qua pact-cli. Broker dựng không có dữ liệu mẫu; `run_tests.mjs` tạo môi trường `production` (`QA_DEPLOY_ENVIRONMENT`) khi broker chưa có.
- Phiên bản consumer: lần chính thức là SHA commit, nhánh là nhánh git hiện tại; lần nháp là `<sha7>-draft.<UTC>`, nhánh `draft`.
- Phiên bản provider: `4.2.0@<8 ký tự digest>` đọc từ `docker-compose.yml`, nhánh `petclinic-4.2.0` (`QA_PROVIDER_BRANCH`). api-gateway vừa là provider (cặp A) vừa là consumer (cặp B); phiên bản provider trên nhánh của consumer sẽ thành bản mới nhất của nhánh đó và che pact cặp B (LCDC-11).
- Consumer test đỏ: kết cục `failed` (mã 1), không publish, không verify, không `can-i-deploy`, không phần negative; provider verify đỏ: không `record-deployment`, không `can-i-deploy`, không phần negative; bước bỏ qua ghi ở `steps.skipped`.
- `record-deployment` chỉ cho provider ghim có pact trong lần chạy (`recordTargets`): provider ghim mà feature không có pact tới thì broker sạch chưa biết, `record-deployment` trả 404 và lần chạy `run-error` tùy thứ tự chạy các feature (LCDC-13).
- `can-i-deploy`: mọi provider mà pact của lần chạy khai báo phải được ghim và có dòng ma trận verify trong chính lần chạy; provider không ghim báo trước khi publish; thiếu là `run-error`, như verify kế thừa. `can-i-deploy` chỉ nói không thì `failed`.
- State handler bọc `guardStates()` (`lib/contract.mjs`): lỗi dựng state ghi `state_error`, lần chạy `run-error`.
- `--part=provider` chạy kèm consumer; `--part=negative` chạy kèm consumer và provider (NC-5 cần pact đã verify); `--part=resilience` chạy riêng.
- Lần nháp ghi hồ sơ ở `test-results/contract-draft/<feature>/`, không ghi `run-results/` hay `pacts/`.

**`check_contract.mjs`** (máy kiểm tĩnh; luật `CC-0` → `CC-13`, ca đỏ `FG-00` → `FG-33` ở `tests/unit/`):

| Luật | Kiểm | Quy tắc |
|---|---|---|
| CC-0 | Consumer test ghi cặp (`// pair: A` hay `// pair: B`) | CDC-05, CDC-08 |
| CC-1 | Cặp A import client từ `sut/downloads/vendor/client.js`, không bản chép | CDC-05 |
| CC-2 | Consumer test không tự ghi file; pact vào thư mục của lần chạy | CDC-05 |
| CC-3 | Thân, header của response dùng matcher (trừ `status`): chuỗi, số, `true` / `false` / `null` ngoài matcher, `equal()`, mảng literal, biến trơn, spread biến là lỗi | CDC-06 |
| CC-4 | Mỗi `given(...)` có handler cùng tên ở provider test của đúng provider | CDC-09 |
| CC-5 | Không selector `latest` trơn | CDC-11 |
| CC-6 | Không test nào ghi vào `sut/downloads/` | CDC-03 |
| CC-7 | Test chịu lỗi ghi x/N bằng `xOfN()`, trong thân test hay qua hàm cùng file gọi `xOfN()` | CDC-15 |
| CC-8 | Tương tác cặp B có `<File>.java:<dòng>`, dòng có trong file Java đã tải | CDC-08 |
| CC-9 | Tên test có mã `TC-nnn` | CDC-19 |
| CC-10 | Test đối chứng âm ghi bản ghi | CDC-14 |
| CC-11 | `test.only`, `only: true` là lỗi; `test.skip` và `skip` trong tùy chọn của `test(...)` là cảnh báo | CDC-19 |
| CC-12 | `stateHandlers` bọc bằng `guardStates()` | CDC-09 |
| CC-13 | Response không khai báo `body` phải ghim thân rỗng bằng header `Content-Length` khớp `regex('^0$', '0')` (trừ 204, 304); thân không ghim được thì chú thích `// CC-13: <lý do>` trong test, máy hạ thành cảnh báo | CDC-06 |

- Giới hạn của CC-3 (máy kiểm tĩnh, không chạy code): không lần theo giá trị của biến (body dựng trong biến bị báo lỗi, không được đọc); `includes()` vẫn được nhận; chuỗi đứng ngay trước dấu `:` của toán tử ba ngôi ngoài matcher có thể bị đọc như khoá. Phần này qa-reviewer soát tay (CK-CDC-08).
- Giới hạn của CC-7, CC-11: CC-7 lần theo hàm định nghĩa trong cùng file (khai báo `function` hay gán cho `const`), không đọc hàm import từ file khác; CC-11 chỉ đọc `skip` trong đối số tùy chọn của `test(...)`, nên khoá `skip` của object khác (vd giá trị hàm trợ giúp trả về) không bị báo, còn `t.skip()` trong thân test không được máy bắt (kết cục `incomplete` của lần chạy vẫn bắt).
- Giới hạn của CC-13:
  - Chỉ nhận cách ghim bằng `Content-Length`; provider trả thân rỗng kiểu chunked (không có `Content-Length`) thì cách ghim này đỏ trên provider đúng, dùng lý do `// CC-13:`.
  - Thân JSON `null` (4 byte) không ghim được bằng matcher của Pact: test ghi `// CC-13: <lý do>`, `contract-plan.md` ghi ở mục "Giới hạn đã biết", handler của state kiểm thân trước tương tác; qa-reviewer soát lý do (CK-CDC-08).

**Hồ sơ lần chạy** (`run-results/run-<UTC>.json`, ghi qua `scripts/lib/record.mjs`): kết cục, mã thoát, commit, consumer version, provider version, digest từng container, SHA-256 nguồn, kết quả từng test theo phần, số test thu và số báo, kết quả `can-i-deploy`, kết quả từng NC, x/N từng RS, bộ đếm circuit breaker trước / sau, toxic còn lại sau dọn. Khoá chính xác ở code mẫu.

## 5. Khuôn file

**`viewpoint.csv`** (9 cột: 8 cột của khuôn chung, thêm `pair`):

```
viewpoint_id,axis,description,priority,linked_ac,scope,source,screen,pair
VP-01,error-path,"Owner không tồn tại: consumer báo không tìm thấy",high,AC-2,in,Q3,,A
```

- 8 cột đầu theo nghĩa ở khuôn chung của topic web (`screen` để trống); `scope` là `in` hay `out`, ghi cả điểm ngoài phạm vi kèm `source`.
- `axis`: `interaction`, `field`, `provider-state`, `error-path`, `deploy`, `negative-control`, `resilience`.
- `pair`: `A`, `B` hay trống (điểm không gắn cặp).
- `check_docs.mjs`: `viewpoint_id` của `test-cases.csv` không có trong `viewpoint.csv` là lỗi, để trống là cảnh báo.

**`test-cases.csv`** (19 cột: 16 cột của khuôn chung, thêm `part`, `pair`, `contract_ref`):

```
tc_id,viewpoint_id,title,preconditions,steps,expected_result,test_data_ref,priority,type,technique,automation_feasibility,linked_ac,tags,status,notes,screen,part,pair,contract_ref
TC-001,VP-03,"Chi tiết owner có lượt khám","State: owner có pet có lượt khám","1. Consumer test IA-01; 2. Verify trên gateway","Pact sinh từ client.js; verify đạt",IA-01,high,contract,Error Guessing,automatable,AC-1,contract,approved,"",,consumer,A,IA-01
```

- 16 cột đầu theo nghĩa ở khuôn chung của topic web (`viewpoint_id`, `screen` để trống khi không dùng); nhiều giá trị trong một ô ngăn bằng `;`.
- `part`: `consumer`, `provider`, `negative`, `resilience` (khớp `--part` của `run_tests.mjs`), `manual` (TC chạy tay, không có phần tự động).
- `pair`: `A`, `B` hay trống; `contract_ref`: `IA-nn`, `IB-nn`, `NC-n`, `RS-n` hay `RS-NC` của `contract-plan.md`; nhiều mã ngăn bằng `;` (vd `IA-01;IA-02`).

**`contract-plan.md`**: khung ở [template-contract-plan-api-contract-pact.md](template-contract-plan-api-contract-pact.md).

**Nhãn cổng** (`run_tests.mjs --official` và `check_docs.mjs` dùng chung `scripts/lib/gates.mjs`): `- **Chốt HITL #0**:` ở `intake.md`, `- **Chốt HITL #1**:` ở `q-and-a.md`, `- **Chốt HITL #2**:` ở `contract-plan.md`.

- Giá trị đã điền có dạng `YYYY-MM-DD, <người duyệt>` (ngày có thật, tên hay vai).
- `Chốt HITL #0` gộp vào HITL #1: `gộp HITL #1, YYYY-MM-DD, <người duyệt>` (khuôn của `template-intake-core.md`).
- Cổng ủy quyền theo khuôn của `template-intake-core.md`: `ủy quyền cho <agent>, xem bảng Cổng ủy quyền …`, kèm dòng có ngày ở bảng "Cổng ủy quyền" của `q-and-a.md`.
- Không tính: còn `<…>`, thiếu ngày, ngày sau hôm nay, chữ như `chưa`, `không`, `TBD`.

**`evidence/bugs/<BUG-nn>/`**: `repro.json` (request tái hiện viết tay: GET, HEAD hay POST có thân), log verify hay x/N liên quan, `repro-output.txt` do `repro.mjs` ghi (N ≥ 2 lần, bí mật đã che); thân phản hồi chỉ vài dòng.

## 6. Code mẫu: việc cần chỉnh khi dùng hệ thống khác

- **Tên hệ thống cũ**: không có (PetClinic là hệ thống mẫu của topic; giá trị riêng gom ở các file dưới)

| File | Chỉnh gì | Vì sao |
|---|---|---|
| `qa-targets.json` | Đích đã duyệt ở HITL #0 | Mọi request, lệnh Toxiproxy kiểm danh sách này (C-47, CDC-01) |
| `docker-compose.yml`, `toxiproxy.json` | Ảnh và digest, cổng chỉ `127.0.0.1`, proxy và upstream của đường chịu lỗi | Môi trường lặp lại được (CDC-02, CDC-16) |
| `sut/sources.json` | URL theo commit, SHA-256 của code consumer và cấu hình | Nguồn kiểm được (CDC-03) |
| `scripts/lib/env.mjs`, `scripts/lib/eureka.mjs` | Tên pacticipant, cổng, proxy và owner của RS, cách đổi đường | Giá trị riêng ở một chỗ |
| `tests/<phần>/<feature>/` | Test của feature | Feature mới |
| `tests/<phần>/example/`, `qa-runs/example/` | Giữ làm smoke của bước 0 (`run_tests.mjs example --draft`); gỡ cùng lúc khi không cần | Bộ mẫu chứng minh môi trường và gác; dữ liệu test đơn vị ở `tests/unit/fixtures/example/` |
| `.github/workflows/checks.yml` | Nhánh chính khi khác `main` | CI chạy nháp mọi feature, so với lần chính thức |
| Còn lại (`run_tests.mjs`, `check_contract.mjs`, `check_docs.mjs`, `compare_draft.mjs`, `build_rtm.mjs`, `repro.mjs`, các file `lib/` khác, test đơn vị) | Không chỉnh | Máy kiểm của quy tắc |

- Hệ thống không dùng Eureka: cách đặt Toxiproxy trên đường gọi (đổi URL upstream, simple discovery) phải viết lại ở `lib/eureka.mjs`; lần thăm dò không xây cách dự phòng này. (Khuyến nghị; K lần thăm dò 2026-12-24)
- Consumer không chạy được trên Node: mọi cặp viết tay theo CDC-08; giới hạn ghi rõ ở README đồ án.
- Phạm vi code mẫu: có NC-1, NC-3, NC-5, RS-2, RS-3, RS-NC. Đồ án tự viết trước lần chính thức NC-2, NC-4 (proxy đột biến Node trước provider, cổng thêm vào `qa-targets.json`) và RS-1, RS-4 → RS-6; cỡ việc ước lượng ở mục "Cách dùng" của README topic.
- Phải tự tạo cho mỗi feature: `qa-runs/<feature>/intake.md`, `q-and-a.md`, `contract-plan.md`, `viewpoint.csv`, `test-cases.csv`, `requirement/requirement.md`.

## 7. Bảng công cụ của agent

Topic không có `mcp-api-contract-pact.md`: không agent nào dùng công cụ MCP hay trình duyệt; agent làm việc bằng công cụ tệp và lệnh ở mục 4.

| Agent | Công cụ MCP | Dùng để |
|---|---|---|
| intake | Không có | Phiếu tiếp nhận, danh sách đích; không request trước HITL #0 |
| test-design | Không có | Đọc code nguồn đã tải, request `GET` tới đích đã duyệt, câu hỏi requirement, tương tác nháp |
| test-impl | Không có | `test-cases.csv`, `contract-plan.md` đủ tương tác, state, NC, RS |
| script-gen-pact | Không có | Consumer test, provider verify, NC, RS; `check_contract.mjs`; lần nháp `--draft` |
| executor-pact | Không có | Lần chạy chính thức `--official`; báo orchestrator khi cần dựng lại bộ |
| bug-reporter | Không có | Bug từ `run-<UTC>.json` kèm request tái hiện |
| qa-reviewer | Không có | Soát theo `CK-CDC`, chạy máy kiểm |
| project-manager | Không có | Tiến độ, bảng phủ, báo cáo |

- Dòng `tools:` của agent không đổi lúc copy (lớp công cụ của topic rỗng); kiểm bằng `node tools/check-kit.mjs --project=<đồ án>` ở kit.

## 8. Nâng phiên bản

- Pact JS, pact-cli: đọc ghi chú phát hành từ bản đang ghim; sửa `package.json`, sinh lại `package-lock.json` (kiểm còn mục nhị phân Linux cho CI), chạy test đơn vị, lần nháp đủ bốn phần; NC phải vẫn đỏ đúng chỗ.
- Pact Broker: ghim tag và digest mới ở `docker-compose.yml` và bảng ở mục 1; NC-5 chứng minh lại hành vi kế thừa verify (LCDC-08); kiểm lại API HTTP mà `lib/broker.mjs` gọi.
- Hệ thống mẫu: bản mới là đích mới (HITL #0 bổ sung): tải lại `client.js` và cấu hình theo commit mới, SHA-256 mới; đọc lại code lấy oracle RS; kết quả trước / sau nâng không trộn trong một RTM.

## Nguồn

- Phiên bản, digest, giấy phép, thời gian, bẫy của Node 26, cách nối Toxiproxy qua Eureka: lần thăm dò của topic 2026-12-24 (K, Khuyến nghị).
- Mục 2, 4: hợp đồng chung giữa tài liệu và code mẫu của topic và lần chạy thử code mẫu trên bản copy (cụm 9a, 2026-12-24); khuôn theo `tooling-database-sql.md` mục 2, 4, 5.
- Pact JS, pact-cli, Pact Broker, Toxiproxy: O trang npm, README, release đọc 2026-12-24 ([sources-core.md](sources-core.md) mục 2.15).
