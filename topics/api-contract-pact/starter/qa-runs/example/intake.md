# Tiếp nhận của feature example

Phiếu tiếp nhận mẫu của bộ test mẫu: hợp đồng "chi tiết chủ nuôi" giữa giao diện web, api-gateway và visits-service của PetClinic Microservices 4.2.0 chạy cục bộ.

- **Feature**: `example`
- **Topic**: `api-contract-pact`
- **Đích được phép**: `http://127.0.0.1:8080`, `8081`, `8082`, `8761`, `8474`, `9292` (theo `qa-targets.json`)
- **Chốt HITL #0**: <ngày, người duyệt>

## Phạm vi

- Trong phạm vi: cặp A `petclinic-web` → `api-gateway` (`client.js` thật của bản 4.2.0), cặp B `api-gateway` → `visits-service` (viết tay theo code Java), đối chứng âm NC-1, NC-3, NC-5, chịu lỗi RS-2, RS-3, RS-NC trên đường gateway → visits-service.
- Ngoài phạm vi: vets-service, genai, giao diện đồ họa, hiệu năng, bảo mật.
