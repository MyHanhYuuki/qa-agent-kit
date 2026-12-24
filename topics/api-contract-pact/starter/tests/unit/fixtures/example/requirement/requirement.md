# Requirement của feature example

Yêu cầu mẫu cho bộ test mẫu của code mẫu: hợp đồng "chi tiết chủ nuôi" và hành vi khi visits-service lỗi.

- **Feature**: `example` (test mẫu, xoá khi đồ án có feature thật)
- **Hệ thống**: Spring PetClinic Microservices 4.2.0 (ảnh ghim digest ở `docker-compose.yml`)
- **Nguồn**: viết cho code mẫu từ `client.js`, `OwnerDetailsPage.js`, `ApiGatewayController.java`, `VisitsServiceClient.java` của bản 4.2.0; không phải requirement do chủ hệ thống viết

## Tiêu chí chấp nhận

- **AC-1**: `GET /api/gateway/owners/{id}` trả owner có `id`, `firstName`, `lastName`, `address`, `city`, `telephone` và `pets`; mỗi pet có `id`, `name`, `birthDate` (ngày giờ ISO UTC), `type.name`, `visits` (`id`, `date` dạng `yyyy-MM-dd`, `description`).
- **AC-2**: Owner không tồn tại: 200 không thân; giao diện báo "Owner not found." (`ApiError` không có mã HTTP).
- **AC-3**: api-gateway lấy lượt khám của nhiều pet bằng `GET /pets/visits?petId=<id,id>`; visits-service trả `items` gồm `id`, `petId`, `date`, `description`.
- **AC-4**: Một phiên bản consumer chỉ được deploy khi đúng nội dung pact của nó đã được provider đang chạy ở `production` verify.
- **AC-5**: visits-service chậm quá 10 giây hay không gọi được: chi tiết chủ nuôi vẫn trả 200 với danh sách lượt khám rỗng, trước giới hạn 15 giây của `client.js`.
