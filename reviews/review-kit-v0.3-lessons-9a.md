# Soát bài học đồ án C của kit v0.3 (topic api-contract-pact), project-manager và qa-reviewer

Lượt soát duy nhất (quyết định chủ kit 23) của đợt đưa bài học đồ án C về kit, hai vai.

- **Ngày · Phiên bản soát**: 2026-12-24 · bản chưa commit trên `bb80cc4`
- **Mã phát hiện**: RL9A-01 → RL9A-07 (Nghiêm trọng 0, Lớn 2, Nhỏ 5)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Đi tiếp sau khi sửa
- **Lý do**: RL9A-01, RL9A-03
- **Chỉ ở kit**: không copy sang đồ án

## Phạm vi và bằng chứng

- **Phạm vi**: `git status`, `git diff` trên `bb80cc4` (20 file sửa, 1 file test mới): code mẫu (`run_tests.mjs`, `check_contract.mjs`, `check_docs.mjs`, `fetch_sources.mjs`, consumer test IA-02 của bộ mẫu, `contract-plan.md` của bộ mẫu và bản chép ở `tests/unit/fixtures/`, `tests/unit/project-lessons.test.mjs`), tài liệu topic (rules, pipeline, tooling, khung kế hoạch hợp đồng, bài học, README topic và code mẫu), khung báo cáo hoàn tất của core, `core/sources-core.md` (nguồn C, mục 2.16), `tools/check-kit.mjs` K21, `tools/README.md`, `BACKLOG.md`, `CHANGELOG.md` mục "Cụm 9a-L".
- **Đối chiếu**: danh sách ứng viên bài học 1 → 13 của đồ án C (giữ ngoài repo kit); bằng chứng ở repo đồ án (chỉ đọc): `docs/ai-log.md` #3, #4, #6, test consumer, `contract-plan.md`, README ở commit trước và sau khi sửa phần mở đầu.
- **Mã phát hiện**: họ `RL9A-nn` mới, chỉ trích trong `reviews/` như `RD-`, `R9A-`.
- **Mức**: theo `core/doc-standard-core.md` mục 4; Lớn phải sửa trong vòng sửa, Nhỏ nên sửa trong vòng sửa hoặc ghi `BACKLOG.md` kèm lý do.
- **Máy kiểm**: `node tools/check-kit.mjs` trước khi thêm biên bản: 0 Lỗi trừ K8 "File trong kit" (318 đã ghi cho biên bản này, đếm được 317), 0 Cảnh báo.
- **Chạy thử**: test đỏ viết trước (7 ca; đỏ trên code cũ, xanh sau khi sửa), 75 test đơn vị pass trên bản chép ở thư mục tạm; bản copy mới `kickoff-copy.mjs` (`v0.3.0-dev+bb80cc4.dirty`), `npm ci`, nháp `example` `passed` 11/11 trên bộ thật; thêm `customers-service` vào `PROVIDER_SERVICE`: code mới `passed`, code của `bb80cc4` `run-error` HTTP 404 trên broker sạch; bộ đã gỡ, ảnh giữ.
- **Riêng tư, văn phong**: không thấy đường dẫn máy, tên người dùng máy, email ngoài noreply, tên nguồn đã gỡ hay câu trích trò chuyện trong phần thêm; bài học viết theo chuyện xảy ra, không kể ai đã dặn gì.

## Đánh giá chung

Mười một bài học có đích cụ thể, đủ chuỗi bằng chứng: test đỏ trên code cũ, sửa, test xanh; hai chỗ đổi hành vi (`recordTargets`, CC-13) được chứng minh thêm trên bộ thật, kể cả tái hiện lỗi 404 bằng code cũ. Quyết định cho bài học 5 (giữ code, sửa định nghĩa xong) hợp lý và có dòng Bác cho cách làm còn lại. Chỗ còn chặn: dải `CC-0` → `CC-12` còn ở agent và quy tắc nên agent bỏ qua luật mới; và chính lần chạy thử của kit gặp HTTP 429 ở bước tải mà thay đổi mới không thử lại.

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| RL9A-01 | QA | Lớn | `agents/script-gen-pact.md` bước 8; `rules-api-contract-pact.md` mục 1 | Dải luật vẫn ghi `CC-0` → `CC-12`; script-gen-pact đọc agent trước tooling nên không biết CC-13 khi tự kiểm trước khi giao | Sửa thành `CC-0` → `CC-13` ở cả hai chỗ |
| RL9A-02 | QA | Nhỏ | `checklist-api-contract-pact.md` CK-CDC-08 | Tooling và CC-13 trỏ qa-reviewer soát lý do `// CC-13:` ở CK-CDC-08, nhưng mục checklist không nhắc thân rỗng hay lý do đó | Thêm vào CK-CDC-08: tương tác không thân ghim thân rỗng; lý do `// CC-13:` là thật |
| RL9A-03 | QA | Lớn | `starter/scripts/fetch_sources.mjs` `download` | Chỉ thử lại 5xx và lỗi mạng. Lần chạy thử của đợt này tải lại hai lần liền, cả hai báo `cfg/application.yml: không tải được (HTTP 429)`: máy chủ file thô giới hạn tần suất, đúng loại lỗi tạm mà bài học 8 nói tới | Thử lại cả 429, theo `Retry-After` khi có (có trần), không thì giãn cách như 5xx; thêm ca vào test; chạy lại trên mạng thật |
| RL9A-04 | QA | Nhỏ | `tooling-api-contract-pact.md` mục 4, giới hạn CC-13 | Cách ghim thân rỗng bằng `Content-Length` giả định provider gửi header này; provider trả thân rỗng kiểu chunked sẽ làm tương tác đỏ trên provider đúng mà tài liệu không nói | Ghi giới hạn và cách xử lý (lý do `// CC-13:`) |
| RL9A-05 | PM | Nhỏ | `core/sources-core.md` mục 2.16, dòng tóm tắt | Ghi "bài học 1 → 11 riêng topic", cùng câu lại ghi bài học 7 hoãn và bài học 10 là máy kiểm của kit: tự mâu thuẫn | Liệt kê đúng: 1 → 6, 8, 9, 11 riêng topic; 10 máy kiểm kit; 13 khung chung; 7, 12 hoãn |
| RL9A-06 | QA | Nhỏ | `starter/scripts/check_contract.mjs` CC-13 | Thân khai báo trong móc NC (`...(NC === 'NC-n' ? { body: … } : {})`) không nằm ở khoá cấp đầu nên CC-13 báo nhầm "không khai báo thân" | Nhận `body:` ở bất kỳ đâu trong đối số của `willRespondWith`; thêm ca vào test |
| RL9A-07 | PM | Nhỏ | `CHANGELOG.md` mục "Cụm 9a-L" | Mục chưa ghi các thay đổi của vòng sửa (429, CK-CDC-08, giới hạn chunked) và số test sau vòng sửa | Thêm dòng "Vòng sửa" với các mã RL9A |

## Đối chiếu bài học 1 → 13

| Bài học | Đã làm | Ghi chú của lượt soát |
|---|---|---|
| 1 | Có | `recordTargets`, FG-32; tái hiện 404 bằng code cũ trên broker sạch, code mới `passed` |
| 2 | Có | CC-7 theo hàm cùng file, CC-11 chỉ đọc tùy chọn của `test(...)`; giới hạn ghi ở tooling |
| 3 | Có, phần tài liệu | CDC-16, pipeline mục RS, LCDC-14; tổng quát hoá `routeProof()` hoãn BL-81, điều kiện rõ |
| 4 | Có | In đủ 64 ký tự; ca test so cả hai giá trị |
| 5 | Có | Code giữ nguyên, CDC-13 và định nghĩa xong ghi NC "không kết luận"; BL-86 Bác chạy NC khi provider đỏ, lý do từ `lib/nc.mjs` đúng |
| 6 | Có | Pipeline bước 1; BL-85 Bác phần `consumer-unit` |
| 7 | Hoãn | BL-82; đổi luật độc lập của người soát cần quyết định chủ kit, hợp lý |
| 8 | Có | Thử lại 5xx và lỗi mạng; 429 thiếu (RL9A-03) |
| 9 | Có | IA-02 của bộ mẫu ghim thân rỗng, xanh trên gateway thật; CC-13 báo đúng IA-02 cũ; ngoại lệ `// CC-13:` cho thân JSON `null` (đồ án C có một tương tác như vậy); RL9A-04, RL9A-06 nhỏ |
| 10 | Có | K21 đã chứng minh đỏ và hết đỏ trên bản copy dựng tạm; trên đồ án C 12 Lỗi → 0 |
| 11 | Có | Luật 12 đo đúng 93 → 83 trên README của đồ án C; `docs/` chỉ cảnh báo vì báo cáo theo khung đo 108 từ, khung rút gọn hoãn ở BL-84 |
| 12 | Hoãn | BL-83; một đồ án, luật chung, hợp lý |
| 13 | Có | Khung báo cáo mục 10, khung kế hoạch hợp đồng mục 7, LCDC-17 |

## Ý kiến về BACKLOG

- BL-81 → BL-84 (Hoãn): điều kiện nhận cụ thể, gắn với đồ án thứ hai hay topic khác.
- BL-85, BL-86 (Bác): lý do đọc được từ code và phạm vi topic; giữ để không đề xuất lại.

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-24; chi tiết ở `CHANGELOG.md` mục "Cụm 9a-L", dòng "Vòng sửa".

| ID | Xử lý | Trạng thái |
|---|---|---|
| RL9A-01 | `agents/script-gen-pact.md` bước 8 và `rules-api-contract-pact.md` mục 1 ghi `CC-0` → `CC-13`; tìm lại toàn kit không còn dải cũ ngoài lịch sử | ✅ |
| RL9A-02 | CK-CDC-08 thêm: tương tác không thân ghim thân rỗng, lý do `// CC-13:` là thật; số mục checklist không đổi | ✅ |
| RL9A-03 | `fetch_sources.mjs` thử lại 429 như 5xx, theo `Retry-After` khi có (trần 30 s); ca 429 thêm vào test, đỏ trên bản trước vòng sửa, xanh sau; tải lại trên mạng thật: 12/12 đúng SHA-256 (trước vòng sửa: 11/12, HTTP 429 cả hai lần). Tooling, README code mẫu, LCDC-16, `sources-core.md` mục 2.16 ghi 429 | ✅ |
| RL9A-04 | Tooling mục 4, giới hạn CC-13: provider trả thân rỗng kiểu chunked thì dùng lý do `// CC-13:` | ✅ |
| RL9A-05 | Dòng tóm tắt của mục 2.16 liệt kê đúng từng nhóm bài học | ✅ |
| RL9A-06 | CC-13 nhận `body:` ở bất kỳ đâu trong đối số của `willRespondWith`; ca móc NC thêm vào FG-33, đỏ trước khi sửa, xanh sau; 75 test đơn vị pass | ✅ |
| RL9A-07 | `CHANGELOG.md` mục "Cụm 9a-L" thêm dòng "Vòng sửa" | ✅ |
