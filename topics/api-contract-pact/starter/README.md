# Code mẫu của topic api-contract-pact

Test hợp đồng, đối chứng âm, chịu lỗi, script chạy và máy kiểm của topic, đã chạy thử trên PetClinic Microservices 4.2.0 cục bộ.

- **Đích khi copy**: gốc repo đồ án; README này thành `docs/qa-kit/readme-starter-api-contract-pact.md`
- **Cần**: Node ≥ 22, Docker (~2 GB RAM, ~4,4 GB đĩa); gói ghim ở `package-lock.json`
- **Chạy được ngay**: `npm ci`, `npm test`, `node scripts/check_contract.mjs`, `node scripts/check_docs.mjs`
- **Cần chỉnh**: theo `tooling-api-contract-pact.md` mục 6

## Mục tiêu

- Pact sinh từ chính code consumer tải theo commit và SHA-256 ghim (cặp A); cặp viết tay ghi `file:dòng` của code Java nó mô phỏng (cặp B).
- Một lần chạy không thể báo đạt sai: không test nào chạy, pact cũ gộp vào, selector `latest` trơn, state không có handler, verify kế thừa, toxic còn sót, proxy không nằm trên đường, bộ đếm circuit breaker cộng dồn, nhãn cổng "chưa duyệt" đều cho kết cục khác `passed` hay lỗi máy kiểm; mỗi cách có một test đơn vị đỏ (`tests/unit/*.test.mjs`, bảng "Ca đỏ của máy kiểm").
- Quy ước link: README này được copy sang `docs/qa-kit/`, còn code mẫu vào gốc repo, nên mọi tên file ghi trong dấu `…`, không làm link.

## Lệnh

```bash
npm ci
node scripts/fetch_sources.mjs                          # client.js, cấu hình config-server, file Java tham chiếu (SHA-256 ghim)
export QA_BROKER_DB_PASSWORD="$(openssl rand -hex 16)"  # gõ ở dòng lệnh, không ghi vào file
node scripts/stack.mjs up --via-proxy                   # dựng bộ, gateway đi qua Toxiproxy
node scripts/run_tests.mjs example --draft              # lần nháp đủ bốn phần
node scripts/stack.mjs down                             # gỡ bộ (xoá volume, giữ ảnh)
```

- `node scripts/check_target.mjs <url> [<url> …]`: mã thoát 0 khi mọi URL có trong `qa-targets.json`, 1 khi có URL ngoài danh sách, 2 khi thiếu tham số hay danh sách sai dạng; mọi đích phải là `127.0.0.1` (hay `localhost`, `[::1]`).
- `node scripts/fetch_sources.mjs --check`: chỉ kiểm file đã tải, không tải (`stack.mjs`, `run_tests.mjs` gọi).
- `node scripts/stack.mjs up [--via-proxy] [--fresh] | down | status`: `--fresh` gỡ volume trước (broker rỗng); `status` in container, digest, đường của `VISITS-SERVICE`, toxic còn lại.

## Biến môi trường

| Biến | Mặc định | Dùng để |
|---|---|---|
| `QA_BROKER_DB_PASSWORD` | không có; bắt buộc cho `stack.mjs up` và lần chính thức | Mật khẩu PostgreSQL của broker (compose đọc; không file nào chứa nó) |
| `QA_DOCKER_CONTEXT` | `default` | Docker context của mọi lệnh `docker` (`--context`) |
| `QA_GATEWAY_URL`, `QA_CUSTOMERS_URL`, `QA_VISITS_URL`, `QA_EUREKA_URL`, `QA_TOXIPROXY_URL`, `QA_BROKER_URL` | `http://127.0.0.1:8080`, `8081`, `8082`, `8761`, `8474`, `9292` | Địa chỉ của bộ; phải có trong `qa-targets.json` |
| `QA_PROVIDER_BRANCH` | `petclinic-4.2.0` | Nhánh của phiên bản provider khi publish kết quả verify |
| `QA_DEPLOY_ENVIRONMENT` | `production` | Môi trường broker của `record-deployment`, `can-i-deploy` |
| `QA_ALLOWED_TARGETS` | không có | Danh sách đích thay `qa-targets.json` (ngăn bằng dấu phẩy) |
| `QA_PACT_DIR`, `QA_PROPS_FILE`, `QA_CONSUMER_VERSION`, `QA_CONSUMER_BRANCH`, `QA_PUBLISH`, `QA_PROVIDER_VERSION_<PROVIDER>`, `QA_PACT_DIR_MAIN` | do `run_tests.mjs` đặt | Thư mục pact của lần chạy, bản ghi x/N và đối chứng âm, phiên bản, nhánh, publish kết quả verify |
| `QA_NC`, `QA_PACT_URLS` | do test đối chứng âm đặt cho tiến trình con | Móc đột biến của consumer test; verify một file pact thay broker. `run_tests.mjs` gỡ hai biến này khỏi phần thường |
| `QA_EUREKA_PREFER_IP`, `QA_VISITS_HOST`, `QA_CUSTOMERS_HOST` | do `stack.mjs` đặt | Đăng ký Eureka bằng tên `toxiproxy` ở chế độ chịu lỗi |

## Lần chạy

- Phiên bản consumer: lần chính thức là SHA commit (cây sạch), nhánh là nhánh git hiện tại; lần nháp là `<sha7>-draft.<UTC>`, nhánh `draft`.
- Phiên bản provider: `4.2.0@<8 ký tự digest của ảnh>` đọc từ `docker-compose.yml` (vd `4.2.0@f33b7363`), nhánh `petclinic-4.2.0`: khác nhánh consumer, vì api-gateway vừa là provider (cặp A) vừa là consumer (cặp B); phiên bản provider trên nhánh `main` sẽ thành bản mới nhất của nhánh và che pact của cặp B.
- Broker chạy với `PACT_BROKER_SEED_EXAMPLE_DATA=false` (không có "Example App", "Example API" lúc dựng); `run_tests.mjs` tạo môi trường `production` khi broker chưa có.
- Consumer test đỏ: kết cục `failed` (mã 1), không publish, không verify; provider verify đỏ: không `record-deployment`, không `can-i-deploy`, không chạy phần negative (ghi ở `steps.skipped`).
- `can-i-deploy` kiểm từng provider mà pact của lần chạy khai báo (không chỉ provider có trong câu trả lời của broker); thiếu dòng matrix, verify không của lần chạy hay provider không ghim là `run-error`.
- `compare_draft.mjs` khi chưa có lần chính thức: lần nháp phải chạy đủ bốn phần (không `--part`) và đạt.
- `--part=provider` chạy kèm consumer; `--part=negative` chạy kèm consumer và provider (NC-5 cần pact đã verify); `--part=resilience` chạy riêng.
- Lần chính thức dựng lại bộ sạch (`stack.mjs up --fresh --via-proxy`), kiểm broker không có pacticipant nào, rồi chạy đủ bốn phần; pact của lần chạy chép vào `pacts/`.
- Kết cục, mã thoát: `passed` 0; `failed`, `incomplete` 1; đầu vào sai, cổng chưa mở 2; `run-error`, `invalid-env` 3 (chi tiết ở đầu `scripts/lib/record.mjs`).
- Bộ mẫu có NC-1, NC-3, NC-5 và RS-2, RS-3, RS-NC; NC-2, NC-4 (proxy đột biến) và RS-1, RS-4 → RS-6 chưa có trong code mẫu.

## Máy kiểm `check_contract.mjs`

| Luật | Kiểm |
|---|---|
| CC-0 | Consumer test có dòng `// pair: A` hay `// pair: B` |
| CC-1 | Cặp A import client từ `sut/downloads/vendor/client.js`, không bản chép, không bản tự viết |
| CC-2 | Consumer test không import `fs`, không tự ghi file; `PactV3` nhận `dir: pactDir()` |
| CC-3 | Thân và header của response dùng matcher: chuỗi, số, `true` / `false` / `null` ngoài lời gọi matcher (trừ `status`), `equal()`, mảng literal, biến trơn, spread biến là lỗi; móc NC viết tại chỗ (`NC === 'NC-n' ? … : …`) có giá trị là matcher thì được |
| CC-4 | Mỗi `given('<state>')` có handler cùng tên trong `stateHandlers` của provider test của đúng provider |
| CC-5 | `consumerVersionSelectors` không có `latest` trơn (`{ latest: true }` hay chỉ kèm `consumer`) |
| CC-6 | Không test nào ghi vào `sut/downloads` hay `client.js` |
| CC-7 | Mỗi test chịu lỗi ghi x/N bằng `xOfN()`, trong thân test hay qua hàm cùng file gọi `xOfN()` |
| CC-8 | Mỗi tương tác cặp B có chú thích `<File>.java:<dòng>`; dòng có trong file Java đã tải |
| CC-9 | Tên test có mã `TC-nnn` |
| CC-10 | Mỗi test đối chứng âm ghi bản ghi bằng `negativeControl()` |
| CC-11 | `test.only`, `only: true` là lỗi; `test.skip` và `skip` trong tùy chọn của `test(...)` là cảnh báo |
| CC-12 | `stateHandlers` của provider test bọc bằng `guardStates(t, { … })`: lỗi dựng state được ghi lại, lần chạy thành `run-error` (CDC-09) |
| CC-13 | Response không khai báo `body` ghim thân rỗng bằng header `Content-Length` khớp `regex('^0$', '0')` (trừ 204, 304); không ghim được thì chú thích `// CC-13: <lý do>`, máy hạ thành cảnh báo |

Giới hạn của CC-3 (máy kiểm tĩnh, không chạy code): giá trị của biến không được lần theo, nên body dựng trong biến bị báo lỗi chứ không được đọc; matcher `includes()` vẫn được chấp nhận (so một phần chuỗi); khoá viết bằng chuỗi đứng trước dấu `:` của toán tử ba ngôi ngoài matcher có thể bị đọc như khoá. Giới hạn của CC-7, CC-11, CC-13 ở `tooling-api-contract-pact.md` mục 4.

## Ca đỏ của máy kiểm (`tests/unit/false-green.test.mjs` FG-00 → FG-26, `tests/unit/fix-round.test.mjs` FG-27 → FG-31, `tests/unit/project-lessons.test.mjs` FG-32, FG-33)

| Mã | Cách báo đạt sai | Máy bắt bằng |
|---|---|---|
| FG-00 | Mốc: lần chạy sạch cho `passed`, mã thoát 0 | `lib/record.mjs` |
| FG-01, FG-02 | Consumer không import `client.js` đã tải, hay import bản chép | CC-1 |
| FG-03 | Pact cũ gộp vào: thư mục pact đã có, tương tác không khai báo, file cũ hơn lần chạy, thiếu cặp | `lib/pactfiles.mjs`, `run-error` |
| FG-04 | Selector `latest` trơn | CC-5 |
| FG-05 | State không có handler | CC-4 |
| FG-06 | Toxic hay proxy tắt còn sót; ca lỗi giữa chừng | `withToxic` dọn trong `finally`; `invalid-env` |
| FG-07 | Proxy không nằm trên đường (Eureka, thử latency) | `lib/eureka.mjs` `routeVerdict`; `invalid-env` |
| FG-08 | Bộ đếm circuit breaker cộng dồn, breaker đã OPEN trước ca | `breakerDelta`, `rsPrecondition`; ca thành `todo`, kết cục `incomplete` |
| FG-09 | `can-i-deploy` đạt nhờ verify kế thừa từ lần khác | `verifiedThisRun`; `run-error` |
| FG-10 | Không test nào chạy (glob không khớp thoát 0), số thu khác số báo | `lib/record.mjs`; `run-error` |
| FG-11 | Nhãn cổng "chưa duyệt", ngày tương lai, ô `<…>` | `lib/gates.mjs` |
| FG-12 | Biến móc đột biến lọt vào phần thường | `scrubEnv` |
| FG-13 | Đối chứng âm đỏ vì lý do khác hay đỏ nhiều tương tác | `lib/nc.mjs` `ncVerdict` |
| FG-14 → FG-17 | Test không mã TC (gồm file test không nạp được), mã thoát lệch kết quả, test bị huỷ, skipped / todo, `can-i-deploy` nói không | `lib/record.mjs` |
| FG-18, FG-19 | Lần chính thức: consumer version khác SHA commit, cây bẩn; broker không sạch | `officialIssues`, `isFresh` |
| FG-20 → FG-25 | Consumer tự ghi pact, giá trị cứng, cặp B thiếu `file:dòng`, RS thiếu x/N, NC sửa nguồn đã tải, NC không ghi bản ghi | CC-2, CC-3, CC-8, CC-7, CC-6, CC-10 |
| FG-26 | Mốc: cây test tốt không có lỗi máy kiểm | `check_contract.mjs` |
| FG-27 | Consumer test đỏ thật bị tính là lần chạy hỏng: phải là `failed` (mã 1); tương tác thiếu của test đỏ không là lỗi chạy; publish, provider, negative bỏ qua và ghi ở `steps.skipped` | `run_tests.mjs` `afterConsumer` |
| FG-28 | `can-i-deploy` đạt dù một provider có pact của lần chạy không có dòng matrix hay chưa verify trong lần chạy; provider không ghim | `run_tests.mjs` `deployIssues`; `run-error` |
| FG-29 | State handler ném lỗi mà Verifier vẫn cho tương tác đạt (đã thấy ở lần chạy thật) hay đỏ như lỗi hợp đồng | `guardStates`, `lib/record.mjs`; `run-error` |
| FG-30 | State handler không bọc `guardStates` | CC-12 |
| FG-31 | `equal()`, mảng literal, spread biến, biến trơn trong response | CC-3 |
| FG-32 | `record-deployment` cho provider ghim mà feature không có pact tới: broker sạch trả 404, lần chạy `run-error` tùy thứ tự chạy các feature | `run_tests.mjs` `recordTargets` |
| FG-33 | Tương tác không khai báo thân: Pact không so thân, provider trả `{}` vẫn verify xanh | CC-13 |

## File

| File | Là gì | Dùng khi nào | Ai đọc, ai ghi | Chỉnh cho hệ thống mới |
|---|---|---|---|---|
| `.gitattributes` | Lưu văn bản LF ở mọi máy | Copy cùng code mẫu, trước commit đầu | Người dựng dự án | Không |
| `.gitignore` | Không commit `node_modules/`, `test-results/`, `sut/downloads/`, `.env` | Trước commit đầu | Người dựng dự án | Thêm dòng cho thư mục riêng |
| `.github/workflows/checks.yml` | CI: test đơn vị và máy kiểm; bộ thật trên runner (ảnh ghim digest, broker sạch, mật khẩu ngẫu nhiên), lần nháp mọi feature so với lần chính thức, RTM sinh lại so bản commit; Gitleaks ảnh ghim digest; `qa-runs/` rỗng thì không dựng bộ | Mỗi push lên `main`, mỗi pull request | Người dựng dự án | Nhánh chính khác `main` |
| `package.json` | Gói ghim đúng bản, lệnh `npm test`; tên gói `<ten-do-an>` do `kickoff-copy.mjs --name` điền | `npm ci` | Mọi agent chạy lệnh | Tên gói |
| `package-lock.json` | Mọi gói đúng bản (có mục nhị phân Linux cho CI) | `npm ci` | npm | Sinh lại khi đổi gói |
| `docker-compose.yml` | Bộ PetClinic tối thiểu, Toxiproxy, Pact Broker trên PostgreSQL; digest ghim, cổng `127.0.0.1`, config-server `native` trên cấu hình đã tải | `stack.mjs` | executor-pact | Ảnh, digest, cổng của hệ thống mới |
| `toxiproxy.json` | Proxy `visits`, `customers` trên đường gọi; `visits-offroute` không nằm trên đường nào (RS-NC) | Toxiproxy khởi động | script-gen-pact | Proxy của đường chịu lỗi mới |
| `qa-targets.json` | Đích được phép, chỉ `127.0.0.1` | Mọi request | Người dựng dự án ghi; `check_target.mjs` đọc | Đích đã duyệt ở HITL #0 |
| `sut/sources.json` | URL theo commit, SHA-256 của `client.js`, cấu hình config-server, file Java tham chiếu | `fetch_sources.mjs` | Người dựng dự án | Nguồn của hệ thống mới |
| `scripts/fetch_sources.mjs` | Tải, kiểm SHA-256 (sai thì xoá file tạm, in đủ hai giá trị), thử lại lỗi 5xx, 429 và lỗi mạng, `--check` chỉ kiểm | Bước 0, trước mọi lần chạy | orchestrator | Không |
| `scripts/stack.mjs` | `up [--via-proxy] [--fresh]`, `down`, `status`: digest, cổng, chờ gateway, chứng minh đường qua proxy | Dựng, gỡ bộ; `run_tests.mjs` gọi | orchestrator, executor-pact | Không |
| `scripts/run_tests.mjs` | Một lần chạy `--draft` / `--official`: cổng, file đã commit, digest, broker sạch, bốn phần, `can-i-deploy`, dọn toxic; ghi `run-<UTC>.json` + `.log` | Mọi lần chạy | script-gen-pact (nháp), executor-pact (chính thức) | Không |
| `scripts/check_contract.mjs` | Máy kiểm tĩnh test hợp đồng CC-0 → CC-13 | `run_tests.mjs` gọi, CI | script-gen-pact, qa-reviewer | Không |
| `scripts/check_docs.mjs` | Máy kiểm tài liệu: LF, link, khuôn `test-cases.csv`, `viewpoint.csv`, mã (viewpoint_id trỏ tới `viewpoint.csv`, trống thì cảnh báo), cổng, riêng tư, mật khẩu trong kết quả, kết luận review, chữ hẹn theo bước, độ dài phần mở đầu của `README.md` và `docs/` (luật 12) | Trước lượt soát, CI | Mọi agent viết tài liệu, qa-reviewer | Không |
| `scripts/check_target.mjs` | Máy kiểm đích, chỉ nhận `127.0.0.1` | Trước mọi công cụ khác gửi request | Mọi agent | Không |
| `scripts/compare_draft.mjs` | So lần nháp với lần chính thức hợp lệ mới nhất từng test | CI, trước khi đẩy | Máy, script-gen-pact | Không |
| `scripts/build_rtm.mjs` | RTM `qa-runs/<feature>/rtm.md` từ lần chạy chính thức hợp lệ, cột Bug từ `defects.md` | Sau lần chạy chính thức | orchestrator, bug-reporter | Không |
| `scripts/repro.mjs` | Chạy `evidence/bugs/<BUG>/repro.json` N ≥ 2 lần (GET, HEAD, POST có thân), ghi `repro-output.txt`, che bí mật | Bước 6 | bug-reporter | Không |
| `scripts/lib/env.mjs` | Địa chỉ, Docker context, tên pacticipant, proxy và owner của RS | Mọi script, test | Script | Tên pacticipant, cổng, proxy |
| `scripts/lib/gates.mjs` | Nhãn cổng HITL #0 → #2 (dạng có ngày, gộp, ủy quyền), file chưa commit, HEAD | `run_tests.mjs`, `check_docs.mjs` | Script | Không |
| `scripts/lib/record.mjs` | Kết cục, mã thoát, `code_hash` | `run_tests.mjs`, `build_rtm.mjs`, `compare_draft.mjs` | Script | Không |
| `scripts/lib/reporter.mjs` | Reporter của `node --test`: mỗi test một dòng JSON, chỗ hỏng trong file test | `run_tests.mjs` | Script | Không |
| `scripts/lib/nodetest.mjs` | Chạy một phần, đọc báo cáo, lọc biến móc đột biến, đọc x/N | `run_tests.mjs` | Script | Không |
| `scripts/lib/pactfiles.mjs` | Thư mục pact riêng mỗi lần chạy, so pact với tương tác khai báo | `run_tests.mjs` | Script | Không |
| `scripts/lib/broker.mjs` | API Pact Broker: publish, record-deployment, can-i-deploy; broker sạch; verify của chính lần chạy | `run_tests.mjs`, test NC-5 | Script | Không |
| `scripts/lib/toxi.mjs` | API Toxiproxy, `withToxic`, toxic còn sót | `stack.mjs`, `run_tests.mjs`, test RS | Script | Không |
| `scripts/lib/eureka.mjs` | Instance Eureka, chứng minh đường qua proxy, circuit breaker trước / sau, lời gọi owner | `stack.mjs`, test RS | Script | Cách đổi đường khi không dùng Eureka |
| `scripts/lib/nc.mjs` | Phán quyết đối chứng âm: đỏ đúng chỗ, đúng số tương tác | Test NC | Script | Không |
| `scripts/lib/docker.mjs` | Lệnh `docker --context`, dịch vụ của compose, kiểm container | `stack.mjs`, `run_tests.mjs` | Script | Không |
| `scripts/lib/contract.mjs` | Trợ giúp của file test: `pactDir`, `ncCase`, `consumerBranch`, `target`, `xOfN`, `negativeControl`, `note`, `guardStates` | Mọi test hợp đồng | script-gen-pact | Không |
| `scripts/lib/csv.mjs` | Đọc CSV | `check_docs.mjs`, `build_rtm.mjs` | Script | Không |
| `tests/consumer/example/owner-details.pact.test.mjs` | Cặp A, TC-001, TC-002: `client.js` thật, owner có lượt khám, owner không tồn tại; móc NC-1, NC-3, NC-5 | Bước 0, CI | script-gen-pact | Gỡ cùng bộ mẫu (tooling mục 6) |
| `tests/consumer/example/visits-for-pets.pact.test.mjs` | Cặp B, TC-003: mô hình viết tay của `VisitsServiceClient.java` | Như trên | script-gen-pact | Như trên |
| `tests/provider/example/api-gateway.verify.test.mjs` | TC-004: verify gateway, state handler hộp đen, selector theo nhánh; `QA_PACT_URLS` cho NC-3 | Như trên | script-gen-pact | Như trên |
| `tests/provider/example/visits-service.verify.test.mjs` | TC-005: verify visits-service | Như trên | script-gen-pact | Như trên |
| `tests/negative/example/contract.nc.test.mjs` | TC-006 NC-1, TC-007 NC-3, TC-008 NC-5 (kèm đối chứng cùng nội dung) | Như trên | script-gen-pact | Như trên |
| `tests/resilience/example/visits-route.rs.test.mjs` | TC-009 RS-2, TC-010 RS-3, TC-011 RS-NC, x/N, circuit breaker trước / sau | Như trên | script-gen-pact | Như trên |
| `tests/unit/false-green.test.mjs` | Ca đỏ FG-00 → FG-26 (bảng trên) | `npm test` | Máy | Không |
| `tests/unit/fix-round.test.mjs` | Ca đỏ FG-27 → FG-31 của vòng sửa sau soát topic; `compare_draft` thiếu phần; `check_docs` viewpoint_id | `npm test` | Máy | Không |
| `tests/unit/project-lessons.test.mjs` | Ca đỏ FG-32, FG-33 của bài học đồ án đầu tiên; CC-7 theo hàm cùng file, CC-11 khoá `skip`, `fetch_sources` thử lại và in đủ SHA-256, `check_docs` luật 12 | `npm test` | Máy | Không |
| `tests/unit/gates.test.mjs` | Nhãn cổng các dạng, bảng Cổng ủy quyền, file chưa commit | `npm test` | Máy | Không |
| `tests/unit/checkers.test.mjs` | `check_contract` (CC-0, CC-8, CC-9, CC-11, matcher lồng), `check_target`, `check_docs` | `npm test` | Máy | Không |
| `tests/unit/records.test.mjs` | `compare_draft`, `build_rtm` (cột Bug), đọc báo cáo | `npm test` | Máy | Không |
| `tests/unit/clients.test.mjs` | Broker, Toxiproxy, Eureka, Docker, `fetch_sources`, `repro` trên bản giả | `npm test` | Máy | Không |
| `tests/unit/run-args.test.mjs` | Cờ `--draft` / `--official` / `--part`, phụ thuộc giữa các phần | `npm test` | Máy | Không |
| `tests/unit/helpers.mjs` | Thư mục đồ án tạm, `fetch` giả, cây test tốt | `npm test` | Máy | Không |
| `tests/unit/fixtures/tree/<tên>.mjs.txt` | Nguồn file test tốt (văn bản, không chạy) cho test của máy kiểm | `npm test` | Máy | Không |
| `tests/unit/fixtures/example/requirement/requirement.md` | Bản chép `qa-runs/example/requirement/requirement.md` cho test đơn vị | `npm test` | Máy | Không |
| `tests/unit/fixtures/example/<file>` | Bản chép `qa-runs/example/` làm dữ liệu của test đơn vị; gỡ bộ mẫu không làm hỏng test | `npm test` | Máy | Không |
| `qa-runs/example/intake.md` | Phiếu tiếp nhận mẫu; `Chốt HITL #0` để trống nên lần chính thức bị chặn | Bước 0 | orchestrator | Gỡ cùng bộ mẫu (tooling mục 6) |
| `qa-runs/example/q-and-a.md` | Câu hỏi oracle mẫu Q1, Q2; `Chốt HITL #1` để trống | Bước 0 | orchestrator | Như trên |
| `qa-runs/example/contract-plan.md` | Kế hoạch hợp đồng mẫu: IA-01, IA-02, IB-01, NC, RS; `Chốt HITL #2` để trống | Bước 0 | test-impl | Như trên |
| `qa-runs/example/requirement/requirement.md` | AC-1 → AC-5 của bộ mẫu | RTM | test-design | Như trên |
| `qa-runs/example/test-cases.csv` | TC-001 → TC-011 theo khuôn 19 cột | RTM, `check_docs.mjs` | test-impl | Như trên |
| `qa-runs/example/viewpoint.csv` | VP-01 → VP-07 theo khuôn 9 cột, một dòng ngoài phạm vi | `check_docs.mjs` | test-design | Như trên |

## Liên hệ với thư mục khác

- Sau khi copy: file trong bảng nằm ở gốc repo đồ án; README này là `docs/qa-kit/readme-starter-api-contract-pact.md`; tài liệu nhắc dưới đây nằm ở `docs/qa-kit/`.
- `tooling-api-contract-pact.md`: công nghệ ghim (mục 1), cây thư mục (mục 2), dựng môi trường (mục 3), lệnh và hợp đồng script (mục 4), khuôn file (mục 5), việc cần chỉnh (mục 6).
- `pipeline-api-contract-pact.md`: thứ tự lần chạy chính thức, bảng kết cục, cách một lần chạy báo đạt sai.
- Agent dùng script: script-gen-pact (test, lần nháp), executor-pact (lần chính thức), orchestrator (tải nguồn, dựng bộ, RTM), bug-reporter (`repro.mjs`), mọi agent viết tài liệu (máy kiểm).

## Ghi chú

- Không đóng gói file của hệ thống được test: `client.js`, cấu hình và file Java (Apache-2.0) tải lúc chạy theo commit ghim, không commit.
- Ảnh PetClinic (Apache-2.0), `pactfoundation/pact-broker` (MIT), Toxiproxy (MIT), `postgres`, Gitleaks (MIT) ghim digest ở `docker-compose.yml` và CI; Pact JS, pact-cli (MIT) ghim ở `package-lock.json`.
- Code mẫu tự viết từ tài liệu Pact JS, Pact Broker, Toxiproxy, Resilience4j và code PetClinic 4.2.0 đã tải; không chép script của dự án khác. `scripts/check_target.mjs` chỉnh từ code mẫu của topic `performance-k6` trong kit.
