# Kế hoạch hợp đồng: example

Cặp, tương tác, state, đối chứng âm và kịch bản chịu lỗi của feature `example` (bộ test mẫu của code mẫu).

- **Chốt HITL #2**: <YYYY-MM-DD, người duyệt>
- **Hệ thống**: `spring-petclinic/spring-petclinic-microservices` tag `v4.2.0`, commit `29dbc0ef`; ảnh và digest ở `docker-compose.yml`
- **Nguồn consumer**: `client.js` của commit trên, SHA-256 ở `sut/sources.json`
- **Câu hỏi liên quan**: Q1, Q2

## 1. Cặp

| Cặp | Consumer | Provider | Cách viết | Nguồn consumer | Giới hạn |
|---|---|---|---|---|---|
| A | `petclinic-web` | `api-gateway` | chạy code consumer thật | `client.js`, commit `29dbc0ef`, SHA-256 ở `sut/sources.json` | |
| B | `api-gateway` | `visits-service` | viết tay từ code nguồn | `VisitsServiceClient.java`, `Visits.java`, `VisitDetails.java`, commit `29dbc0ef` | Hợp đồng mô tả consumer, không do code consumer sinh |

## 2. Tương tác

### IA-01. a request for owner 1 details

- **State**: owner 1 exists with a pet that has a visit
- **Request**: `GET /api/gateway/owners/1`; `request()` của `client.js`
- **Trạng thái mong đợi**: 200 (AC-1)
- **Consumer xử lý**: `requireObject` trả owner; giao diện đọc `pets[].visits`

### IA-02. a request for a missing owner

- **State**: owner 9999 does not exist
- **Request**: `GET /api/gateway/owners/9999`
- **Trạng thái mong đợi**: 200 không thân (Q1); thân rỗng ghim bằng header `Content-Length` khớp `regex` `^0$` (Pact không so thân khi tương tác không khai báo thân; provider trả `{}` thì `requireObject({})` không ném; CC-13)
- **Consumer xử lý**: `request()` trả `null`, `requireObject` ném `ApiError` có `status` null

### IB-01. a request for the visits of pets 7 and 8

- **State**: pets 7 and 8 have visits
- **Request**: `GET /pets/visits?petId=7,8` (`VisitsServiceClient.java:45`)
- **Trạng thái mong đợi**: 200 (AC-3)
- **Consumer xử lý**: `bodyToMono(Visits.class)`: `items[]` gồm `id`, `petId`, `date`, `description` (`VisitDetails.java:21`)

## 3. State và handler

| State | Dựng thế nào (API công khai) | Seed hay tạo | Tương tác dùng |
|---|---|---|---|
| owner 1 exists with a pet that has a visit | `POST /api/visit/owners/1/pets/1/visits` qua gateway | tạo | IA-01 |
| owner 9999 does not exist | `GET 127.0.0.1:8081/owners/9999` trả thân `null` | seed | IA-02 |
| pets 7 and 8 have visits | `GET 127.0.0.1:8082/owners/6/pets/8/visits` không rỗng, rỗng thì tạo | seed | IB-01 |

## 4. Đối chứng âm

| NC | Phá gì | Tương tác phải đỏ | Phải thấy (đường mismatch, mã thoát) | Nhánh, phiên bản |
|---|---|---|---|---|
| NC-1 | Consumer gọi path `/api/gateway/owner/1` | IA-01 | Mock server báo request không mong đợi, tương tác không nhận | không publish |
| NC-3 | Pact đòi thêm trường `email` | IA-01 | Đúng 1 tương tác đỏ, `missing the following keys: email` | verify từ file, không publish |
| NC-5 | Ví dụ `firstName` đổi, nội dung pact đổi | | `can-i-deploy` không; cùng nội dung thì có (đối chứng) | nhánh `nc-5`, phiên bản `<version>-nc5` |

## 5. Chịu lỗi

| RS | Proxy, toxic | Đường gọi | Oracle | Nguồn oracle | N | Không kết luận khi |
|---|---|---|---|---|---|---|
| RS-2 | `visits`, `latency` 12 000 ms | `/api/gateway/owners/6` | 200, 0 lượt khám, 9–14,5 s | `TimeLimiterConfig` 10 s ở `ApiGatewayApplication.java`; 15 s ở `client.js`; Q2 | 2 | circuit breaker không ở CLOSED trước ca |
| RS-3 | `visits` tắt | `/api/gateway/owners/6` | 200, 0 lượt khám, dưới 3 s | fallback `emptyVisitsForPets` ở `ApiGatewayController.java` | 3 | như trên |
| RS-NC | `visits-offroute`, `latency` 12 000 ms | `/api/gateway/owners/6` | như nền: 200, đủ lượt khám, dưới 3 s | proxy không có trong Eureka | 3 | |

## 6. Giới hạn đã biết

- Cặp B mô tả `VisitsServiceClient.java` bằng code viết tay; đổi code Java không làm consumer test đỏ.
- NC-2, NC-4, RS-1, RS-4 → RS-6 chưa có trong bộ mẫu.
