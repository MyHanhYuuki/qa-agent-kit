# Checklist riêng của qa-reviewer cho kiểm thử hợp đồng (checklist-api-contract-pact)

Họ checklist `CK-CDC` mà qa-reviewer đọc sau họ chung khi soát một feature kiểm thử hợp đồng; mỗi mục trỏ quy tắc `CDC-nn`.

- **Họ**: `CK-CDC-01` → `CK-CDC-21`
- **Đọc sau**: họ chung ở agent qa-reviewer
- **Dùng ở bước**: `[0a]` (đích), `[0]`, `[1]`, `[2]`, `[3]`, `[4]`, `[6]`, `[7]`, `[8]`
- **Quy tắc**: [rules-api-contract-pact.md](rules-api-contract-pact.md)

## Quy ước

- Mỗi mục một dòng `- [ ] **CK-CDC-nn** …`, mã theo luật số ở [doc-standard-core.md](doc-standard-core.md) mục 9; mục bỏ giữ mã, thêm "(đã bỏ ở vX.Y, lý do)".
- Mức phát hiện theo [pipeline-principles-core.md](pipeline-principles-core.md) mục 4.2; mục gắn với quy tắc Bắt buộc mà không đạt là ít nhất Lớn.
- Topic không có topic nền: các dòng trích mã `PW-` trong họ chung của qa-reviewer không áp ở topic này.
- Một họ `CK-CDC` chia theo mục, không tách họ theo bước (như họ `CK-DB`).

## 1. Lệnh của reviewer ở topic này

| Việc | Lệnh | Ghi chú |
|---|---|---|
| Máy kiểm tài liệu, máy kiểm test hợp đồng | `node scripts/check_docs.mjs`, `node scripts/check_contract.mjs` | Chạy trước lượt soát; luật ở [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4 |
| Test đơn vị của script | `npm test` | Ca đỏ `FG-nn` cho mỗi cách báo đạt sai ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 6.2) |
| Chạy lại để kiểm chứng | `node scripts/run_tests.mjs <feature> --draft [--part=…]` | Không ghi `run-results/`; không thay lần chính thức |
| Xem hợp đồng đã publish | `pacts/*.json` của lần chính thức; giao diện broker ở `http://127.0.0.1:9292` | Chỉ đọc |

## 2. Hợp đồng, tương tác, oracle (bước `[1]`, `[2]`)

- [ ] **CK-CDC-01** Mỗi trường của response trong hợp đồng có nguồn ở code consumer (file, dòng); không có trường consumer không đọc; bảng `contract-plan.md` ghi matcher của từng trường (CDC-06)
- [ ] **CK-CDC-02** Mọi lệch giữa requirement, kế hoạch và hành vi quan sát (mã trạng thái, thân rỗng, định dạng ngày, thời gian chờ) là câu hỏi `Qn` có câu trả lời trước HITL #1; hợp đồng viết theo câu trả lời, không theo giả định (CDC-07; C-09)
- [ ] **CK-CDC-03** Bảng phủ tương tác × loại kiểm (trường, đường lỗi, trạng thái provider, tương thích phiên bản, chịu lỗi) có mặt; ô ngoài phạm vi ghi lý do, phần chưa phủ vào mục "Cải tiến trong tương lai" (quyết định chủ kit 36)
- [ ] **CK-CDC-04** Mỗi tương tác `IA-nn`, `IB-nn` có ≥ 1 TC, mô tả duy nhất trong cặp, state đặt tên theo trạng thái provider (CDC-09)
- [ ] **CK-CDC-05** Cặp viết tay (cặp B): mỗi tương tác có `file:dòng` của code consumer ở commit ghim; giới hạn "hợp đồng mô tả, không do code consumer sinh" ghi ở `contract-plan.md` và README đồ án (CDC-08)
- [ ] **CK-CDC-06** NC-1 → NC-5 có trong `contract-plan.md`, mỗi ca ghi tương tác và đường mismatch phải đỏ; NC-5 đổi nội dung pact; NC-2, NC-4 (proxy đột biến) do đồ án viết, code mẫu không có (CDC-14)
- [ ] **CK-CDC-07** Mỗi RS có oracle trỏ file nguồn và giá trị ở commit ghim hay câu trả lời `Qn`, N định trước; có RS-NC; ngưỡng không có nguồn là câu hỏi, không là oracle; RS-1, RS-4 → RS-6 do đồ án viết, code mẫu chỉ có RS-2, RS-3, RS-NC (CDC-15, CDC-16)
- [ ] **CK-CDC-08** Matcher theo kiểu cho trường chỉ cần kiểu; `regex`, giá trị cố định có lý do ở cột nguồn (consumer phụ thuộc định dạng hay giá trị); soát tay phần CC-3 không bắt (giá trị qua biến, `includes()`); tương tác không thân ghim thân rỗng, lý do `// CC-13:` của thân không ghim được là thật (CDC-06)
- [ ] **CK-CDC-13** Kế hoạch state handler dựng dữ liệu qua API công khai; dữ liệu seed chỉ khi tên state nói "seed"; không bước nào sửa provider (CDC-10)

## 3. Đích, môi trường, nguồn (bước `[0a]`, `[0]`)

- [ ] **CK-CDC-19** Mọi đích trong `qa-targets.json` là loopback (`localhost`, `127.0.0.1`, `[::1]`), không tên dịch vụ Docker; cổng compose chỉ `127.0.0.1`; mọi ảnh có tag số bản và digest; config-server đọc file cấu hình đã ghim; `sut/sources.json` có URL theo commit và SHA-256; không file tải về nào được commit (CDC-01 → CDC-03)

## 4. Code test (bước `[3]`)

- [ ] **CK-CDC-09** Consumer test cặp A import hàm của consumer từ `sut/downloads/vendor/` và gọi URL mock server; không `fetch` thẳng, không chép hàm, không ghi file pact (CC-0 → CC-2); runner `node:test` (CDC-05)
- [ ] **CK-CDC-10** Mỗi `given(...)` có handler cùng tên ở provider verify (CC-4); `stateHandlers` bọc `guardStates()` (CC-12), lỗi dựng state làm lần chạy `run-error`; cặp A verify gateway, cặp B verify service (CDC-09, CDC-10)
- [ ] **CK-CDC-11** Selector theo nhánh hay môi trường, không `latest` trơn (CC-5); pact mỗi lần chạy ở thư mục riêng, chỉ lần chính thức chép vào `pacts/`; hồ sơ nháp ở `test-results/contract-draft/<feature>/` (CDC-11)
- [ ] **CK-CDC-12** Consumer version, provider version, nhánh theo CDC-12 (nhánh provider khác nhánh consumer); `record-deployment` trước `can-i-deploy`; `can-i-deploy` dựa trên verify của chính lần chạy (CDC-12, CDC-13)
- [ ] **CK-CDC-14** Đối chứng âm chạy tiến trình con, nhánh và phiên bản riêng, sửa bản sao tạm của nguồn; lần nháp cho thấy mỗi NC đỏ đúng tương tác, đúng đường mismatch (CDC-14, CDC-03)
- [ ] **CK-CDC-15** RS ghi x/N với N đã duyệt; RS-6 chạy trên gateway vừa restart hay tính trên chênh lệch `/actuator/circuitbreakers` trước và sau; bộ đếm có trong hồ sơ (CDC-15, CDC-17)
- [ ] **CK-CDC-16** Trước RS có bằng chứng gateway đi qua proxy (độ trễ thử); cuối lần chạy mọi toxic đã gỡ, kể cả khi lỗi; toxic sót thì lần chạy `invalid-env` (CDC-16)
- [ ] **CK-CDC-17** Lệnh `node --test` dùng glob trong dấu nháy; số test thu > 0 và khớp số báo ở từng phần (CDC-19; C-04)

## 5. Lần chạy chính thức, RTM (bước `[4]`, `[7]`, `[8]`)

- [ ] **CK-CDC-18** Lần chính thức: nhãn cổng đủ, broker vừa dựng sạch, cây sạch, consumer version = SHA commit, digest đúng; thứ tự cố định; `can-i-deploy` có kết quả và mã thoát; không có lần chạy lại để lấy lần đẹp (CDC-04, CDC-12, CDC-13, CDC-18)
- [ ] **CK-CDC-21** RTM sinh bằng `build_rtm.mjs`; TC chỉ "đạt" ở lần chính thức hợp lệ của code hiện tại, TC của tương tác cần NC liên quan đã đỏ ở cùng lần; `pacts/` commit chỉ của lần chính thức (C-05, C-15)

## 6. Bug (bước `[6]`)

- [ ] **CK-CDC-20** Bug ghi cặp, tương tác hay RS, phiên bản hai bên, SHA-256 nguồn consumer, đường mismatch hay x/N, bên chịu; tái hiện ≥ 2 lần bằng request viết tay khác code test; lệch chưa có câu trả lời là `spec-gap` (CDC-20, CDC-07)

## Nguồn

- Họ và cách chia theo mục: [doc-standard-core.md](doc-standard-core.md) mục 9 (G-13), theo `checklist-database-sql.md` của kit.
- Mục: quy tắc `CDC-01` → `CDC-20` ([rules-api-contract-pact.md](rules-api-contract-pact.md)); quyết định chủ kit 36, 45; lần thăm dò của topic 2026-12-24 (K).
