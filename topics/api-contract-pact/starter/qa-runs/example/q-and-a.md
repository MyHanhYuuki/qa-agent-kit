# Câu hỏi và trả lời của feature example

Câu hỏi về oracle của bộ test mẫu và câu trả lời của người duyệt; nhãn chốt mở lần chạy chính thức.

- **Feature**: `example`
- **Số câu**: 2
- **Chốt HITL #1**: <ngày, người duyệt>

| # | Câu hỏi | Trả lời |
|---|---|---|
| Q1 | Owner không tồn tại: gateway trả 200 không thân, `client.js` ném `ApiError('Owner not found.')` có `status` null. Hợp đồng ghi theo hành vi này hay đòi 404? | Ghi theo hành vi đang chạy (TC-002); đòi 404 là yêu cầu đổi, ghi thành câu hỏi requirement riêng |
| Q2 | visits-service chậm hơn 10 giây: chi tiết chủ nuôi phải trả gì? | Owner và pet, danh sách lượt khám rỗng, dưới 15 giây (giới hạn của `client.js`) (TC-009) |
