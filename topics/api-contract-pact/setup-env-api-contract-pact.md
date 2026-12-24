# Phiếu môi trường của đồ án kiểm thử hợp đồng (setup-env-api-contract-pact)

Phiếu người dùng điền trước khi mở đồ án kiểm thử hợp đồng bằng Pact, và việc AI làm sau đó.

- **Ai điền**: AI điền trước từ `intake.md`, chủ đồ án xác nhận trước bước 0
- **Ô bắt buộc**: cột "Bắt buộc" ghi Có; ô trống thì AI hỏi, gom một lần (C-19)
- **Bí mật**: chỉ ghi tên biến (C-39)
- **Danh sách kiểm**: CK-KICKOFF-01 → 06 ([kickoff-checklist-core.md](kickoff-checklist-core.md) mục 1); CDC-01 → CDC-04

## Cách điền

- Giá trị đọc được từ tài liệu đã có ở mục "Nháp setup-env" của `qa-runs/<feature>/intake.md`; chỉ hỏi ô còn `Thiếu`.
- Điền cột **Giá trị** ngay trong bản copy `docs/qa-kit/setup-env-api-contract-pact.md` của đồ án (CK-KICKOFF-02). Dùng hệ thống mẫu của topic thì chép cột ví dụ sang cột giá trị rồi sửa ô khác đi; chép bằng script thì đọc lại file sau khi ghi và ghi cách làm ở `docs/ai-log.md`.
- Cột **Ví dụ (PetClinic)** là giá trị của lần thăm dò 2026-12-24: Spring PetClinic Microservices 4.2.0 chạy bằng ảnh Docker, Pact JS 17.1.6, Pact Broker 2.125.0, Toxiproxy 2.13.0; không chép sang đồ án mới nếu hệ thống khác.
- Topic có state handler ghi dữ liệu và chèn lỗi mạng: đích chỉ loopback (`localhost`, `127.0.0.1`, `[::1]`); tên dịch vụ Docker chỉ dùng bên trong compose, không là đích của script; đích khác cần văn bản cho phép của chủ hệ thống ở phiếu HITL #0 (C-47, CDC-01).
- Code nguồn và ảnh của hệ thống được test không đi kèm kit hay đồ án: chỉ ghi repo, commit, SHA-256 hay digest (CDC-03).

## 1. Hệ thống được test và đích

| Ô | Giá trị | Bắt buộc | Ví dụ (PetClinic) | Dùng ở đâu |
|---|---|---|---|---|
| Hệ thống mẫu: repo, tag, commit, giấy phép | | Có | `spring-petclinic/spring-petclinic-microservices`, tag `v4.2.0` = commit `29dbc0efd1b7e34214ece3ba52dbeca0638bb1ff`, Apache-2.0 | README đồ án, kế hoạch test |
| Dịch vụ trong bộ, ảnh và digest | | Có | config-server, discovery-server, customers-service, visits-service, api-gateway `4.2.0` ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 1); không cần vets-service cho luồng chi tiết chủ nuôi | `docker-compose.yml`, `run-results/` (CDC-02) |
| Danh sách đích được phép: mỗi đích, vai trò | | Có | `http://127.0.0.1:8080` gateway, `:8081` customers, `:8082` visits, `:8761` Eureka (chỉ đọc), `:9292` broker, `:8474` API Toxiproxy | `qa-targets.json` (có commit); `scripts/check_target.mjs` |
| Cổng chỉ mở trên `127.0.0.1`; tên biến bí mật | | Có | Mọi cổng compose trên `127.0.0.1`; `QA_BROKER_DB_PASSWORD` (mật khẩu PostgreSQL của broker) | Biến môi trường gõ ở dòng lệnh (CI đặt); compose đọc; không ghi vào file nào |
| Shell, hệ điều hành, Node | | Có | Windows, Docker Desktop (VM 8 GB), Git Bash, Node ≥ 22 (đã thử 24, 26); không cần JDK, Python | [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 3 |
| RAM, đĩa | | Không | Bộ dùng khoảng 1,7 GB RAM (giới hạn tổng khoảng 3,1 GB); ảnh khoảng 4,4 GB đĩa | kế hoạch test, rủi ro |

## 2. Nguồn ghim

| Ô | Giá trị | Bắt buộc | Ví dụ (PetClinic) | Dùng ở đâu |
|---|---|---|---|---|
| Code consumer chạy được (cặp A): file, commit, SHA-256 | | Có | `spring-petclinic-api-gateway/src/main/resources/static/scripts/api/client.js` ở commit của tag, 3 086 byte, SHA-256 `4c9ff1ca87ac6f960d77b7fddfb33993556b6716f8276877ec278860142b6c35` | `sut/sources.json`; `fetch_sources.mjs` (CDC-03, CDC-05) |
| File cấu hình của config-server: repo, commit, SHA-256 | | Có | `spring-petclinic/spring-petclinic-microservices-config` @ `4d2be4881fa879781d940dde57035a74001791e5`: `application.yml`, `api-gateway.yml`, `customers-service.yml`, `discovery-server.yml`, `visits-service.yml`, `vets-service.yml` | `sut/sources.json` (CDC-02) |
| Code consumer viết tay (cặp B): file đọc để viết tương tác | | Có | `CustomersServiceClient.java`, `VisitsServiceClient.java`, record DTO của gateway ở commit của tag | `contract-plan.md`, chú thích `file:dòng` (CDC-08) |
| Code đọc để lấy oracle chịu lỗi | | Có | `ApiGatewayApplication.java` (time limiter 10 s, `CircuitBreakerConfig.ofDefaults()`), `ApiGatewayController.java` (fallback rỗng), `FallbackController.java` (503), `application.yml` của gateway, `client.js` (`REQUEST_TIMEOUT_MS` 15 000) | `contract-plan.md` mục RS (CDC-15) |
| Pact JS, pact-cli, Node | | Có | `@pact-foundation/pact` 17.1.6, `@pact-foundation/pact-cli` 19.0.1 (MIT), `package-lock.json` có mục Linux | `package.json` |

## 3. Pact, broker, chịu lỗi

| Ô | Giá trị | Bắt buộc | Ví dụ (PetClinic) | Dùng ở đâu |
|---|---|---|---|---|
| Cặp consumer → provider, tên pacticipant | | Có | A: `petclinic-web` → `api-gateway`; B: `api-gateway` → `customers-service`, `visits-service` | `contract-plan.md` |
| Broker: ảnh, CSDL, môi trường | | Có | `pactfoundation/pact-broker:3.3.1-pactbroker2.125.0` + PostgreSQL 18.7, không dữ liệu mẫu; môi trường `production` do `run_tests.mjs` tạo; mật khẩu CSDL từ `QA_BROKER_DB_PASSWORD` | `docker-compose.yml` (CDC-04) |
| Nhánh, cách đặt phiên bản | | Có | Consumer: SHA commit, nhánh git hiện tại (nháp: `<sha7>-draft.<UTC>`, nhánh `draft`); provider: `4.2.0@<8 ký tự digest>`, nhánh `petclinic-4.2.0` | CDC-12 |
| Đường đặt Toxiproxy, proxy | | Có | Gateway → visits-service (proxy `visits`), gateway → customers-service (proxy `customers`); nối bằng đăng ký Eureka tên `toxiproxy`; proxy `visits-offroute` (18082) không trên đường, cho RS-NC | `toxiproxy.json`; `stack.mjs up --via-proxy` (CDC-16) |
| Owner, state dùng trong hợp đồng | | Có | Owner 1 seed có pet không có lượt khám; owner 6 seed có 4 lượt; state "có lượt khám" dựng bằng `POST` lượt khám qua gateway | `contract-plan.md` (CDC-10) |
| N của mỗi RS | | Có | Vài lời gọi tuần tự mỗi kịch bản; RS-6 đủ cửa sổ của circuit breaker (100) cộng phần sau khi mở | `contract-plan.md` (CDC-15) |

## 4. Phạm vi và người quyết

| Ô | Giá trị | Bắt buộc | Ví dụ (PetClinic) | Dùng ở đâu |
|---|---|---|---|---|
| Feature đầu tiên → tên `<hệ thống>-<luồng>`; luồng trong phạm vi | | Có | `petclinic-owner-details`: trang chi tiết chủ nuôi gọi `GET /api/gateway/owners/{ownerId}` | [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 7 |
| Ngoài phạm vi và lý do | | Có | vets, genai (cần khoá dịch vụ ngoài), admin, tracing; luồng ghi chỉ dùng dựng state; tải | bảng phủ, báo cáo hoàn tất |
| Người trả lời câu hỏi requirement (vai PM) | | Có | Chủ đồ án đóng vai PM; câu trả lời ghi ở `q-and-a.md` | HITL #1 |
| Chủ đồ án; người duyệt HITL #0 → #3, commit / push | | Có | Chủ đồ án | [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 5.1 |
| Repo đích; công khai hay riêng tư | | Có | Công khai được (hệ thống mẫu, không dữ liệu thật, file nguồn không commit) | C-41 |
| Tác giả commit | | Có | Một tác giả cố định, email noreply của GitHub | `CLAUDE.md` của đồ án (C-37) |
| Công cụ quét bí mật trước commit (cài thêm phải hỏi, C-44) | | Không | Gitleaks, hoặc chưa cài: ghi rủi ro | C-39 |

## 5. Sau khi phiếu điền xong

AI làm theo thứ tự, báo tiến độ sau mỗi mốc (C-27). Trước mục này: tiếp nhận `[0a]` và HITL #0 đã chốt.

1. Kiểm phiếu: mọi ô Bắt buộc có giá trị, không chứa mật khẩu (CK-KICKOFF-02, 03).
2. Copy kit (`kickoff-copy.mjs --topic=api-contract-pact`), kiểm bản copy (CK-KICKOFF-07 → 10).
3. Bước 0 theo [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 4 (thẻ "Bước 0") và [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 3, 6.
4. `CLAUDE.md`, `docs/ai-log.md`, kế hoạch test (hai dòng hệ thống được test, bảng phủ dự kiến, giới hạn của cặp viết tay), requirement của feature đầu (CK-KICKOFF-12 → 17). Hợp đồng không viết ở đây: test-design viết nháp ở bước 1, duyệt ở HITL #1, #2.

## Nguồn

- Khung theo `setup-env-database-sql.md` của kit.
- Phiên bản, digest, giấy phép, SHA-256, RAM, thời gian, owner seed: lần thăm dò của topic 2026-12-24 (K); repo và giấy phép kiểm cùng ngày ([sources-core.md](sources-core.md) mục 2.15).
- Cặp, broker, `node:test`, cặp B viết tay: quyết định chủ kit 45.
- Hai dòng hệ thống được test: [doc-standard-core.md](doc-standard-core.md) mục 15 quy tắc 6.
