# Lịch sử phiên bản qa-agent-kit

Mỗi phiên bản ghi phần thêm, sửa, bỏ theo mã, số liệu đếm bằng script, nguồn bài học và mã đề xuất đã nhận.

- **Phiên bản hiện tại**: v0.3.0
- **Cách đánh số**: số vá (v0.1.1): câu chữ, bài học, Khuyến nghị; số phụ (v0.2): topic, agent, hợp đồng pipeline; v1.0: mở được đồ án trên hệ thống thứ hai
- **Số liệu**: đếm bằng `node tools/check-kit.mjs --stats` (K8 so bảng)
- **Việc để sau**: [BACKLOG.md](BACKLOG.md)

## v0.3.0 (2026-12-25)

Đợt v0.3: nhóm API nâng cao, contract testing và fuzzing (quyết định chủ kit 45, 46). Topic `api-contract-pact` trước (cụm 9a, 9a-L), `api-fuzzing-schemathesis` sau (cụm 9b, 9b-L, quyết định chủ kit 47). Bảng số liệu của cụm 9a là bảng của cả đợt, cập nhật ở mỗi cụm.

### Cụm 9a: topic api-contract-pact (2026-12-24)

- **Quyết định áp**: 45 (topic viết trước đồ án `qa-contract-testing-pact`; PetClinic Microservices 4.2.0 qua ảnh Docker; Pact Broker OSS; `node:test`; cặp B viết tay; chịu lỗi bằng Toxiproxy), 46 (tên `api-contract-pact`, nhóm API nâng cao)
- **Nguồn mới**: O mục 2.15 của `core/sources-core.md` (tài liệu Pact, README Toxiproxy, tài liệu Resilience4j, repo PetClinic); lần thăm dò môi trường của topic 2026-12-24 (K)
- **Trạng thái**: tài liệu và code mẫu viết song song; code mẫu đã chạy thử trên bản copy: lần nháp, lần chính thức và 9 ca đỏ trên bộ thật (móc NC lọt vào phần thường, handler đổi tên, selector `latest`, toxic sót, đường thẳng, thiếu file RS, sai digest, cổng chưa chốt kèm cây bẩn, verify không publish); soát PM + QA ở `reviews/review-kit-v0.3-9a.md`

| Mục | Số | Dải mã, ghi chú |
|---|---|---|
| Quy tắc core | 50 | `C-01` → `C-50`, không đổi |
| Bài học core | 26 | không đổi |
| Quy tắc topic web-api-playwright | 42 | không đổi |
| Bài học topic web-api-playwright | 23 | không đổi |
| Agent theo topic web-api-playwright | 7 | không đổi |
| Họ checklist theo topic web-api-playwright | 4 | không đổi |
| Sơ đồ theo topic web-api-playwright | 11 | không đổi |
| Quy tắc topic security-web-api | 15 | không đổi |
| Bài học topic security-web-api | 3 | không đổi |
| Agent theo topic security-web-api | 8 | không đổi |
| Họ checklist theo topic security-web-api | 1 | không đổi |
| Sơ đồ theo topic security-web-api | 6 | không đổi |
| Quy tắc topic performance-k6 | 16 | không đổi |
| Bài học topic performance-k6 | 5 | không đổi |
| Agent theo topic performance-k6 | 7 | không đổi |
| Họ checklist theo topic performance-k6 | 1 | không đổi |
| Sơ đồ theo topic performance-k6 | 7 | không đổi |
| Quy tắc topic database-sql | 21 | không đổi |
| Bài học topic database-sql | 7 | không đổi |
| Agent theo topic database-sql | 7 | không đổi |
| Họ checklist theo topic database-sql | 1 | không đổi |
| Sơ đồ theo topic database-sql | 7 | không đổi |
| Quy tắc topic api-contract-pact | 20 | `CDC-01` → `CDC-20` (cụm 9a) |
| Bài học topic api-contract-pact | 17 | `LCDC-01` → `LCDC-08` sự cố của lần thăm dò, `LCDC-09` → `LCDC-12` của lần chạy thử code mẫu và vòng sửa (cụm 9a); `LCDC-13` → `LCDC-17` của đồ án C (cụm 9a-L) |
| Agent theo topic api-contract-pact | 7 | nhãn **Agent tham gia**, gồm `script-gen-pact`, `executor-pact` |
| Họ checklist theo topic api-contract-pact | 1 | `CK-CDC` |
| Sơ đồ theo topic api-contract-pact | 6 | 3 ở README (agent, vận hành, thứ tự đọc), 3 ở pipeline |
| Quy tắc topic api-fuzzing-schemathesis | 18 | `FZ-01` → `FZ-18` (cụm 9b) |
| Bài học topic api-fuzzing-schemathesis | 20 | `LFZ-01` → `LFZ-12` sự cố của lần thăm dò (cụm 9b); `LFZ-13` → `LFZ-20` của đồ án F (cụm 9b-L) |
| Agent theo topic api-fuzzing-schemathesis | 7 | nhãn **Agent tham gia**, gồm `script-gen-schemathesis`, `executor-schemathesis` |
| Họ checklist theo topic api-fuzzing-schemathesis | 1 | `CK-FZ` |
| Sơ đồ theo topic api-fuzzing-schemathesis | 6 | 3 ở README (agent, vận hành, thứ tự đọc), 3 ở pipeline (luồng chính, thứ tự lần chính thức, hai bản) |
| Mục checklist mở và đóng đồ án | 29 | không đổi |
| Mục checklist họ `CK-INT` | 7 | không đổi |
| Mục checklist của qa-reviewer | 194 | +21 `CK-CDC` (cụm 9a); +21 `CK-FZ` (cụm 9b) |
| Họ mã checklist của qa-reviewer | 20 | +1 (`CK-CDC`); +1 (`CK-FZ`) |
| Dòng sổ xung đột | 36 | không đổi |
| Agent | 18 | +2 (`script-gen-pact`, `executor-pact`); +2 (`script-gen-schemathesis`, `executor-schemathesis`) |
| Lệnh điều phối | 6 | +1 (`qa-orchestrator-api-contract-pact.md`); +1 (`qa-orchestrator-api-fuzzing-schemathesis.md`) |
| Sơ đồ Mermaid | 53 | +6 (topic `api-contract-pact`); +6 (topic `api-fuzzing-schemathesis`) |
| File trong kit | 391 | +77 ở cụm 9a (9 file tài liệu topic, 2 agent, 1 lệnh, 64 file code mẫu, biên bản soát); +2 ở cụm 9a-L (`tests/unit/project-lessons.test.mjs`, biên bản soát); +70 ở cụm 9b (10 file tài liệu topic, 2 agent, 1 lệnh, 56 file code mẫu, biên bản soát); +3 ở cụm 9b-L (2 file code mẫu, biên bản soát) |

**Thêm**

- `topics/api-contract-pact/`: README (cách dùng, sơ đồ agent, vận hành, thứ tự đọc), pipeline (thứ tự lần chính thức, đường đặt Toxiproxy, NC-1 → NC-5 với NC-5 đổi nội dung pact, RS-1 → RS-6 và RS-NC với oracle đọc từ code ghim, bảng kết cục, 15 cách báo đạt sai), quy tắc `CDC-01` → `CDC-20`, bài học `LCDC-01` → `LCDC-12`, checklist `CK-CDC-01` → `CK-CDC-21`, phiếu setup-env, tooling (luật `CC-0` → `CC-12` của `check_contract.mjs` gắn với `CDC-nn`), thuật ngữ, khung `contract-plan.md`.
- `topics/api-contract-pact/starter/`: compose ghim digest (broker không dữ liệu mẫu, healthcheck CSDL qua TCP, proxy `visits-offroute` cho RS-NC), `fetch_sources.mjs`, `stack.mjs`, `run_tests.mjs` (publish, `record-deployment`, `can-i-deploy` qua API HTTP của broker; nhánh provider `petclinic-4.2.0`), `check_contract.mjs`, `check_docs.mjs`, `check_target.mjs`, `compare_draft.mjs`, `build_rtm.mjs`, `repro.mjs`, 13 file `lib/`, feature mẫu `example` (NC-1, NC-3, NC-5, RS-2, RS-3, RS-NC), test đơn vị với ca đỏ `FG-00` → `FG-31`, CI `checks.yml`.
- Agent `script-gen-pact`, `executor-pact`; lệnh `commands/qa-orchestrator-api-contract-pact.md`.
- `core/sources-core.md` mục 2.15 (nguồn O của topic), quyết định chủ kit 45, 46; `core/doc-standard-core.md` mục 9 tiền tố `CDC-` / `LCDC-` (không dùng `CT-` vì trùng tên chứng chỉ ISTQB).
- Nhóm "API nâng cao" ở bảng topic của `README.md`, `topics/README.md`; dòng chọn topic ở `AGENTS.md`, `core/kickoff-checklist-core.md`.
- BL-75 → BL-79; BL-80 ở vòng sửa.
- Soát PM + QA một lượt: `reviews/review-kit-v0.3-9a.md`, mã `R9A-01` → `R9A-16` (Lớn 3, Nhỏ 13); vòng sửa duy nhất, 16/16 đã xử lý (quyết định chủ kit 23):
  - Code mẫu: consumer hay provider đỏ cho `failed`, bước sau ghi `steps.skipped` (R9A-02); `can-i-deploy` kiểm mọi provider pact khai báo (R9A-03); `guardStates()` và luật CC-12 cho lỗi dựng state (R9A-13, LCDC-12); CC-3 chặt hơn, giới hạn ghi ở CDC-06 (R9A-14); `compare_draft.mjs` đòi nháp đủ bốn phần (R9A-15); `viewpoint_id` của bộ mẫu (R9A-11); ca đỏ FG-27 → FG-31.
  - Tài liệu: cảnh báo phạm vi code mẫu và BL-80 (R9A-01); đích chỉ loopback (R9A-04); bước sửa của NC chưa đỏ (R9A-06); BL-78 (R9A-07); bản dịch "consumer-driven" (R9A-09); `AGENTS.md` 5 topic (R9A-10); mật khẩu broker chỉ là biến môi trường (R9A-12).

**Sửa**

- `tools/check-kit.mjs` K22: test đơn vị import máy kiểm đích từ JS (`check_target`) cũng được nhận là test của máy kiểm đích. K25: import vào thư mục mà `.gitignore` của code mẫu ghi dạng `/<thư mục>/` (file tải lúc chạy theo URL và SHA-256 ghim, vd `sut/downloads/`) không tính là thiếu file; import vào `<thư mục>/downloads/` phải có trong `<thư mục>/sources.json` (vòng sửa R9A-16). Cả hai đã chứng minh đỏ trên bản kit hỏng dựng tạm; `tools/README.md` ghi lại.

### Cụm 9a-L: bài học đồ án qa-contract-testing-pact (2026-12-24)

Đưa về kit bài học của đồ án kiểm thử hợp đồng đầu tiên dựng từ kit (nguồn C mới, `core/sources-core.md` mục 1, 2.16; đồ án `qa-contract-testing-pact`, kit `v0.3.0-dev+bb80cc4`, chạy `[0a]` → `[9]` một feature trên PetClinic Microservices 4.2.0: 21 TC, 5 NC, 7 RS, không bug). Quyết định từng bài học: 11 nhận (1 → 6, 8 → 11, 13), 2 hoãn (7, 12); phần còn lại và hai cách làm bị bác ở BL-81 → BL-86. Phần thêm có hiệu lực Khuyến nghị. Lượt soát và vòng sửa duy nhất: `reviews/review-kit-v0.3-lessons-9a.md`.

- **Số liệu** (`node tools/check-kit.mjs --stats`): bài học topic api-contract-pact 17 (+5, `LCDC-13` → `LCDC-17`); file trong kit 318 (+2); quy tắc topic 20, `CK-CDC` 21, sơ đồ Mermaid 47 không đổi; BACKLOG 86 mục (+6: BL-81 → BL-86)
- **Chạy thử**: test đỏ viết trước (7 ca, `tests/unit/project-lessons.test.mjs`); code mẫu 75 test đơn vị pass (cụm 9a: 68). Bản copy mới `kickoff-copy.mjs --topic=api-contract-pact`, `npm ci`, `fetch_sources.mjs`, `stack.mjs up --via-proxy --fresh`: nháp `example` `passed` 11/11 (IA-02 ghim thân rỗng xanh trên gateway thật). Thêm `customers-service` vào `PROVIDER_SERVICE` của bản copy, broker sạch: code mới `passed`, `record-deployment` đúng hai provider có pact; `run_tests.mjs` của `bb80cc4` cùng điều kiện: `run-error`, HTTP 404 (tái hiện bài học 1). Bộ đã gỡ (`stack.mjs down`), ảnh giữ
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; K21 mới chứng minh trên bản copy hỏng dựng tạm (gỡ trọn bộ mẫu, điền phiếu setup-env: 12 Lỗi, 1 Cảnh báo → 0; gỡ một phần vẫn Lỗi), đã xoá
- **Vòng sửa** (`reviews/review-kit-v0.3-lessons-9a.md`, `RL9A-01` → `RL9A-07`, Lớn 2, Nhỏ 5, 7/7 đã xử lý): dải `CC-0` → `CC-13` ở agent `script-gen-pact` và quy tắc (RL9A-01); CK-CDC-08 soát thân rỗng và lý do `// CC-13:` (RL9A-02); `fetch_sources.mjs` thử lại 429 theo `Retry-After` (trần 30 s), vì lần chạy thử gặp HTTP 429 ở một file cả hai lần tải, sau sửa 12/12 (RL9A-03); giới hạn chunked của CC-13 (RL9A-04); dòng tóm tắt `sources-core.md` mục 2.16 (RL9A-05); CC-13 nhận thân khai báo trong móc NC (RL9A-06); dòng này (RL9A-07). 75 test đơn vị pass

**Thêm**

- Code mẫu `api-contract-pact`:
  - `run_tests.mjs` `recordTargets()`: `record-deployment` chỉ cho provider ghim có pact trong lần chạy (bài học 1; FG-32; LCDC-13).
  - `check_contract.mjs` CC-13: response không khai báo thân phải ghim thân rỗng bằng `Content-Length` khớp `^0$` (trừ 204, 304); thân không ghim được thì chú thích `// CC-13: <lý do>`, máy hạ thành cảnh báo. IA-02 của bộ mẫu có cùng lỗ hổng, đã sửa; CC-13 chạy trên bộ mẫu trước khi sửa báo đúng IA-02 (bài học 9; FG-33; LCDC-15).
  - `check_docs.mjs` luật 12: phần mở đầu đếm như `wc -w`; `README.md` trên 85 từ là Lỗi, trên 80 là Cảnh báo; `docs/*.md` (trừ `docs/qa-kit/`) trên 85 là Cảnh báo (bài học 11). Đo trên đồ án C: README trước khi sửa 93 từ, sau 83.
  - `tests/unit/project-lessons.test.mjs`: FG-32, FG-33 và ca của CC-7, CC-11, `fetch_sources`, `check_docs` luật 12.
- `topics/api-contract-pact/`: bài học `LCDC-13` → `LCDC-17`; khung `contract-plan.md` mục 7 "Ứng viên bug ngoài phạm vi" (bài học 6, 13).
- `core/template-test-completion-report-core.md` mục 10 "Ứng viên bug ngoài phạm vi", cách dùng ý 10 (bài học 13; LCDC-17).
- `core/sources-core.md`: nguồn C (mục 1), mục 2.16 đích từng bài học.
- BL-81 → BL-84 (Hoãn), BL-85, BL-86 (Bác).

**Sửa**

- Code mẫu: `check_contract.mjs` CC-7 lần theo hàm cùng file gọi `xOfN()`; CC-11 chỉ đọc `skip` trong tùy chọn của `test(...)` (bài học 2). `fetch_sources.mjs` thử lại lỗi 5xx, 429 và lỗi mạng (tổng 3 lần, giãn cách tăng dần hay theo `Retry-After`), không thử lại lỗi 4xx khác và sai SHA-256; tin nhắn sai SHA-256 in đủ hai giá trị (bài học 4, 8; LCDC-16).
- CDC-06 (thân rỗng), CDC-13 (`record-deployment` theo pact của lần chạy; provider đỏ thì NC "không kết luận"), CDC-16 (RS trên proxy khác tự chứng minh đường; bài học 3; LCDC-14).
- Pipeline của topic: bước 1 (hiển thị của consumer ngoài tương tác không vào phần consumer; quan sát ngoài phạm vi), bước 2 (thân rỗng), RS, mục 6.1, 6.2 (dòng thân không khai báo), bước 7 → 9 (mục 10 của báo cáo), mục 11 (ngoại lệ NC khi provider đỏ vì bug đã duyệt; bài học 5: code giữ nguyên, tài liệu theo code).
- Tooling của topic mục 4 (mã thoát `fetch_sources.mjs`, `check_docs.mjs`; CC-13; giới hạn CC-7, CC-11, CC-13; `recordTargets`); README topic và code mẫu (dải `CC-0` → `CC-13`, `FG-00` → `FG-33`, `LCDC-01` → `LCDC-17`).
- `tools/check-kit.mjs` K21: bộ mẫu của code mẫu vắng trọn thì chỉ ghi thông tin, vắng một phần vẫn Lỗi; phiếu `docs/qa-kit/setup-env-<topic>.md` không so với kit (CK-KICKOFF-02). Trên đồ án C: 12 Lỗi → 0 (bài học 10); `tools/README.md` ghi lại.

### Cụm 9b: topic api-fuzzing-schemathesis (2026-12-25)

Topic fuzz API theo đặc tả OpenAPI bằng Schemathesis 4.36.5 (ảnh ghim digest), kèm kiểm thử dựa trên thuộc tính bằng Hypothesis 6.178.0, hệ thống mẫu Toolshop release 2.5 hai bản (`sprint5-with-bugs`, `sprint5`) chạy cục bộ; topic tự đủ, không có topic nền, code mẫu Python. Tài liệu và code mẫu viết song song theo một hợp đồng chung (thư mục, lệnh, kết cục, mã thoát, loại triage, FG-01 → FG-17, nhãn cổng) rút từ lần thăm dò môi trường của topic.

- **Quyết định áp**: 47 (phạm vi tách hai bản; script Python cho code mẫu, công cụ của kit giữ Node; bản ghim; hook làm mới token; báo cáo JSON làm nguồn máy kiểm; che token; CI cùng `-n`; không `--baseline`), 46 (nhóm API nâng cao)
- **Nguồn mới**: O mục 2.17 của `core/sources-core.md` (tài liệu Schemathesis, Hypothesis, uv; văn bản giấy phép Toolshop), đọc 2026-12-25; lần thăm dò môi trường của topic 2026-12-24 (K)
- **Số liệu** (`node tools/check-kit.mjs --stats`): quy tắc topic 18 (`FZ-01` → `FZ-18`), bài học topic 12 lúc đóng cụm (cụm 9b-L thêm `LFZ-13` → `LFZ-20`), `CK-FZ` 21, agent theo topic 7, sơ đồ theo topic 6; agent 18 (+2), lệnh điều phối 6 (+1), sơ đồ Mermaid 53 (+6), mục checklist của qa-reviewer 194 (+21), file trong kit 388 (+70); BACKLOG 92 mục (+6: BL-87 → BL-92)
- **Trạng thái**: tài liệu và code mẫu (56 file) xong; code mẫu đã chạy thật trên bản copy của kickoff (lần nháp, lần chính thức, `compare_draft.py`, `build_rtm.py`, `diff_versions.py`, `repro.py`, các ca phá có chủ đích); tài liệu topic đã đối chiếu với code mẫu; lượt soát PM + QA và vòng sửa duy nhất xong (quyết định chủ kit 23; `reviews/review-kit-v0.3-9b.md`); QA9B-01 → 06, QA9B-10 chờ lần chạy thật trên bản copy

**Thêm**

- `topics/api-fuzzing-schemathesis/`: README (cách dùng, cảnh báo phạm vi topic và code mẫu, sơ đồ agent, vận hành, thứ tự đọc), pipeline (luồng chính, thứ tự lần chính thức, hai bản; câu hỏi requirement gồm hai câu hỏi giỏ hàng; thuộc tính `PR-n` kèm oracle (bộ mẫu PR-1, PR-2, PR-5; PR-3, PR-4, PR-6 là ví dụ đồ án thêm); NC-1 → NC-4 kèm chỗ phải đỏ; kết cục và mã thoát; triage năm loại theo chữ ký; 17 cách báo đạt sai FG-01 → FG-17; so hai bản là bằng chứng phụ; CI cùng seed và `-n`), quy tắc `FZ-01` → `FZ-18`, bài học `LFZ-01` → `LFZ-12`, checklist `CK-FZ-01` → `CK-FZ-21`, phiếu setup-env, tooling (bản ghim, khuôn `fuzz/scope.json`, `viewpoint.csv`, `test-cases.csv`, luật `CF-n` của `check_fuzz.py` gắn với `FZ-nn`), thuật ngữ, khung `fuzz-plan.md`, khung `triage.md`.
- `topics/api-fuzzing-schemathesis/starter/`: code mẫu Python (phần code của cụm; bảng file ở README của code mẫu).
- Agent `script-gen-schemathesis`, `executor-schemathesis`; lệnh `commands/qa-orchestrator-api-fuzzing-schemathesis.md`.
- `core/sources-core.md` mục 2.17 (nguồn O của topic), quyết định chủ kit 47; `core/doc-standard-core.md` mục 9 tiền tố `FZ-` / `LFZ-`, họ `CK-FZ`, luật máy kiểm `CC-n`, `CF-n` không phải mã quy tắc.
- Nhóm "API nâng cao" ở bảng topic của `README.md`, `topics/README.md`: `api-fuzzing-schemathesis` hết "dự kiến"; dòng chọn topic ở `AGENTS.md`, `core/kickoff-checklist-core.md`; `agents/README.md`, `commands/README.md`.
- BL-87 → BL-89 (Hoãn), BL-90 (Bác); BL-91, BL-92 (Hoãn) ở vòng sửa sau soát.
- `reviews/review-kit-v0.3-9b.md`: lượt soát duy nhất, mã QA9B-01 → QA9B-13, PM9B-01 → PM9B-13, bảng "Xử lý sau review".

**Sửa**

- `tools/check-kit.mjs` cho code mẫu Python: K2, K5 quét thêm `.in`, `.lock`, `.conf`, `.ini`, `.python-version`; K5 bắt token JWT dài như token thật; K22 bỏ qua chú thích cuối dòng, docstring Python và `requirements*.lock`; K25 đòi file khoá có hash cho `requirements.in`, import Python giải được theo `pythonpath` của pytest và `sys.path.insert`. Đã chứng minh đỏ trên bản kit hỏng dựng tạm; `tools/README.md` ghi lại.
- Tài liệu topic `api-fuzzing-schemathesis` theo code mẫu đã xong: biến môi trường, luật CF-0 → CF-11 (CF-0, CF-7, CF-11 gắn C-04), cách gộp kết cục, đường dẫn hồ sơ, phạm vi feature ở `features.<feature>` của `fuzz/scope.json` (không có `tests/fuzz/<feature>/`), `repro.py` tìm bug theo chữ ký, cassette công bố chỉ giữ ca JUnit nêu, CI ba job.
- Repo đồ án `qa-contract-testing-pact` đổi tên thành `qa-api-contract-testing-pact` (2026-12-25): sửa dòng nguồn C và quyết định chủ kit 45 ở `core/sources-core.md`; mục lịch sử cũ giữ tên cũ.
- BL-79 đã nhận ở v0.3.0; BL-83 giữ Hoãn: topic áp review khởi động của project-manager khi cổng ủy quyền dạng Khuyến nghị ở FZ-18 (C bài học 12), chờ chủ kit quyết Bắt buộc.
- Vòng sửa sau soát (`reviews/review-kit-v0.3-9b.md`), tài liệu: phạm vi thuộc tính theo quyết định chủ kit 47 và bộ mẫu (PR-1, PR-2 chỉ with-bugs; sprint5 chạy PR-5, khảo sát giỏ hàng, lần chạy `reference`); phạm vi triage chỉ gồm lần chạy vai `triage`, chữ ký `reference` và khảo sát là bằng chứng đối chiếu; FZ-03 hạ về Khuyến nghị (BL-91), FZ-18 "nên có"; CK-FZ-19 soát ở lượt bước 1, CK-FZ-20, 21 ở `review-defects.md`; thẻ bước 0 ghi biến tài khoản bắt buộc; tooling mục 6 thêm `lib/env.py`, `diff_versions.py`, đủ bốn phần bộ mẫu; đường dẫn báo cáo, ví dụ triage, số đo FG-15.
- Vòng sửa sau soát, code mẫu (QA9B-01 → 13): công bố `schemathesis-report/` chỉ khi lần chính thức hợp lệ, kèm `RUN_ID`; che token cả đầu ra phần pytest, còn token là `run-error`; `command` so đủ cờ với `scope.json`; vai `reference` `incomplete` khi `missing_auth` hay không có ca được nhận; dòng triage `*` chỉ cho `noise`; `check_docs.py` mã 2 khi feature không có, báo BOM; `compare_draft.py` so chữ ký khảo sát; K22 của `tools/check-kit.mjs` theo dõi chuỗi ba nháy trên mọi dòng; test đơn vị 113. Tài liệu topic ghi theo.
- Chạy thật lần hai trên bản copy mới (hai lần nháp, hai lần chính thức, một lần sai mật khẩu) xác nhận các sửa trên; lần chạy này tìm thêm JWT trong body `"$base64"` của luồng ndjson thô mà `redact.py` chưa thấy (Gitleaks 90 chỗ). `count_jwts`, `redact_text` giải mã body `"$base64"`, che rồi mã hóa lại; test đơn vị 114; Gitleaks 0 sau sửa.

### Cụm 9b-L: bài học đồ án qa-api-fuzzing-schemathesis (2026-12-25)

Đưa về kit bài học của đồ án fuzz API đầu tiên dựng từ kit (nguồn F mới, `core/sources-core.md` mục 1, 2.18; đồ án `qa-api-fuzzing-schemathesis`, commit đóng `d3441a5`, kit `v0.3.0-dev+75e6d7f`, chạy `[0a]` → `[9]` feature `toolshop-catalog-cart` trên hai bản Toolshop: lần chính thức hai bản, 4 NC, 11 bug; lần CI đầu tiên trên GitHub cho bài học 13). Quyết định từng bài học: 11 nhận (1 → 4, 7 → 13), 2 nhận phần tài liệu và hoãn phần code (5, 6); phần còn lại và các cách làm khác ở BL-93 → BL-97. Phần thêm có hiệu lực Khuyến nghị. Lượt soát và vòng sửa duy nhất: `reviews/review-kit-v0.3-lessons-9b.md`.

- **Số liệu** (`node tools/check-kit.mjs --stats`): bài học topic api-fuzzing-schemathesis 20 (+8, `LFZ-13` → `LFZ-20`); file trong kit 391 (+3); quy tắc topic 18, `CK-FZ` 21 không đổi; BACKLOG 97 mục (+5: BL-93 → BL-97)
- **Chạy thử**: test đỏ viết trước (11 ca: 10 ở `tests/unit/test_project_lessons.py`, 1 ở `test_checkers.py`); code mẫu 126 test đơn vị pass (cụm 9b: 114) trên bản chép, venv từ `requirements.lock --require-hashes`. Bản chép gỡ trọn bộ mẫu: trước khi sửa `1 failed, 113 passed` và CF-1 1 lỗi; sau khi sửa xanh (1 skip có lý do), `check_fuzz.py`, `check_docs.py` 0 lỗi. Trên bản chép dữ liệu của đồ án: `repro.py` chọn ca 201 của BUG-06 (trước: 409); RTM ghi AC-5 "Không đạt" chỉ với bug Critical của nó. Ảnh Schemathesis ghim chạy với uid lạ trên Docker Desktop
- **Bài học 13**: đồ án cần bốn lượt sửa workflow (ba lượt CI đỏ: mở quyền; `sudo -E` bị bỏ qua; `sudo` đặt lại umask 022) trước khi job `stack` xanh trên runner; workflow của code mẫu chép nguyên cách đã xanh. `--user` của `lib/sut.py` cho người chạy không phải root chưa chứng minh trên runner
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo
- **Vòng sửa** (`reviews/review-kit-v0.3-lessons-9b.md`, `RL9B-01` → `RL9B-07`, Lớn 2, Nhỏ 5, 7/7 đã xử lý): workflow mang cách đã xanh trên runner và in stderr của `st`, `user_args()` không thêm `--user` khi chạy bằng root (RL9B-01); `--case` ở lệnh điều phối và pipeline (RL9B-02); proxy NC-2 cùng uid (RL9B-03); severity lấy từ đầu của ô (RL9B-04); cột "AC met" của báo cáo (RL9B-05); tách dòng dài, LFZ-20 ghi số lượt CI (RL9B-06); mục này và bảng số liệu (RL9B-07). 126 test đơn vị pass

**Thêm**

- Code mẫu `api-fuzzing-schemathesis`:
  - `repro.py` `cases_of()`: id ca ở cột "Id ca" của dòng triage đứng trước, `--case=<id ca>` chọn ca, đầu ra liệt kê các ca khác của chữ ký (bài học 8; LFZ-16).
  - `lib/report.py` `strip_html_bodies()`, `html_bodies()`: lần chính thức công bố cassette không có thân HTML dài hơn 1 000 ký tự; `check_fuzz.py` CF-12; `tools/strip_debug_pages.py` ngoài `CODE_PATHS` cho cassette đã công bố (bài học 12; LFZ-19).
  - `lib/report.py` `stderr_head()`: thiếu báo cáo JSON thì thông điệp mang vài dòng đầu của stderr của `st`, đã che token; `lib/sut.py` `user_args()`: container `st` và proxy NC-2 chạy bằng uid:gid của máy khi người chạy không phải root (bài học 13; LFZ-20).
  - `lib/nc.py` `falsifying()` cắt khối `Explanation:` của Hypothesis; test NC của bộ mẫu gọi hàm này (bài học 9; LFZ-17).
  - `tests/unit/test_project_lessons.py`: ca của bài học 3, 4, 7 → 10, 12, 13.
- `topics/api-fuzzing-schemathesis/`: bài học `LFZ-13` → `LFZ-20`.
- `core/template-test-completion-report-core.md` cách dùng ý 11 (phần mở đầu trong 85 từ), nhãn Source gọn (bài học 11).
- `core/sources-core.md`: nguồn F (mục 1), mục 2.18 đích từng bài học.
- BL-93 → BL-95, BL-97 (Hoãn), BL-96 (Bác); BL-84 ghi phần rút gọn khung báo cáo đã nhận.

**Sửa**

- Code mẫu: `check_docs.py` luật 7 nhận đường dẫn máy có `\` nhân đôi của JSON (bài học 9). `lib/scope.py` nhận `"features": {}`, CF-1 đòi mục của mỗi `qa-runs/<feature>/`; `PROPERTY_GUARDS` của `test_checkers.py` bỏ file đã gỡ (bài học 3, 4; LFZ-14). `build_rtm.py`: bug theo cột AC, AC có bug mở Critical, High là "Không đạt", chỉ Medium, Low là "Đạt, có bug mở", thiếu severity là "Cần xem lại"; `defects.md` của bộ mẫu theo thang C-16 (bài học 7; LFZ-15). `diff_versions.py` liệt kê `Stateful tests` và method ngoài đặc tả (bài học 10; LFZ-18). Workflow: bước nháp chạy bằng root, in stderr của `st` khi lỗi (bài học 13).
- Pipeline của topic: bước 1 (bộ câu tìm kiếm, bảng PR oracle hai chiều; bài học 2; LFZ-13), bước 6 (`--case`, cột "Bản" của bug), mục 5.2 (lần chính thức khi câu trả lời ủy quyền chưa xác nhận; bài học 5), 6.1 (bug tìm bằng thuộc tính luôn `failed`; bài học 6), 7 (feature thật so với bộ mẫu; bài học 1), 12 (CI trên runner Linux); dải `CF-0` → `CF-12`.
- Tooling của topic mục 2, 4, 6; phiếu setup-env mục 1, 4; FZ-03 (kết quả công bố không chứa mã của hệ thống được test), CK-FZ-21; README topic và code mẫu; lệnh điều phối của topic (`--case`).

## Sau v0.2.0

- README: sửa phiên bản và danh sách topic ở phần đầu; thêm mục Summary (English) sau khối mở đầu (2026-12-24).

## v0.2.0 (2026-12-24)

Đợt topic v0.2: `security-web-api`, `performance-k6`, `database-sql`; `mobile-appium` dời sang bản tương lai (quyết định chủ kit 43); không làm topic `ai-chatbot-llm`, chatbot đã chạy ở dự án [ai-chatbot-testing](https://github.com/MyHanhYuuki/ai-chatbot-testing) (quyết định chủ kit 44), cả hai ngày 2026-12-24. Một tag `kit-v0.2.0` khi đủ 3 topic; mỗi topic xong có tag chú thích `kit-v0.2.0-<topic>` (quyết định chủ kit 28).

### Đợt 7: hướng dẫn trước khi viết (2026-12-13)

- Hướng dẫn của project-manager và qa-reviewer, bản gộp, lượt soát duy nhất của bản gộp (project-manager, Cần sửa, đã sửa đủ 17 mục, không lượt 2 theo quyết định chủ kit 23): `reviews/guide-v0.2-pm.md`, `reviews/guide-v0.2-qa.md`, `reviews/guide-merge-v0.2.md`, `reviews/review-guide-merge-v0.2-pm.md`.
- Quyết định chủ kit 24 → 29 (chủ kit uỷ quyền project-manager quyết): `core/sources-core.md` mục 6, `reviews/decisions-v0.2.md`.
- Thứ tự cụm: 8-0 nền đa topic → 8a security → 8b performance song song 8c database → 8d mobile → 8e chatbot. Ước tính khoảng 4,8–5,7 triệu token, 11–12,5 phiên (chưa đo).

### Cụm 8-0 phần A: core (2026-12-14)

Phần A sửa core, `AGENTS.md`, hai file của topic web, BACKLOG; phần B (agent, lệnh theo topic, `checklist-web-api-playwright.md`, máy kiểm, script copy) ở mục "Cụm 8-0 phần B", phần C1 ở mục "Cụm 8-0 phần C1", chạy thử và vòng sửa ở mục "Cụm 8-0 phần C"; bảng số liệu dưới tính cả bốn phần.

- **Quyết định áp**: 24 → 32 (30 → 32 chủ kit chốt 2026-12-14 theo đề xuất tiếp nhận của PM)
- **Nguồn mới**: B (đồ án chatbot, `bbdc77a`, đang chạy)
- **Bản lưu**: [reviews/proposal-intake-v0.2-pm.md](reviews/proposal-intake-v0.2-pm.md)

| Mục | Số | Dải mã, ghi chú |
|---|---|---|
| Quy tắc core | 50 | `C-01` → `C-50` (+4) |
| Quy tắc topic web-api-playwright | 42 | `PW-01` → `PW-42`; PW-07 trỏ C-48; +4 ở đợt bài học đồ án W (PW-39 → PW-42) |
| Bài học core | 26 | +2 ở đợt bài học đồ án H (LC-25, LC-26); `LC-01` → `LC-24` (+5, nguồn B) |
| Bài học topic web-api-playwright | 23 | `LPW-01` → `LPW-23`; LPW-15 thêm dòng **Lặp lại**; +6 ở đợt bài học đồ án W (LPW-16 → LPW-21); +2 ở đợt bài học đồ án S (LPW-22, LPW-23) |
| Agent theo topic web-api-playwright | 7 | nhãn **Agent tham gia** (ngoài `intake` luôn copy) |
| Họ checklist theo topic web-api-playwright | 4 | `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` |
| Sơ đồ theo topic web-api-playwright | 11 | +2 sơ đồ README (agent, vận hành); trong `topics/web-api-playwright/` |
| Quy tắc topic security-web-api | 15 | `SEC-01` → `SEC-15` (cụm 8a) |
| Bài học topic security-web-api | 3 | `LSEC-01` → `LSEC-03` (đợt bài học đồ án S); khung ở cụm 8a |
| Agent theo topic security-web-api | 8 | nhãn **Agent tham gia**, gồm `executor-zap` (cụm 8a) |
| Họ checklist theo topic security-web-api | 1 | `CK-SEC` (cụm 8a) |
| Sơ đồ theo topic security-web-api | 6 | +2 sơ đồ README (agent, vận hành); trong `topics/security-web-api/` (cụm 8a) |
| Quy tắc topic performance-k6 | 16 | +1 ở đợt bài học đồ án H (PF-16); `PF-01` → `PF-15` (cụm 8b) |
| Bài học topic performance-k6 | 5 | +3 ở đợt bài học đồ án H (LPF-03 → 05); `LPF-01`, `LPF-02` (cụm 8b) |
| Agent theo topic performance-k6 | 7 | nhãn **Agent tham gia**, gồm `script-gen-k6`, `executor-k6` (cụm 8b) |
| Họ checklist theo topic performance-k6 | 1 | `CK-PF` (cụm 8b) |
| Sơ đồ theo topic performance-k6 | 7 | +2 sơ đồ README (agent, vận hành); trong `topics/performance-k6/` (cụm 8b) |
| Quy tắc topic database-sql | 21 | `DB-01` → `DB-21` (cụm 8c) |
| Bài học topic database-sql | 7 | +5 ở đợt bài học đồ án D (LDB-03 → 07); `LDB-01`, `LDB-02` (cụm 8c) |
| Agent theo topic database-sql | 7 | nhãn **Agent tham gia**, gồm `script-gen-sql`, `executor-sql` (cụm 8c) |
| Họ checklist theo topic database-sql | 1 | `CK-DB` (cụm 8c) |
| Sơ đồ theo topic database-sql | 7 | trong `topics/database-sql/` (cụm 8c) |
| Mục checklist mở và đóng đồ án | 29 | `CK-KICKOFF-01` → `21`, `CK-CLOSE-01` → `08` (+4) |
| Dòng sổ xung đột | 36 | không đổi |
| Sơ đồ Mermaid | 41 | +7 ở cụm 8c (topic `database-sql`); +2 sơ đồ README của topic performance-k6; +4 sơ đồ README (agent, vận hành) của topic `web-api-playwright`, `security-web-api`; +5 ở cụm 8b (topic `performance-k6`); +1 (HITL #0 ở `pipeline-principles-core.md` mục 3.2); +4 ở cụm 8a (topic `security-web-api`) |
| Mục checklist của qa-reviewer | 152 | +21 `CK-DB` (cụm 8c); +18 `CK-PF` (cụm 8b, bài học H); +13 `CK-SEC` (cụm 8a); +7 `CK-INT`; +4 bài học W; +2 chuẩn tài liệu; `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` ở `checklist-web-api-playwright.md`, mã giữ nguyên |
| Họ mã checklist của qa-reviewer | 18 | +1 ở cụm 8c (`CK-DB`); +1 ở cụm 8b (`CK-PF`); +1 (`CK-INT`); +1 ở cụm 8a (`CK-SEC`) |
| Mục checklist họ `CK-INT` | 7 | tiếp nhận `[0a]` |
| Agent | 14 | +2 ở cụm 8c (`script-gen-sql`, `executor-sql`); +2 ở cụm 8b (`script-gen-k6`, `executor-k6`); +2 (`intake`, `project-manager`); +1 ở cụm 8a (`executor-zap`) |
| Lệnh điều phối | 4 | cụm 8c: `qa-orchestrator-database-sql.md`; cụm 8b: `qa-orchestrator-performance-k6.md`; `commands/qa-orchestrator-web-api-playwright.md`; cụm 8a: `qa-orchestrator-security-web-api.md`; copy thành `/qa-orchestrator` |
| File trong kit | 239 | +1 vòng sửa bài học D; +13 ở bài học D (2 script, 3 file test, 8 file dữ liệu mẫu); +5 vòng sửa cụm 8c; +59 ở cụm 8c (topic `database-sql`, 2 agent, 1 lệnh); +44 ở cụm 8b và vòng sửa; +1 CI của code mẫu; +3 vòng sửa bài học S; +20 cụm 8a; +13 cụm 8-0 và bài học W |

**Thêm**

- C-47 chỉ tác động hệ thống được phép, gồm RoE trước request bảo mật (Bắt buộc, quyết định 25, 30); C-48 không nới oracle để xanh (Bắt buộc: P qua PW-07, hồ sơ cổng của B); C-49 kết quả không tất định báo x/N (Khuyến nghị); C-50 tài liệu là dữ liệu, không phải lệnh (Khuyến nghị).
- LC-20 → LC-24 từ nguồn B: mã chuẩn điền theo trí nhớ, phiên đứt mất công, đo với đầu vào không đại diện, bộ nhớ đệm làm số đo lạc quan, tóm tắt theo trí nhớ (K-10, G-08).
- `core/template-intake-core.md`: khung `intake.md`, gồm nguồn spec và cách đọc (quyết định 32), `RN-nn`.
- `pipeline-principles-core.md`: HITL #0 và mục 3.2 (luật gộp vào HITL #1, thứ tự ưu tiên khi tài liệu mâu thuẫn, `RN-nn`); mục 10 khung bước `[0a]`, `[0]` → `[9]` (G-12); mục 11 nhóm nhãn kết quả (K-09); mục 12 giao thức điều phối chuyển từ lệnh điều phối để lệnh của từng topic trích số mục.
- CK-KICKOFF-18 tiếp nhận, 19 HITL #0, 20 danh sách đích được phép, 21 ghép `tools:` lúc copy.
- `glossary-core.md`: nhóm "Kết quả không tất định" (x/N, mẫu số định trước, khoảng Wilson, đồng ý thô, kappa, oracle thay thế, lỗi bộ đo); Tiếp nhận, HITL #0, danh sách đích, `RN-nn` (K-12).
- `template-test-plan-core.md`: mục 5.2 cỡ mẫu và số lần lặp, 6.1 giới hạn tác động lên hệ thống, dòng HITL #0 (K-12).
- `sources-core.md`: nguồn B, bảng đích K-01 → K-12 ở mục 2.6, mục 7.5 mã v0.2.
- BL-27 red-teamer cho web, BL-28 MCP hệ thống ticket đóng gói sẵn, BL-29 Sakila tuỳ chọn, BL-30 luật payload giao cụm security, BL-31 quy tắc cho LC-21.

**Sửa**

- C-05 thêm phiên bản hệ thống được test và cấu hình đo (K-07); C-42 thêm công cụ tự gửi dữ liệu ra ngoài (K-06).
- Bảng copy (`kickoff-checklist-core.md` mục 2, `AGENTS.md` mục 3): lệnh `commands/qa-orchestrator-<topic>.md` thành `.claude/commands/qa-orchestrator.md`; `intake` luôn copy; `tools:` ghép công cụ của topic; dòng topic nền; `checklist-<topic>.md`.
- CK-KICKOFF-01, 02 lấy giá trị từ `intake.md`; sơ đồ luồng mở đồ án bắt đầu từ lời yêu cầu; khung `CLAUDE.md` của đồ án nhắc chạy tiếp nhận trước.
- `pipeline-principles-core.md` mục 3: "ít nhất bốn cổng (HITL #0 → #3), topic được thêm, không bỏ" thay "ba cổng" (K-08, G-05, quyết định 30); `hitl_pending` nhận `"HITL #0"`.
- `doc-standard-core.md`: mục 8 hiệu lực của nguồn B (quyết định 25), mã chuẩn ngoài (K-05); mục 9 tiền tố topic v0.2 (G-01), họ checklist (G-13), `RN-nn`; mục 12 Bắt buộc vì lặp ở đồ án thứ hai.
- LC-17, LPW-15: dòng **Lặp lại** từ nguồn B (ai-log #8, #4).
- `AGENTS.md`: mục 1 tiếp nhận là việc đầu khi người dùng nói "test màn hình X"; mục 5 "một đợt topic tăng số phụ" (quyết định 28); mục 7 cấm request trước HITL #0.
- BL-10, BL-11 nhận một phần theo quyết định 26.

### Cụm 8-0 phần B: agent và lệnh (2026-12-14)

Tách phần Playwright khỏi agent chung, thêm agent tiếp nhận và project-manager, mỗi topic một lệnh điều phối mỏng, script copy kit (quyết định 24, 26, 30; hướng dẫn PM v0.2 mục 3.1, 3.2, 3.7, 3.8; G-13).

**Thêm**

- `agents/intake.md` (bước `[0a]`, chỉ đọc tài liệu, không chạm hệ thống; trỏ `pipeline-principles-core.md` mục 3.2 và `template-intake-core.md`), `agents/project-manager.md` (từ nguồn B `bbdc77a`, khung kit, mức phát hiện của kit).
- `topics/web-api-playwright/checklist-web-api-playwright.md`: họ `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API` chuyển nguyên văn từ qa-reviewer, mã giữ nguyên; lệnh máy kiểm và chạy thử của reviewer. Họ chung mới `CK-INT` ở qa-reviewer.
- `tools/kickoff-copy.mjs`: copy theo bảng copy một topic (agent `intake` + "Agent tham gia", ghép lớp công cụ vào `tools:` của agent chung, lệnh đổi tên, README thành `readme-*.md`, điền khung bản đồ, topic nền, code mẫu gồm file ẩn), `--dry-run`, dừng khi file đã có trừ `--force`; đóng BL-19. Chạy thử: 53 file, `check-kit --project` Lỗi 0 (2 Cảnh báo K21 ở `sources-core.md` dòng quyết định 23, 28 nhắc `BACKLOG.md`, `CHANGELOG.md`).
- Pipeline web: thẻ "Bước 0a", HITL #0 ở sơ đồ 2.1, bảng vai, bảng cổng mục 5.1 (thêm cột vị trí, loại theo G-05; dòng luật trước lần chạy chính thức, luật đích), mẫu tin nhắn HITL #0, hai dòng `[0a]` ở bảng chạy tiếp 8.2. Phiếu setup-env: ô danh sách đích được phép, người duyệt HITL #0, điền trước từ `intake.md`.
- BL-32 (chặn host ngoài danh sách bằng máy ở code mẫu, máy kiểm đọc `intake.md`), BL-33 (dòng `PW-` còn trong họ chung).

**Sửa**

- Đổi tên `commands/qa-orchestrator.md` thành `commands/qa-orchestrator-web-api-playwright.md`, rút thân bài 230 → 90 dòng: trỏ `pipeline-principles-core.md` mục 12 cho giao thức chung, thẻ bước, mẫu tin nhắn HITL và bảng chạy tiếp chỉ ở pipeline (bỏ bảng chạy tiếp chép hai nơi); khuôn trạng thái trùng core, `hitl_pending` có `"HITL #0"`.
- Agent chung bỏ công cụ MCP khỏi `tools:` (ghép lúc copy theo `mcp-web-api-playwright.md` mục 3): test-design, qa-reviewer, bug-reporter. Thân bài: test-design 132 → 118, test-impl 79 → 71, bug-reporter 132 → 131, qa-reviewer 289 → 254 dòng. Phần web chuyển nguyên văn sang thẻ bước 1, 6 của pipeline; khuôn CSV chỉ trỏ tooling mục 5; câu trỏ `pipeline-<topic>.md`, `rules-<topic>.md`.
- script-gen-playwright, executor-playwright, healer-playwright: chỉ đổi câu trỏ checklist.
- `check-kit.mjs`: đích copy của lệnh theo topic; `intake` luôn copy; K9 agent chung không có `mcp__`, không chép dòng tiêu đề CSV, dòng bảng công cụ của agent chung là lớp công cụ; K11 trần 150 dòng cho agent, lệnh không có bản P; K15 danh sách bước review có `intake`, luật lượt 2 chỉ kiểm ở core; K21 kiểm `tools:` của bản copy = gốc + lớp topic. Đọc mã topic từ pipeline, K8 theo topic, K16 checklist, K17 topic nền, K22, K23: phần C.
- README của `agents/`, `commands/`, `tools/`, topic web và README của kit (9 agent, luồng mở đồ án bắt đầu bằng tiếp nhận); `reviews/decisions-v0.2.md` thêm quyết định 30 → 32.

### Biên tập trước khi công bố (2026-12-15)

Đợt biên tập văn phong và nguồn trước khi đưa kit cho người khác dùng; không đổi mã, số quyết định, link hay sơ đồ.

- **Chính sách nguồn**: tài liệu ngoài không có giấy phép rõ ràng không được trích dẫn; ý lấy từ đó viết lại hoàn toàn bằng lời của kit, ghi là ý của kit (K), hiệu lực Khuyến nghị. Bảng mã nguồn còn P, L, O, K, B; thứ tự ưu tiên P → L → O (`core/sources-core.md` mục 1, 3, 5; `CLAUDE.md` mục "Nguồn và mã").
- **Văn phong**: viết cho nhiều người đọc, tiếng Việt kỹ thuật chuẩn, câu trung tính; không trích lời trao đổi với chủ kit, quyết định viết thành quy tắc kèm lý do (`CLAUDE.md` mục "Văn phong"). Áp cho mọi file, kể cả biên bản ở `reviews/`.
- **Máy kiểm**: `check-kit.mjs` K24 "Văn phong và nguồn cấm" (Lỗi), mô tả ở `tools/README.md`.

### Cụm 8-0 phần C1: máy kiểm đa topic và dọn (2026-12-15)

Máy kiểm đọc mọi việc riêng của topic từ nhãn và mục của topic, thêm topic không sửa script; đóng BL-32, BL-33 (hướng dẫn PM v0.2 mục 1.5, 1.8).

**Thêm**

- `check-kit.mjs` K22: topic có nhãn `- **Tác động lên đích**: có …` thì URL đích mặc định trong code mẫu và phiếu setup-env phải cục bộ (`localhost`, `127.0.0.1`, tên dịch vụ Docker), code mẫu có script `check-target`; host công khai là Lỗi.
- `check-kit.mjs` K23: tiền tố của kit trùng mã chuẩn ngoài (`LLM-`, `API-`…) là Lỗi; `LLM0n`, `ASI0n` thiếu năm là Cảnh báo.
- Code mẫu web (BL-32): `tests/utils/target-guard.ts` đọc `QA_ALLOWED_HOSTS` (danh sách đích của phiếu setup-env, chép từ `intake.md`); `playwright.config.ts` dừng khi base URL ngoài danh sách hay danh sách trống; fixture `page` chặn chuyển trang và request ghi tới host khác. `check-docs.mjs` kiểm 12: `intake.md` có mặt, mốc `Chốt HITL #0` điền khi đã có bước sau, mục "Đích được phép" có host, ô `<…>` còn sót (Cảnh báo).
- `checklist-web-api-playwright.md` mục 6 "Quy tắc topic cho họ chung"; nhãn **Thư mục bỏ qua** ở `tooling-web-api-playwright.md` mục 2.

**Sửa**

- `check-kit.mjs`: K6 đọc tiền tố từ nhãn **Mã topic**, báo Lỗi khi hai topic cùng tiền tố, tiền tố trùng họ core hay mã sản phẩm, khối không mang tiền tố đã khai, một họ `CK-` nằm hai file; K8, `--stats` một nhóm dòng cho mỗi topic (quy tắc, bài học, agent, họ checklist, sơ đồ); K9 khuôn máy đọc lấy từ mục 5 tooling của mọi topic, bảng công cụ từ `mcp-` mục 3 hoặc tooling mục 7; K11 bảng nguồn B; K15 bước `healer` chỉ khi có topic dùng `healer-*`; K16 mỗi topic có `checklist-<topic>.md`; K17 giả lập topic nền, chép đè phải ghi ở tooling mục 6, mỗi topic có lệnh đổi tên; K18 tên cũ theo nguồn P, B; K21 thư mục bỏ qua theo tooling mục 2.
- BL-33: CK-TD-09, CK-TI-07, CK-DEF-08, CK-CI-01 (họ chung) và thân bài test-impl không trích `PW-`, ghi "quy tắc topic"; mã `PW-`, `LPW-` sang `checklist-web-api-playwright.md` mục 6 và thẻ bước 2 của pipeline web; mã checklist không đổi.
- `pipeline-principles-core.md` mục 7: bảng "có file nào thì bước nào xong" gọi là "Chạy tiếp" như mục 8.2 của pipeline web, bỏ tên "Resume".
- `tools/README.md` (bảng mã kiểm, bảng nhãn máy đọc), `topics/README.md` (nhãn **Tác động lên đích**, dạng **Mã topic**), README code mẫu, tooling mục 2, 6, phiếu setup-env (biến `QA_ALLOWED_HOSTS`).

### Cụm 8-0 phần C: chạy thử và sửa (2026-12-15)

Một lần chạy thử kickoff thật trên Toolshop cục bộ tới HITL #1, một lượt soát hai vai (project-manager và qa-reviewer), một vòng sửa (quyết định chủ kit 23, 31).

- **Bản lưu**: [reviews/review-kit-v0.2-8-0.md](reviews/review-kit-v0.2-8-0.md) (R8-01 → R8-23, bảng "Xử lý sau review"), [reviews/trial-kickoff-v0.2-8-0.md](reviews/trial-kickoff-v0.2-8-0.md)
- **Kết quả soát**: Cần sửa; Nghiêm trọng 1, Lớn 12, Nhỏ 8, Nghi ngờ 2; 22 / 23 đã sửa hoặc giải quyết, R8-23 vào BL-34; chạy thử lại vào BL-35
- **Tự kiểm**: bản copy mới chạy `npm ci`, typecheck, lint, 15 test đơn vị của chặn đích, `playwright test --list` không cần file giữ chỗ; smoke trên Toolshop cục bộ xanh

**Thêm**

- Chặn đích theo `scheme://host:cổng` (cổng mặc định điền sẵn), bí danh loopback `localhost` / `127.0.0.1` / `::1` chỉ khi cùng scheme và cổng; chặn mọi phương thức, tài nguyên bên thứ ba, WebSocket; fixture `context`, `request`, `newContext`; bộ đếm request (R8-01, R8-03, R8-07).
- Code mẫu: `qa-targets.json` (danh sách đích có commit, ngân sách khám phá, email demo được phép; `QA_ALLOWED_TARGETS` chỉ ghi đè ở CI), `package-lock.json`, `tests/data/bugs.ts` rỗng, seed trung tính, `tests/unit/target-guard.unit.ts` và lệnh `npm run test:unit` (project `unit`, không mở trình duyệt) (R8-04 → R8-06).
- `pipeline-principles-core.md` mục 3.2: đích phụ phát hiện khi khám phá (HITL #0 bổ sung), ngân sách khám phá và định nghĩa request, duyệt một phần ở HITL #0, bí mật lộ trong tài liệu; mục 4.1: tự soát khi không gọi được qa-reviewer (R8-02, R8-07, R8-11, R8-17, R8-18).
- `template-intake-core.md` mục "Khung q-and-a.md": một khuôn cho mục Tiếp nhận và bước 1 (R8-12).
- `check-kit.mjs` K25: code mẫu có lockfile, import tương đối trỏ tới file có thật, không còn tên hệ thống cũ (nhãn **Tên hệ thống cũ** ở tooling mục 6).
- BL-34 (kiểm chứng chặn đích khi khám phá qua MCP), BL-35 (chạy thử lại kịch bản Toolshop).

**Sửa**

- C-47: đơn vị đích, bên thứ ba với mọi phương thức, danh sách trong file có commit, HITL #0 bổ sung (R8-01 → R8-03, R8-06).
- Duyệt kế hoạch test là mục bắt buộc của phiếu HITL #1 ở feature đầu, không thêm cổng: `pipeline-principles-core.md` mục 3, CK-KICKOFF-17 và sơ đồ mở đồ án, pipeline web mục 5.1, lệnh điều phối `[0a]` theo đúng thứ tự CK-KICKOFF-02 → 17, `AGENTS.md` mục 4, setup-env mục 7 (R8-10).
- `AGENTS.md` mục 1 (trước HITL #0 chỉ có `qa-runs/<feature>/`; tự soát ở kit), mục 3 (copy bằng `kickoff-copy.mjs`); CK-KICKOFF-03 (`.env` không bắt buộc), 07, 20 (R8-06, R8-11, R8-13, R8-14).
- Pipeline web: thẻ `[0a]`, bước 0 (`npm ci`, `test:unit`), bước 1 (máy kiểm theo bước, khám phá trong ngân sách, đọc trước khi đoán URL), mục 5.1 (khuôn HITL #0, HITL #0 bổ sung, HITL #1 có dòng tiếp nhận, khám phá, kế hoạch), mục 7 (nguồn tên web) (R8-08, R8-15, R8-20).
- `check-docs.mjs`: suy bước từ file đang có, `--step=<n>`; kiểm riêng tư cho qua domain dành riêng, domain của đích, `allowedEmails`; kiểm 12 so tiêu đề bảng `q-and-a.md`, chuyển xuống sau kiểm 11 (R8-08, R8-09, R8-12, R8-21).
- Code mẫu: bỏ Page Object, tài khoản, URL, biến `RB_*` và mã ticket của hệ thống cũ khỏi fixture, cấu hình, chú thích script; `testIdAttribute` mặc định `data-testid`; ESLint chặn `browser.newContext()` trực tiếp; repro-kit gắn chặn đích (R8-03, R8-05).
- Agent: `intake` (đích, tên feature, che nguyên văn, bí mật lộ, khuôn câu hỏi), `test-design` (khuôn `q-and-a.md` trỏ core), `project-manager` ("Dùng khi" ở đồ án chỉ khi topic liệt kê, R8-22).
- Phiếu setup-env: đích `scheme://host:cổng`, bí danh loopback, ngân sách khám phá, email demo, thiếu tác giả commit (R8-19); tooling mục 2, 3, 6; README code mẫu (câu "khám phá qua MCP" ghi chưa kiểm chứng, R8-23); `tools/README.md` (K25); `reviews/README.md`.

### Bài học đồ án W: topic và code mẫu (2026-12-18)

Đưa về kit bài học phần topic và code mẫu của đồ án đầu tiên dựng từ kit (nguồn W mới, `core/sources-core.md` mục 1, 2.8): bài học 1, 3, 4, 6, 8–14, 17; bài học 5, 7 không cần đổi; bài học 2, 15, 16, 18 (chuẩn tài liệu và khung) ở đợt riêng. Quy tắc và bài học mới có hiệu lực Khuyến nghị vì mới gặp ở một đồ án (`core/lessons-learned-core.md` mục 3.3).

- **Số liệu**: quy tắc topic 42 (+4), bài học topic 21 (+6), mục checklist của qa-reviewer 98 (+4); bảng ở mục "Cụm 8-0 phần A" ghi tổng hiện tại (`node tools/check-kit.mjs --stats`)
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --name=trial-web-lessons`; `npm ci`, typecheck, lint 0 lỗi; 16 test đơn vị pass; `check:docs` 0 lỗi; `check-kit --project` 0 Lỗi; hệ thống mẫu chạy cục bộ: smoke thuộc tính test id đỏ với `data-testid`, xanh với thuộc tính thật; `test:run --serial` ghi một file, 2 + 1 test, nhóm có tag không bị skip
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; kiểm mới của K21 (tên gói giữ chỗ) đã chứng minh báo Lỗi bằng bản copy sửa tạm ngoài repo

**Thêm**

- PW-39 script-gen-playwright chạy thử có giới hạn (một lần mỗi nhóm, chạy lại riêng test đã sửa); lần chạy chính thức vẫn của executor-playwright, vì lần chạy thử không có file kết quả, `code_hash` và do người viết code tự chấm (bài học 9, 14).
- PW-40 gửi form nhiều lần trong một phiên: chờ response của chính lần gửi; PW-41 phiên giả mạo trên SPA: tải lại đầy đủ từ trang trống, kiểm đột biến một lần (bài học 13); PW-42 test case không đoán chi tiết cài đặt chưa quan sát (bài học 10).
- LPW-16 → LPW-21: thuộc tính test id sai chỉ lộ khi khám phá, khám phá SPA tốn request, biểu thức khớp nhầm câu gần giống, đổi hash không khởi động lại SPA, đọc thông báo của lần gửi trước, nhóm một worker bị skip.
- CK-SG-15 → 17, CK-EXEC-12 ở `checklist-web-api-playwright.md`.
- Code mẫu: `--serial=<tag>` cho `run-tests.mjs` và `run-evidence.mjs` (hàm `runPlaywright` ở `scripts/lib/run-summary.mjs`: hai nhóm, một file kết quả, trường `groups`); smoke thứ hai của `tests/seed.spec.ts` kiểm thuộc tính test id; khoá `_example_targets` trong `qa-targets.json`; `loadTargets` báo chỉ số và dạng đúng khi phần tử sai dạng hay file không phải JSON, có test đơn vị.
- `tools/kickoff-copy.mjs --name` đặt tên gói `package.json`, `package-lock.json` (mặc định: tên thư mục đã chuẩn hoá); K21 báo Lỗi khi còn `<ten-do-an>`.
- Nguồn W ở `core/sources-core.md` mục 1, bảng đích mục 2.8.

**Sửa**

- `run-tests.mjs`: lần chạy có `--grep-invert` do người gọi truyền ghi `scope` `subset:không <biểu thức>`, không còn là `full`; `build-rtm.mjs` so lần chạy gốc theo TC id thay cho so số test, thông báo hết hiệu lực nói rõ sửa chú thích cũng tính, thông báo thiếu lần chạy full nhắc `--serial` (bài học 12, 17).
- `check-docs.mjs` kiểm 4: TC `automatable` còn `draft` chưa có test là cảnh báo, không phải lỗi (bài học 11).
- PW-12 smoke kiểm thuộc tính test id; PW-20 nhóm một worker chạy bằng `--serial`, không sửa `tests/` sau lần chạy chính thức (chọn luật thay cho bỏ chú thích khỏi băm, lý do ở khối); PW-24 ước lượng request của web tính theo số phiên mới.
- `pipeline-principles-core.md` mục 3.2: ngân sách khám phá không áp cho lần chạy chính thức; giới hạn của lần chạy chính thức đặt riêng ở HITL #0, đích loopback riêng được ghi "không giới hạn" (bài học 8).
- Pipeline web: bước 0 (tên gói, smoke test id), bước 1 (chi phí một phiên mới, cách tiết kiệm request), bước 2 (PW-42), bước 3 (dòng "Chạy thử", lượt 2 đọc `git diff`, TC `draft`), bước 4 (`--serial`), bảng vai.
- Phiếu setup-env: ô thuộc tính test id điền trước khám phá, ô giới hạn request của lần chạy chính thức, ô ngân sách khám phá chỉ cho khám phá; tooling mục 3, 4, 6; README code mẫu; agent script-gen-playwright, executor-playwright; `agents/README.md`; CK-KICKOFF-07; `tools/README.md`.
- BL-36 → BL-38 mới.

### Bài học đồ án W: chuẩn tài liệu và khung (2026-12-18)

Đưa về kit bài học 2, 15, 16, 18 của đồ án W (`core/sources-core.md` mục 2.8) và nhận BL-36. Tài liệu sinh từ khung phải đọc được như hồ sơ cho đội: trạng thái hiện tại trong thân bài, diễn biến ở mục "Lịch sử thay đổi", không câu nhắc việc hay chữ hẹn theo bước. Phần thêm có hiệu lực Khuyến nghị vì mới gặp ở một đồ án.

- **Số liệu**: mục checklist của qa-reviewer 100 (+2: CK-FINAL-05, 06); họ `CK-FINAL` 6; quy tắc, bài học, mục checklist mở và đóng đồ án không đổi (`node tools/check-kit.mjs --stats`)
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --name=trial-voice` (59 file, khuôn trạng thái của lệnh điều phối mang `v0.1.0`); `npm ci`, typecheck, lint 0 lỗi; 16 test đơn vị pass; `check:docs` 0 lỗi, 0 cảnh báo; `check-kit --project` 0 Lỗi, 0 Cảnh báo; bản copy đã xoá
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; kiểm mới đã chứng minh bằng dữ liệu hỏng dựng tạm ngoài repo rồi xoá: K17 (số cứng ở `kit_version`), K24 (chữ hẹn theo bước trong file agent), K20 (cùng mẫu ở file copy, Cảnh báo), K21 (`<vX.Y.Z>` còn ở lệnh điều phối của bản copy), `check-docs.mjs` kiểm 11 (hai cảnh báo ở thân bài, không cảnh báo dòng ở mục "Lịch sử thay đổi")

**Thêm**

- `doc-standard-core.md` mục 15 "Giọng văn của tài liệu": trình bày sự thật thay cho lời nhắc, lời dặn agent chỉ ở file agent, lệnh điều phối, `CLAUDE.md`; thân bài là trạng thái hiện tại, diễn biến vào "Lịch sử thay đổi"; mã nội bộ giải thích ở lần đầu, không xếp quá hai mã trong một câu; câu đầy đủ, giọng trung tính; hai dòng "Bản công khai để tham khảo" và "Môi trường chạy test"; mẫu không đạt / đạt (bài học 15, 16).
- `pipeline-principles-core.md` mục 3 ý "Ủy quyền cổng": người được ủy quyền, hạn xác nhận, dòng `Xác nhận của chủ đồ án`; cổng chưa xác nhận chưa tính là đóng cho điều kiện xong của feature; mục 12.3 ghi mốc của cổng ủy quyền (bài học 18).
- CK-FINAL-05 (tài liệu của feature theo mục 15), CK-FINAL-06 (cổng ủy quyền đã xác nhận) ở agent qa-reviewer; pipeline web mục 11 thêm một dòng điều kiện xong.
- Mục "Giá trị quan sát trên hệ thống" của `test-data.md` (khuôn ở agent test-impl): chi tiết cài đặt chưa quan sát ghi trạng thái `Chưa quan sát` / `Đã quan sát` kèm căn cứ.
- Khung `intake.md`: hai dòng bản công khai và môi trường chạy test (mục 3), dòng giới hạn request của lần chạy chính thức tách khỏi ngân sách khám phá (mục 6, BL-36), dòng ủy quyền và xác nhận ở mốc HITL #0, mục "Lịch sử thay đổi"; khung `q-and-a.md` cùng dạng mốc ủy quyền và mục "Lịch sử thay đổi".
- Khung kế hoạch test (mục 2.1 hai dòng, mục 7 tiêu chí cổng ủy quyền, mục 10 dòng ủy quyền, "Lịch sử thay đổi"), khung báo cáo hoàn tất (mục 2 hai dòng, tiêu chí cổng ủy quyền, "Change history"), khung requirement web (hai dòng ở mở đầu, "Lịch sử thay đổi"), khung `CLAUDE.md` của đồ án (hai dòng thay dòng "Hệ thống test").
- Máy kiểm: K24 báo Lỗi khi khung tài liệu, file agent, lệnh điều phối hay file `pipeline-`, `rules-`, `checklist-`, `tooling-`, `setup-env-` của topic có chữ hẹn theo bước; K20 cảnh báo cùng mẫu ở file copy vào `docs/qa-kit/`; K17 báo số cứng ở `kit_version`; K21 báo `<vX.Y.Z>` còn ở lệnh điều phối của bản copy. Code mẫu: `check-docs.mjs` kiểm 11 cảnh báo chữ hẹn theo bước ngoài mục "Lịch sử thay đổi".
- BL-39 (khung README gốc của đồ án), BL-40 (máy kiểm dòng xác nhận của cổng ủy quyền), BL-41 (máy đếm mã nội bộ dày đặc).

**Sửa**

- Khuôn trạng thái ở `pipeline-principles-core.md` mục 7 và lệnh điều phối của topic web: `kit_version` là `<vX.Y.Z>`; `kickoff-copy.mjs` điền phiên bản kit lúc copy; CK-KICKOFF-07 kiểm (bài học 2).
- PW-42, agent script-gen-playwright, thẻ bước 2 của pipeline web: chi tiết cài đặt chưa quan sát ghi ở mục "Giá trị quan sát trên hệ thống" thay cho chữ hẹn theo bước; mã và hiệu lực không đổi.
- Pipeline web mục 5.1: phiếu HITL #0 có bản công khai, môi trường chạy test và giới hạn request của lần chạy chính thức; phiếu HITL #1 không xưng hô.
- Lượt văn phong có chọn lọc ở tài liệu người đọc của kit: dòng **Nguồn** của khung kế hoạch test và báo cáo hoàn tất ghi K thay cho mã nguồn đã gỡ; số kiểm tra của `check-docs.mjs` sửa thành 12 (`rules-core.md` C-29, tooling mục 4 thêm kiểm 12); sơ đồ ở `README.md` ghi 9 agent; `core/README.md` dòng `doc-standard-core.md` thêm giọng văn.
- `doc-standard-core.md` mục 1 ý 8, mục 3, 4, 5 trỏ mục 15; C-29 thêm ý giọng văn (Khuyến nghị, hiệu lực của C-29 không đổi); `tools/README.md` (K17, K20, K21, K24), `core/sources-core.md` mục 2.8 (dòng 2, 15, 16, 18; dòng 8 thêm BL-36), BL-36 đã nhận.

### Vòng sửa sau soát bài học W (2026-12-18)

Vòng sửa duy nhất sau lượt soát 1 của hai đợt bài học W ([reviews/review-kit-v0.2-lessons-w.md](reviews/review-kit-v0.2-lessons-w.md), RW-01 → RW-11, bảng "Xử lý sau review" ở cuối biên bản). Chủ kit chốt quyết định 33, 34 cho RW-10, RW-11. Bài học về giữa một đợt topic ghi vào phiên bản đang làm, nên bài học đồ án W ghi ở v0.2.0; điều phải giữ là mọi đồ án sau đọc được bài học áp dụng (quyết định chủ kit 34), không phải số phiên bản.

- **Số liệu**: file trong kit 93 (+1 biên bản soát); quyết định chủ kit 34 (+2: 33, 34); quy tắc, bài học, mục checklist không đổi (quy tắc topic 42, bài học topic 21, mục checklist của qa-reviewer 100, mục mở và đóng đồ án 29, sơ đồ 19; `node tools/check-kit.mjs --stats`); BACKLOG 49 mục (+8: BL-42 → BL-49)
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --name=fix-trial` từ cây chưa commit: 59 file, script in `Phiên bản kit: v0.2.0-dev+01581a9.dirty`, cùng nhãn ở bản đồ và khuôn trạng thái; `npm ci`, typecheck, lint 0 lỗi; 16 test đơn vị pass; `check:docs --repo` 0 lỗi, 0 cảnh báo; `check-kit --project` 0 Lỗi, 0 Cảnh báo. Spec giả không dùng mạng (đích cho phép `127.0.0.1:4200`): `test:run --serial=@nope` (nhóm 2 rỗng) và `--serial=@grp` (nhóm 1 rỗng) thoát 0, 2 test, nhóm rỗng ghi `exit_code` 1 kèm `exit_counted: false`; `test:run --grep-invert @grp` ghi `scope` `subset:không @grp`; `test:evidence --grep-invert @nope` ghi `scope` `subset:không @nope`. Bản copy đã xoá
- **Nhãn từ tag**: bản clone tạm ngoài repo, commit toàn bộ và tag `kit-v9.9.9`: nhãn `v9.9.9`; sửa một file nguồn của bảng copy: `v0.2.0-dev+<sha7>.dirty`; sửa file không copy (`BACKLOG.md`): vẫn `v9.9.9`. Bản clone đã xoá
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; kiểm mới chứng minh bằng dữ liệu hỏng dựng tạm ngoài repo rồi xoá: K20 (biểu thức của `check-docs.mjs` khác một chữ; câu "Không đạt" của mục 15 bị sửa), K24 (chữ hẹn ở `rules-core.md`, ở `mcp-web-api-playwright.md`), K17 (mục "Đọc trước" thiếu bài học topic nền; bản copy thiếu `lessons-learned-web-api-playwright.md`), K21 (lệnh điều phối khác bản đồ: Lỗi; `CLAUDE.md` và mục #1 của ai-log khác nhãn: Cảnh báo)

**Thêm**

- Nhãn phiên bản kit ([pipeline-principles-core.md](core/pipeline-principles-core.md) mục 7): `vX.Y.Z` khi HEAD đúng tag `kit-vX.Y.Z` và file nguồn của bảng copy sạch; ngược lại `<phiên bản đang làm>-dev+<sha7>`, thêm `.dirty` khi file nguồn có thay đổi chưa commit (chọn thêm `.dirty` thay cho dừng, vì lần chạy thử của kit chạy trên cây chưa commit). `kickoff-copy.mjs` tính một lần, ghi vào bản đồ và khuôn trạng thái, in ra để chép vào `CLAUDE.md` và mục #1 của ai-log; K21 so các chỗ đó (RW-01).
- Bảng "Cổng ủy quyền" cuối khung `q-and-a.md` (cổng gồm HITL #0 bổ sung, #1, #2, #3; người được ủy quyền, phạm vi, ngày, hạn, ngày xác nhận của chủ đồ án); dòng mốc chỉ trỏ bảng; "Chủ đồ án" định nghĩa ở `glossary-core.md`, ô ở phiếu setup-env (RW-03).
- Hàm `scopeOf` dùng chung ở `run-summary.mjs` cho `run-tests.mjs` và `run-evidence.mjs`; nhóm `--serial` không có test bỏ qua kèm cảnh báo, mã thoát "No tests found" ghi ở `groups` với `exit_counted: false`, không tính vào mã thoát của lần chạy (RW-06).
- `pipeline-principles-core.md` mục 6: hai ý chung của bài học W (agent viết script chạy thử có giới hạn; không sửa testware khi không có giao việc sau lần chạy chính thức), trỏ PW-39, PW-20 (quyết định chủ kit 34).
- Quyết định chủ kit 33 (luật số: vị trí khối theo chủ đề, "không chèn" chỉ nói về số), 34 (mọi đồ án đọc mọi bài học áp dụng) ở `sources-core.md` mục 6.
- Máy kiểm: K17 kiểm bản copy giả lập có `rules-`, `lessons-learned-` của core, topic, topic nền và mục "Đọc trước" của khung `CLAUDE.md` nêu đủ; K20 kiểm `STEP_PLACEHOLDER` trùng từng chữ với `check-docs.mjs` của code mẫu và bắt câu "Không đạt" của mục 15; K21 kiểm nhãn phiên bản kit.
- BL-42 (bác W14 ý 2), BL-43 (hoãn ghi chú chuyển đổi khi nâng kit, W5), BL-44 (hoãn bắt mốc cổng trong chữ hẹn), BL-45 (hoãn áp mục 15 cho mọi file core, topic của kit). Bốn điểm Nhỏ của lượt 2: BL-46 (nhãn ngay sau phát hành và tag theo topic), BL-47 (`.dirty` tính cả `kickoff-copy.mjs`), BL-48 (độ rộng mẫu K24), BL-49 (`scope` của lần chạy bằng chứng API).

**Sửa**

- PW-20: sau lần chạy chính thức chỉ cấm sửa không có giao việc (chú thích, trình bày, đổi tên); sửa có giao việc của bước 5, 6 và vòng sửa testware vẫn làm, kèm lần chạy lại RTM yêu cầu; phạm vi băm khớp `run-summary.mjs` (`tests/data/bugs.ts`, `tests/repro/` ngoài băm); tooling mục 4 trỏ PW-20 (RW-02).
- `pipeline-principles-core.md` mục 3, 12.3; khung `intake.md`; CK-FINAL-06; khung kế hoạch test, báo cáo hoàn tất; pipeline web mục 11: trỏ bảng "Cổng ủy quyền"; bỏ dòng `Xác nhận của chủ đồ án` khỏi dòng mốc (RW-03).
- Biểu thức chữ hẹn theo bước (K20, K24, `check-docs.mjs` kiểm 11): thêm "đợi", "lại", "đến / tới", "chờ / đợi lúc viết code", "sẽ … ở bước n"; bỏ qua đoạn trong dấu `` ` ``; mốc cổng không thêm (BL-44). K24 kiểm thêm `pipeline-principles-core.md`, `rules-core.md`, `doc-standard-core.md`, `kickoff-checklist-core.md`, `guide-`, `mcp-` của topic (RW-04, RW-05).
- CK-KICKOFF-07: phần thêm (tên gói, nhãn phiên bản kit) ghi "(Khuyến nghị)"; K21 báo Cảnh báo cho tên gói giữ chỗ và `<vX.Y.Z>` còn ở lệnh điều phối; chỉ bản đồ khác lệnh điều phối là Lỗi, vì cả hai do script ghi từ một giá trị (RW-09). CK-KICKOFF-12, 13 và khung `CLAUDE.md`, ai-log ghi nhãn script in ra (RW-01).
- `doc-standard-core.md` mục 15: phạm vi là tài liệu của đồ án và khung `template-*` của kit; README, file core, topic khác của kit để BL-45; LPW-17 bỏ mã phiên nội bộ; khung kế hoạch test giải thích R2-13 (RW-08).
- Luật số một nơi ở `doc-standard-core.md` mục 9; `CLAUDE.md` của kit, `rules-core.md`, `rules-web-api-playwright.md` mục 1, `lessons-learned-core.md` mục 3.3 trỏ về (RW-10, quyết định chủ kit 33).
- Thứ tự đọc ở khung `CLAUDE.md` của đồ án và `AGENTS.md` mục 1 nêu `rules-` và `lessons-learned-` của topic nền; `rules-core.md` mục 1 xếp quy tắc topic nền giữa core và topic (RW-11, quyết định chủ kit 34).
- Lượt soát 2 (RW2-01): mốc dạng giá trị máy đọc của cổng ủy quyền (cột `status` của `test-cases.csv` ở HITL #2) giữ giá trị của cổng, chỉ mốc dạng câu ghi "ủy quyền cho <agent>, xem bảng Cổng ủy quyền" (`pipeline-principles-core.md` mục 3, khung `intake.md` ý 8).
- `CHANGELOG.md` "Cách đánh số"; BL-37, BL-40 sửa câu; `core/sources-core.md` mục 2.8 (dòng 2, 5, 9 và 14, 17, 18); `tools/README.md` (K17, K20, K21, K24, `kickoff-copy.mjs`); `reviews/README.md` thêm dòng biên bản soát.

### Cụm 8a: topic security-web-api (2026-12-19)

Topic thứ hai của v0.2: kiểm thử bảo mật động web và REST API trên hệ thống chạy cục bộ (OWASP Juice Shop), Playwright và ZAP trong Docker, topic nền `web-api-playwright` (quyết định chủ kit 24 → 27, 30). Viết theo hướng dẫn PM, QA v0.2 và bản gộp; mã tạm của hướng dẫn đổi thành mã chính thức (`rules-security-web-api.md` mục "Nguồn").

- **Số liệu** (`node tools/check-kit.mjs --stats`): quy tắc topic 15 (`SEC-01` → `SEC-15`), bài học topic 0, họ checklist 1 (`CK-SEC-01` → `13`), agent theo topic 8, sơ đồ của topic 4; agent 10 (+1), lệnh điều phối 2 (+1), sơ đồ Mermaid 23 (+4), mục checklist của qa-reviewer 113 (+13), file trong kit 112 (+19); BACKLOG 50 mục (+1)
- **Nguồn O mới** (đọc 2026-12-19): OWASP WSTG v4.2, tài liệu ZAP, OWASP Juice Shop, FIRST CVSS v4.0, Docker Desktop networking (`core/sources-core.md` mục 2.9)
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs` (72 file, nhãn `v0.2.0-dev+ed10143.dirty`, lớp công cụ của topic nền); `npm ci`, typecheck, lint 0 lỗi; 22 test đơn vị pass (6 của máy kiểm đích: host lạ, cổng khác, danh sách trống bị chặn); `check:docs --repo` 0 lỗi; `check-kit --project` 0 Lỗi. Juice Shop 20.5.0 tại `127.0.0.1:3000`: `check-target` chặn bản demo công khai (mã 1), `run-zap.mjs` từ chối đích ngoài danh sách, RoE hết hạn, dòng IGNORE thiếu lý do, `--active` khi RoE không cho; quét thụ động chính thức qua `host.docker.internal` (ảnh ZAP ghim digest) 133 giây, 8 cảnh báo (Medium 2, Low 3, Informational 3), mọi URL trong báo cáo ở đích đã kiểm; spec mẫu 3 test pass như "fail dự kiến" của ca hiệu chuẩn, bỏ một dòng `known-vulns.ts` thì test đỏ đúng assertion `API5:2023`. Smoke thuộc tính test id của topic nền fail (Juice Shop không dùng `data-testid`): thêm ô ở phiếu setup-env và dòng ở tooling mục 6. Container Juice Shop dựng lại sau lần chạy; bản copy đã xoá

**Thêm**

- `topics/security-web-api/`: README, pipeline (bước phụ `[4z]`, 3 sơ đồ, bảng cổng, nhãn `false-positive`, `needs-manual-verify`, `out-of-scope`, bảng chạy tiếp), rules `SEC-01` → `SEC-15` (SEC-01, SEC-02, SEC-03 Bắt buộc theo quyết định chủ kit 25), lessons-learned (khung, bài học đã có mã áp cho topic), checklist `CK-SEC`, setup-env (hai dòng hệ thống được test: bản công khai để tham khảo, môi trường chạy test), tooling, glossary, khung RoE.
- Code mẫu: `scripts/check-target.mjs` (máy kiểm đích cho công cụ ngoài Playwright), `scripts/run-zap.mjs` (ZAP trong Docker sau khi kiểm đích, RoE, file luật, digest; `run.json`), `security/zap/settings.json`, `security/zap/rules.tsv`, spec mẫu `API1:2023`, `API3:2023`, `API5:2023` cho Juice Shop với ca hiệu chuẩn (`known-vulns.ts`, `gateThenFail` của topic nền), test đơn vị của máy kiểm đích. Không chép đè file nào của topic nền; Juice Shop, ZAP chỉ ghi tên ảnh, digest, link.
- `agents/executor-zap.md` (bước `[4z]`), `commands/qa-orchestrator-security-web-api.md`.

**Sửa**

- Máy kiểm: K4 bỏ qua ở góc nhìn topic file của topic nền không được copy; K22 bỏ qua `package-lock.json` và test đơn vị của máy kiểm đích (phải nêu host lạ để chứng minh bị chặn); K21 lấy bảng lớp công cụ của topic nền khi topic không có bảng, như `kickoff-copy.mjs`. Ba kiểm chứng minh bằng dữ liệu hỏng dựng tạm ngoài repo rồi xoá: URL công khai trong code mẫu vẫn Lỗi K22, link tới pipeline của topic nền từ file topic nền được copy vẫn Lỗi K4, `tools:` thiếu một công cụ vẫn Lỗi K21.
- Topic nền: link tới `pipeline-web-api-playwright.md`, `setup-env-web-api-playwright.md` trong `guide-`, `mcp-`, `rules-`, `template-requirement-`, `tooling-web-api-playwright.md` (12 chỗ) thành tên trong dấu `…`, vì hai file đó không copy sang đồ án dùng topic nền; pipeline của topic bảo mật nêu file tương ứng.
- `core/lessons-learned-core.md` mục Nguồn: bỏ mã tạm `LSEC` cũ (nay là tiền tố thật của topic); `core/sources-core.md` dòng O, mục 2.9; bảng copy ở `AGENTS.md`, `kickoff-checklist-core.md` nêu `executor-zap`; README của kit, `agents/`, `commands/`, `topics/`; `tools/README.md` (K4, K21, K22).
- BACKLOG: BL-06, BL-30 nhận; BL-21 nhận một phần; BL-27, BL-35, BL-49 sửa lý do hay điều kiện; BL-50 mới (phần tùy chọn của topic chưa viết).

### Vòng sửa sau soát cụm 8a (2026-12-19)

Lượt soát duy nhất của topic `security-web-api` (project-manager và qa-reviewer, một lượt; R8A-01 → R8A-15: Nghiêm trọng 1, Lớn 3, Nhỏ 11) và vòng sửa duy nhất (quyết định chủ kit 23): `reviews/review-kit-v0.2-8a.md`, bảng "Xử lý sau review".

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 113 (+1 biên bản soát); BACKLOG 52 mục (+2); quy tắc, checklist, sơ đồ không đổi
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs` (72 file); `npm ci`, typecheck, lint 0 lỗi; 23 test đơn vị pass (7 của máy kiểm đích); `check:docs --repo` 0 lỗi; `check-kit --project` 0 Lỗi; lần chạy chính thức `test:run -- juice-shop-basket-authz-api --official` chạy spec mẫu ở project `api` (3 ca hiệu chuẩn là bug đã biết); `run-zap.mjs` từ chối server ngoài trong tài liệu OpenAPI (JSON, YAML, Swagger 2.0), `--minutes` sai, dòng `OUTOFSCOPE` thiếu lý do, và xoá container khi hết giờ. Container Juice Shop dựng lại sau lần chạy; bản copy đã xoá

**Sửa**

- Spec của feature ở `tests/specs/<feature>.spec.ts`, tên feature thêm `-api` khi chỉ qua API, theo các script chạy của topic nền; `tests/security/` giữ `known-vulns.ts` và spec mẫu (R8A-01).
- `[4z]` hai phần: quét thụ động trước `[4]`, quét chủ động và xác minh cảnh báo sau `[4]`, theo SEC-04: pipeline (sơ đồ 2.1, thẻ bước, bảng chạy tiếp), lệnh điều phối, `executor-zap.md`, `agents/README.md` (R8A-02).
- `run-zap.mjs`: container mang tên, xoá khi hết giờ (`-T` không giới hạn quét chủ động); chế độ `api` kiểm mọi địa chỉ server khai trong tài liệu OpenAPI; `--minutes` 1 → `maxMinutes`; lỗi `qa-targets.json` mã 2; dòng `OUTOFSCOPE` cần lý do và người duyệt ở dòng chú thích trên; `run.json` ghi `targetsFrom`, `timedOut`. `check-target.mjs` dừng mã 2 khi đích không phải `scheme://host:cổng`, thêm test đơn vị (R8A-03 → R8A-07).
- Tài liệu: SEC-02, SEC-04, tooling mục 4 (cách mạng của Docker Engine trên Linux, giới hạn thời gian, hợp đồng mới); glossary (quét thụ động, BOPLA, CWE); setup-env (OpenAPI của Juice Shop, phạm vi WSTG theo số mục, tên feature); README code mẫu và spec mẫu (dựng lại container sau test ghi dữ liệu); README topic (README của topic nền không copy) (R8A-08 → R8A-13).
- BACKLOG: BL-51 đường sinh danh sách luật ZAP, BL-52 thu hẹp phần bỏ qua của K22 (R8A-14, R8A-15).

### Bài học đồ án S: topic bảo mật và code mẫu (2026-12-20)

Đưa về kit bài học của đồ án bảo mật đầu tiên dựng từ kit (nguồn S mới, `core/sources-core.md` mục 1, 2.10; kit `v0.2.0-dev+494ad2f`, chạy `[0a]` → `[9]` một feature). Quyết định từng bài học: 18 nhận, 3 hoãn (BL-53, BL-54, BL-56), một ghi nhận điểm tốt không đổi (bài học 22); bài học 8 nhận phần máy kiểm, phần tách mạng hoãn ở BL-55. Theo quyết định chủ kit 34, bài học áp cho mọi topic vào core (luồng sửa expected trước lần chạy chính thức, ý 9 của khung `intake.md`, nhãn `Phiên bản soát` trước commit đầu), bài học web vào topic nền (`scope`, `evidence.api()`, bảng mã chuẩn của RTM, `.gitattributes`, kiểm âm của seed, LPW-22, LPW-23), phần riêng bảo mật vào topic `security-web-api`. Phần thêm có hiệu lực Khuyến nghị vì mới gặp ở một đồ án; chi tiết lỗ hổng của hệ thống được test không vào kit.

- **Số liệu** (`node tools/check-kit.mjs --stats`): bài học topic security-web-api 3 (+3, `LSEC-01` → `03`), bài học topic web-api-playwright 23 (+2, `LPW-22`, `23`); quy tắc core 50, quy tắc topic 42 và 15, mục checklist của qa-reviewer 113, mục mở và đóng đồ án 29, sơ đồ Mermaid 23, file trong kit 113 không đổi (code mẫu bỏ một spec, thêm `.gitattributes`); BACKLOG 56 mục (+4: BL-53 → BL-56; BL-49 nhận)
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --topic=security-web-api` (72 file, nhãn `v0.2.0-dev+494ad2f.dirty`, `.gitattributes` có ở bản copy, `tests/security/` chỉ còn `known-vulns.ts`); `npm ci`, typecheck, lint 0 lỗi; 23 test đơn vị pass; `check:docs --repo` 0 lỗi, 0 cảnh báo; `check-kit --project` 0 Lỗi, 0 Cảnh báo. Juice Shop cục bộ, chỉ request đọc và đăng nhập sai (không dựng lại container): spec API không có `@full` chạy `test:run --official` không cờ thì `scope` `full`; thêm test `@full` thì `default:không @full`; `test:evidence --official --include-full` trên spec có `@bad-login` ghi `default:không @bad-login`; README bằng chứng có dòng `POST … → HTTP 401` và đầu body; `maskSecrets` che token JWT, `token`, `password`, giữ email; RTM có bảng "Theo mã chuẩn" ở `rtm.md` và `rtm-report.html`; `run-zap.mjs` thiếu cờ hay có cả hai cờ thoát 2; quét thụ động thử với `-z -silent` thoát 0 (40 giây, Medium 2, Informational 1), `run.json` ghi `zapOptions`; kiểm âm của seed: chỉ đổi `BASE_URL` thì dừng ở cấu hình, đổi cả `QA_ALLOWED_TARGETS` thì seed fail `ERR_CONNECTION_REFUSED`. Bản copy đã xoá
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; `--mermaid` 0 Lỗi (sơ đồ 2.2 của pipeline bảo mật đổi); không thêm kiểm mới

**Thêm**

- Nguồn S ở `core/sources-core.md` mục 1, bảng quyết định từng bài học ở mục 2.10.
- LSEC-01 (code mẫu mang kết luận về hệ thống được test), LSEC-02 (quét thụ động âm tính giả), LSEC-03 (spider đi theo `robots.txt` vào khu vực lời giải); LPW-22 (đưa test nhiều endpoint vào danh sách bug đã biết mà chưa đổi nhãn phần đúng), LPW-23 (đổi ký tự cuối của chữ ký base64url); dòng **Lặp lại** của LC-16.
- `pipeline-principles-core.md` mục 3.1: luồng sửa expected lộ ở lần chạy thử trước lần chạy chính thức (câu hỏi mới, HITL #1 bổ sung, sửa câu yêu cầu, AC, TC, code cùng commit) (bài học 14).
- Code mẫu của topic nền: `evidence.api()` và `maskSecrets()` cho bằng chứng API (bài học 7); bảng "Theo mã chuẩn" của `build-rtm.mjs` (bài học 5); `.gitattributes` (bài học 17).
- Code mẫu của topic bảo mật: `closeKnown()` ở `known-vulns.ts`; mẫu dòng `OUTOFSCOPE` ở `rules.tsv` (bài học 9); `run-zap.mjs` cờ `--official`, ZAP chạy với `-silent`, `run.json` ghi `zapOptions` (bài học 6, 8).
- Tooling của topic bảo mật: khuôn `manual-<UTC>.json` của TC loại quét, trạng thái `spec-gap`, `out-of-scope`, `info` của `alerts.csv` (bài học 3, 4); khung TC phân quyền qua API ở mục 6 (bài học 1, 10).
- Khung `intake.md` ý 9: thông tin môi trường lúc tiếp nhận chỉ đọc từ nguồn không gửi request tới đích (bài học 16).
- BL-53 → BL-56.

**Sửa**

- Code mẫu của topic bảo mật trung tính: bỏ `tests/security/authz-sample-api.spec.ts`, `KNOWN_VULNS` bắt đầu rỗng; README code mẫu, README topic, tooling mục 2, 6, `sources-core.md` mục 2.9 (bài học 1).
- `scopeOf` (`run-summary.mjs`, dùng ở `run-tests.mjs`, `run-evidence.mjs`): nhóm bỏ mặc định chỉ tính khi spec có tag đó; tooling web mục 4 (bài học 2, BL-49).
- Mục lục bằng chứng API ghi đúng nội dung (bài học 7).
- SEC-05 (trạng thái cảnh báo, âm tính giả), SEC-06 (lớp không 5xx), SEC-11 (máy kiểm `-silent`); pipeline bảo mật: sơ đồ 2.2, bảng 6.1, thẻ bước 0a, 0, 2, 3, 4z, 6, 7, mục 7; agent executor-zap; lệnh điều phối của topic (bài học 3, 4, 6, 9, 10, 11, 12, 16).
- PW-18 (đổi nhãn phần đúng khi đưa test vào danh sách bug đã biết), PW-41 (chữ ký token giả), CK-SG-16, CK-DEF-08 ở checklist web mục 6 (bài học 11, 12).
- Pipeline web và bảo mật bước 0: lệnh kiểm âm của seed đủ biến (bài học 18); phiếu setup-env của topic bảo mật mục 1, 5 (bài học 15, 16).
- Agent qa-reviewer nguyên tắc 14, `doc-standard-core.md` mục 9: `Phiên bản soát` ghi `trước commit đầu` khi repo chưa có commit (bài học 20).
- BL-49 nhận.

### Vòng sửa sau soát bài học S và đóng đồ án S (2026-12-22)

Lượt soát duy nhất của đợt bài học S (project-manager và qa-reviewer; RS-01 → RS-10: Lớn 2, Nhỏ 8) và vòng sửa duy nhất (quyết định chủ kit 23): `reviews/review-kit-v0.2-lessons-s.md`, bảng "Xử lý sau review". Cùng đợt: bài học 23 (mục 9 của khung báo cáo hoàn tất), quyết định chủ kit 35, 36.

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 116 (+1 biên bản soát, +2 test đơn vị); quyết định chủ kit 36 (+2); BACKLOG 56 mục (BL-35 bác); quy tắc, bài học, checklist, sơ đồ không đổi
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --topic=security-web-api` (74 file); `npm ci`, typecheck, lint 0 lỗi; 37 test đơn vị pass (+14); đổi lại `scopeOf`, `maskSecrets` bản cũ thì 6 test mới fail; `check-kit --project` 0 Lỗi. ZAP không chạy lại. Bản copy đã xoá
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; không sơ đồ nào đổi

**Thêm**

- Khung báo cáo hoàn tất mục 9 "Cải tiến trong tương lai" và dòng "Đợt sau" ở mục 8 (bài học 23).
- Quyết định chủ kit 35 (đồ án đã xong không chạy lại chính thức), 36 (topic mới giảm trước điểm yếu dự kiến) ở `core/sources-core.md` mục 6.
- Test đơn vị `run-summary.unit.ts` (8 ca), `evidence.unit.ts` (6 ca) ở code mẫu của topic nền (RS-03, RS-04).
- `run-zap.mjs` ghi `passiveRules` vào `run.json` (RS-02).

**Sửa**

- `pipeline-principles-core.md` mục 3.1: expected sai lộ ở lần chạy thử đi theo dòng Bắt buộc "Expected của TC viết sai" (test-impl sửa, soát một TC, HITL #2 thu nhỏ); câu hỏi mới và `Chốt HITL #1 (bổ sung n)` chỉ khi câu yêu cầu hay AC đổi nghĩa; mốc mới có ở khung `q-and-a.md`, bảng chạy tiếp của hai pipeline và hai lệnh điều phối; pipeline bảo mật bước 3, LC-16 trỏ về (RS-01).
- Hệ quả của `-silent` (không luật quét thụ động bản beta, không cập nhật add-on) ghi ở tooling bảo mật mục 4, SEC-11, kế hoạch quét ở bước 2; BL-55 thêm đường ảnh dẫn xuất (RS-02).
- `scopeOf` so tag như `--grep-invert`; `maskSecrets` che thêm khoá, giá trị dạng form, cookie và header (RS-03, RS-04).
- Khung báo cáo hoàn tất: số mục, câu hướng dẫn chuyển ra "Cách dùng", nhãn nguồn (RS-05); bảng vai của pipeline bảo mật, nơi gửi câu hỏi `spec-gap`, nguồn S của executor-zap và README topic, thứ tự mục 2.9, 2.10 của `sources-core.md`, mốc thêm dòng `calibration` sau HITL #2 (RS-06 → RS-10).
- BL-35 bác theo quyết định chủ kit 35.

### Cách dùng ở README của topic, CI của code mẫu (2026-12-22)

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 117 (+1 `starter/.github/workflows/checks.yml`); quy tắc, bài học, checklist, sơ đồ không đổi
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --topic=security-web-api` (75 file) có `.github/workflows/checks.yml` và mục "Cách dùng" ở `readme-security-web-api.md`; `check-kit --project` 0 Lỗi. Workflow cùng nội dung đã chạy xanh ở hai đồ án đã xong. Bản copy đã xoá

**Thêm**

- README của mỗi topic có mục "Cách dùng": mở đồ án mới, thêm feature vào đồ án đã có (phần dùng lại, khi nào cần HITL #0 bổ sung), cấu trúc đồ án sau khi copy; khuôn README ở `topics/README.md` đòi mục này cho topic mới; README của kit trỏ tới.
- Code mẫu của topic nền: CI `.github/workflows/checks.yml` chỉ chạy kiểm tra không cần hệ thống được test (`typecheck`, `lint`, `test:unit`, `check:docs`, `rtm` khớp bản đã commit), quyền chỉ đọc, action ghim SHA, bảng tóm tắt lấy từ kết quả từng bước.

### Cụm 8b: topic performance-k6 (2026-12-23)

Topic kiểm thử hiệu năng phía máy chủ bằng k6 v2.4.0 trong Docker, hệ thống mẫu QuickPizza 0.15.32 + PostgreSQL 18.7 chạy cục bộ; topic tự đủ, không có topic nền (quyết định chủ kit 39). Kế hoạch theo dàn ý PM, nội dung QA của đợt 7, kiểm nguồn chính thức trước khi viết (nguồn O ở `core/sources-core.md` mục 2.11) và thử môi trường trên máy. Lượt soát PM + QA và vòng sửa ghi ở mục sau.

- **Số liệu** (`node tools/check-kit.mjs --stats`): 15 quy tắc topic, 2 bài học topic, 16 mục `CK-PF` lúc viết topic; agent 12 (+2), lệnh điều phối 3 (+1), sơ đồ Mermaid 28 (+5), file trong kit 157 (+40); quyết định chủ kit 37 → 39; BACKLOG 60 mục (+4: BL-57 → BL-60)
- **Chạy thử** (QuickPizza cục bộ, `127.0.0.1:3333`): smoke chính thức 1 VU 30 giây, k6 thoát 0, p95 100 ms; ca đối chứng làm chậm `POST /api/pizza` 500 ms, k6 thoát 99 đúng threshold của NFR được chọn (p95 611,7 ms); load 20 iteration/giây × 1 phút, 0 iteration rơi, p95 112,5 ms, CPU máy tạo tải ≤ 9 %; ca làm lỗi 20 % (nháp) làm threshold `checks` hỏng. Bảng SLO ghi "chưa đủ bằng chứng" khi baseline chưa đủ 3 lần. Không có token hay `setup_data` trong file kết quả
- **Copy thử**: `kickoff-copy.mjs --topic=performance-k6` (60 file, topic không có topic nền); `npm ci`, lint, 38 test đơn vị (`node --test`) pass; `check-kit --project` 0 Lỗi. Bản copy và container đã xoá
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; `--mermaid` 31/31 sơ đồ hợp lệ

**Thêm**

- `topics/performance-k6/`: README (mục "Cách dùng"), pipeline (4 sơ đồ; cổng pre-flight; ca đối chứng, baseline ≥ 3 lần; nhãn `threshold-breach`, `generator-saturated`, `env-issue`, `script-issue`, `data-issue`, `spec-gap`; bảng SLO thay RTM), quy tắc, bài học, checklist, phiếu môi trường, khung mô hình tải, thuật ngữ, tooling (bảng tra điểm nghẽn hai phía, cách làm chậm có chủ đích bằng biến của hệ thống mẫu).
- Code mẫu: một file hành trình chọn hình tải bằng biến; kịch bản canh 1 VU có threshold riêng, `abortOnFail`; threshold chỉ sinh từ dòng `nfr.csv` đã duyệt; `summary.js` tự viết, bỏ `setup_data`; `run-k6.mjs` gọi Docker không qua shell, dựng lại môi trường cho lần chính thức, ghi digest, mẫu `docker stats`, số dòng dữ liệu lúc đầu; `check-k6.mjs`, `build-slo.mjs`, `check-docs.mjs`, `check-target.mjs` (chép từ topic bảo mật, ghi nguồn); CI không tạo tải.
- Agent `script-gen-k6`, `executor-k6`; lệnh `commands/qa-orchestrator-performance-k6.md`.
- BL-57 (file hoãn), BL-58 (smoke trên bản công khai), BL-59 (thư viện chung của code mẫu), BL-60 (đầu ra InfluxDB, Prometheus).

**Sửa**

- Agent `test-impl`, `bug-reporter`: câu chỉ đúng cho web viết lại cho mọi topic.
- `tools/check-kit.mjs` K22: bỏ qua test đơn vị `tests/unit/*.test.mjs` như `*.unit.ts` (test máy kiểm đích phải nêu host ngoài danh sách).
- `core/rules-core.md`: link tới file tooling của topic web thành tên trong dấu `…` (gãy ở đồ án không có topic web).

### Vòng sửa sau soát cụm 8b; sơ đồ agent và vận hành ở README topic (2026-12-23)

Lượt soát duy nhất của topic `performance-k6` (project-manager và qa-reviewer; R8B-01 → R8B-14: Nghiêm trọng 1, Lớn 9, Nhỏ 4) và vòng sửa duy nhất (quyết định chủ kit 23): `reviews/review-kit-v0.2-8b.md`, bảng "Xử lý sau review". Cùng đợt: README của mọi topic có hai sơ đồ chuẩn.

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 160 (+1 biên bản soát, +2 file feature mẫu); sơ đồ Mermaid 34 (+6 sơ đồ README: web, bảo mật, hiệu năng mỗi topic 2); BACKLOG: BL-52 nhận
- **Chạy thử** (QuickPizza cục bộ): load nháp 150 giây, 20 iteration/giây: 3001/3000 iteration, 0 rơi, p95 107,6 ms; 897 mẫu `docker stats` phủ 98,6 % thời gian chạy (trước khi sửa: dừng sau khoảng 1 phút); kiểm âm làm chậm endpoint của kịch bản canh: k6 thoát 99, kết quả `canary-abort`; lần chạy chính thức thiếu nhãn duyệt dừng mã 2 trước khi bật Docker; hai ca đối chứng (làm chậm, làm lỗi 20 %) đều đỏ đúng NFR. Container, mạng, volume đã xoá
- **Copy thử**: `kickoff-copy.mjs --topic=performance-k6` (62 file); `npm ci`, 50 test đơn vị pass (+12, mỗi ca phá của lượt soát một test); `check-kit --project` 0 Lỗi
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; `--mermaid` hợp lệ toàn bộ

**Thêm**

- README của `web-api-playwright`, `security-web-api`, `performance-k6`: mục "Agent của topic" (agent theo bước, file đọc ghi, cổng của người, vòng soát) và "Cấu trúc vận hành" (máy, repo, Docker, đích được phép, nơi ghi kết quả, CI); khuôn README ở `topics/README.md` và `doc-standard-core.md` mục 11 đòi hai mục này; sơ đồ ở `agents/README.md` ghi là ví dụ của topic web.
- Code mẫu hiệu năng: kết luận của bảng SLO chỉ tính lần chạy hợp lệ (kết quả, mã thoát, iteration thật so kế hoạch, iteration rơi ≤ 1 %, dấu vân tay khớp baseline, metric có mẫu); kết quả `canary-abort`, `load-not-delivered`, `empty-metric`; lệnh loại lần chạy kèm nhãn và lý do; luật `check-k6` K6-6 (tag hành trình khớp `nfr.csv`); mạng Docker `internal` cho k6; `run-k6 --official` kiểm nhãn HITL #1, HITL #2, pre-flight và file chưa commit trước khi chạy; khung `pre-flight.md`; feature mẫu `step0-smoke` cho smoke bước 0.

**Sửa**

- `build-slo`, `run-record`, `config`, `check-k6`, `docker` (lấy mẫu không chặn), luật host với URL có biểu thức (R8B-01 → 05, 07).
- Agent `script-gen-k6`, `executor-k6`, PF-05, PF-07, PF-08, PF-10, lệnh điều phối, sơ đồ một lần chạy: khớp code mẫu; một ca đối chứng tính cho mọi NFR mà nó làm đỏ, mỗi NFR đã duyệt cần ít nhất một ca (R8B-06, 08, 09, 10).
- `tools/check-kit.mjs`: K22 chỉ bỏ qua test đơn vị của máy kiểm đích (BL-52 nhận); K21 chỉ bỏ thư mục bỏ qua của topic của đồ án; bảng copy ở `AGENTS.md`, `kickoff-checklist-core.md` trỏ nhãn **Agent tham gia** (R8B-11, 13).
- CI của code mẫu bắt `slo.md` mới chưa commit; giấy phép PostgreSQL, phiên bản Compose đã chạy, định nghĩa phân vị (R8B-12, 14).

### Bài học đồ án H: topic hiệu năng và code mẫu (2026-12-23)

Đưa về kit bài học của đồ án hiệu năng đầu tiên dựng từ kit (nguồn H mới, `core/sources-core.md` mục 1, 2.12; đồ án `qa-performance-k6-by-template`, kit `v0.2.0-dev+f6bfd6e`, chạy `[0a]` → `[9]` một feature, 14 lần chạy chính thức). Quyết định từng bài học: 15 nhận, 3 nhận một phần, phần còn lại hoãn ở BL-61 → BL-63. Theo quyết định chủ kit 34, bài học áp cho mọi topic vào core (LC-25 nguồn của thông tin tiếp nhận, LC-26 chuỗi giống khoá trong test; tên cổng riêng của topic; gộp lượt soát 2 có điều kiện), phần riêng hiệu năng vào topic `performance-k6`. Phần thêm có hiệu lực Khuyến nghị.

- **Số liệu** (`node tools/check-kit.mjs --stats`): bài học core 26 (+2), quy tắc topic hiệu năng 16 (+1, PF-16), bài học topic hiệu năng 5 (+3, LPF-03 → 05), mục checklist của qa-reviewer 131 (+2, CK-PF-17, 18); file trong kit 160 không đổi; BACKLOG 63 mục (+3)
- **Chạy thử**: viết test đỏ trước khi sửa code (4 lỗi); code mẫu 56 test đơn vị pass (+6), lint 0 lỗi; bản copy mới `kickoff-copy.mjs --topic=performance-k6` (62 file) `npm ci`, 56/56, `check-kit --project` 0 Lỗi. Phần code mới (tag `phase`, chụp tải máy, tóm tắt log ứng dụng) đã chạy thật ở lượt soát (`reviews/review-kit-v0.2-lessons-h.md`): smoke nháp thoát 0, `thresholds-ok`, 28 iteration, 180 mẫu `docker stats` phủ 94 %; soak nháp 45 s, 5 iteration/giây, 225/225 iteration, bỏ 0, ba phần mỗi phần 75 mẫu; `host_before`, `host_after`, `app_log` có đủ, không lộ token
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; K5 thêm 2 mẫu chuỗi giống khoá; CI của đồ án phát hiện test lấy mẫu phụ thuộc tốc độ máy (bài học 18), đã sửa

**Thêm**

- Nguồn H ở `core/sources-core.md` mục 1, bảng quyết định từng bài học ở mục 2.12.
- PF-16 (NFR mỗi dòng một hình tải, ca đối chứng theo hình, số lần chạy chốt ở HITL #2); LPF-03 → 05 (NFR chấm nhiều hình, `maxVUs` / `preAllocatedVUs` thiếu ở đỉnh, trần dữ liệu của hệ thống mẫu); CK-PF-17, 18; LC-25, LC-26.
- Code mẫu: tag `phase` cho soak và bảng theo phần ở `slo.md`; chụp tải máy trước / sau lần chạy; tóm tắt log ứng dụng vào bản ghi lần chạy; `check-k6` cảnh báo NFR đã duyệt chấm hơn một hình.
- BL-61 (nhãn "quan sát 1 lần"), BL-62 (điền phiếu setup-env từ intake), BL-63 (thời điểm bỏ iteration).

**Sửa**

- Khung mô hình tải: công thức `maxVUs`, `preAllocatedVUs` theo nhịp đỉnh, RAM của k6, trần dữ liệu và câu hỏi nạp trước; pipeline hiệu năng bước 1, 2, 3, mục 5.1, 6.1 (`canary-abort`, `load-not-delivered` ở stress / spike là quan sát, không phải `env-issue`).
- `pipeline-principles-core.md` mục 3 (tên cổng riêng của topic), 4.4 (gộp lượt soát 2 có điều kiện); khung `intake.md` ý 10, agent `intake`; CK-KICKOFF-02; mục "Cách điền" của phiếu setup-env hiệu năng và bảo mật.
- `check-docs` của topic hiệu năng bỏ qua `reviews/` ở luật 11; test lấy mẫu `docker stats` không còn ngưỡng độ phủ theo tốc độ máy.

### Vòng sửa sau soát bài học H (2026-12-23)

Lượt soát duy nhất của đợt bài học đồ án H (project-manager và qa-reviewer; RH-01 → RH-07: Nghiêm trọng 0, Lớn 2, Nhỏ 5) và vòng sửa duy nhất (quyết định chủ kit 23): `reviews/review-kit-v0.2-lessons-h.md`, bảng "Xử lý sau review".

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 161 (+1 biên bản soát); mã quy tắc, bài học, checklist không đổi
- **Chạy thử**: test đỏ trước khi sửa code (log ứng dụng lớn, quyết định HITL #3, bảng theo phần của soak); code mẫu 59 test đơn vị pass (+3), lint 19 file 0 lỗi; bản copy mới `kickoff-copy.mjs --topic=performance-k6`, `npm ci`, 59/59, `check-kit --project` 0 Lỗi; không chạy Docker ở vòng sửa
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo

**Sửa**

- Code mẫu hiệu năng: `app_log` đọc `docker logs` theo luồng (`streamLogSummary`, `createLogSummary`), không còn trần 64 MiB của bộ đệm; lỗi ghi `{ error }`, có trường `bytes`; test với tiến trình giả ghi khoảng 70 MB (RH-01).
- Kết cục `canary-abort`, `load-not-delivered` ở stress, spike có NFR đã duyệt: câu hỏi HITL #3 với ba đường (đổi NFR thành quan sát theo PF-16, chạy lại sau khi sửa cấu hình VU, ghi "không đạt"); `build-slo --decide=NFR-n --q=Qn --reason` ghi `slo-decisions.json`, `slo.md` in kết luận kèm `Qn`; pipeline mục 5.1, 6.1, 11, tooling mục 4, 5, agent `executor-k6`, lệnh điều phối (RH-02).
- CK-PF-18 và bước 2 khớp khung mô hình tải mục 4 (`preAllocatedVUs` theo W mong đợi ở load, soak) (RH-03); "mỗi hình có NFR đã duyệt" ở PF-16, CK-PF-17, bước 2, tooling, khung mô hình tải; hình chỉ quan sát không cần ca đối chứng (RH-04).
- `phaseRows` chỉ đọc lần soak tính vào kết luận, bỏ ca đối chứng (RH-05).
- `pipeline-principles-core.md` mục 4.4: lượt 2 gộp còn Nghiêm trọng hay Lớn thì sửa, file đã qua cổng bị đổi thì cổng mở lại dạng "bổ sung n"; agent `qa-reviewer` biết mục `## Kiểm lại lượt 2 của <bước trước>` (RH-06).
- Ngày tiêu đề của đợt bài học H, ý **Chạy thử** trích lần chạy thật của lượt soát (RH-07).

### Cụm 8c: topic database-sql (2026-12-23)

Topic kiểm thử cơ sở dữ liệu quan hệ bằng Python 3.12 + pytest + psycopg 3 trên PostgreSQL 18.7 (ảnh pgvector ghim digest) chạy cục bộ; dữ liệu mẫu Pagila (PostgreSQL License) và Chinook (MIT) tải theo URL ghim + SHA-256, không đóng gói. Topic tự đủ, không có topic nền. Kiểm nguồn chính thức (nguồn O ở `core/sources-core.md` mục 2.13) và thử môi trường trước khi viết; danh sách "cách một lần chạy báo đạt sai" viết thành test đỏ trước code. Lượt soát PM + QA và vòng sửa ghi ở mục sau.

- **Số liệu** (`node tools/check-kit.mjs --stats`): 21 quy tắc topic (`DB-01` → `DB-21`), 2 bài học (`LDB-01`, `LDB-02`), 21 mục `CK-DB`; agent 14 (+2), lệnh điều phối 4 (+1), sơ đồ Mermaid 41 (+7), file trong kit 220 (+59); BACKLOG 68 mục (+5: BL-64 → BL-68)
- **Chạy thử** (PostgreSQL cục bộ): nạp Pagila 122 209 dòng, Chinook 15 607 dòng, khớp số đã ghim; lần nháp 7/7 TC; lần chính thức bị từ chối (mã 2) khi nhãn cổng trống hay file cổng chưa commit, sau commit đạt 7/7, RTM 5/5 AC; 6 ca phá có chủ đích (fixture không mở giao dịch ngoài, test ghi qua kết nối riêng, commit qua bí danh kết nối, template thêm dòng, template sửa dòng giữ số dòng, CSDL bỏ lại) đều làm lần chạy không hợp lệ (mã 3). Container, mạng, volume đã xoá
- **Test đơn vị**: 100 pass không cần CSDL, 110 pass có CSDL; ca "xanh giả" FG-01 → FG-53 viết đỏ trước code; mỗi luật của `check_sql.py`, `check_docs.py` có ca đỏ
- **Copy thử**: `kickoff-copy.mjs --topic=database-sql` (85 file); `check-kit --project` 0 Lỗi
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; `--mermaid` hợp lệ toàn bộ

**Thêm**

- `topics/database-sql/`: README (cách dùng, agent của topic, cấu trúc vận hành), pipeline (4 sơ đồ; bảng "cách một lần chạy có thể báo đạt sai" kèm máy kiểm bắt từng cách), quy tắc, bài học (LDB-01 `transaction()` của psycopg commit khi không có giao dịch ngoài, LDB-02 psql thiếu `ON_ERROR_STOP`), checklist, phiếu môi trường, thuật ngữ, khuôn sổ truy vấn đối soát, tooling.
- Code mẫu: nạp bản chụp có kiểm SHA-256 và chuẩn bị sau nạp (thu quyền tạo bảng của `PUBLIC`, làm mới view vật chất hoá, template không nhận kết nối); migration lên / xuống có bảng phiên bản; fixture tự mở giao dịch ngoài, kiểm vai, `search_path`; CSDL dùng một lần sao từ template; `run_tests.py` kiểm cổng, file chưa commit, baseline số dòng và mã băm nội dung trước / sau; `check_sql.py`, `check_docs.py`, `check_target.py`, `build_rtm.py`; CI chạy PostgreSQL service ghim digest và test thật.
- Agent `script-gen-sql`, `executor-sql`; lệnh `commands/qa-orchestrator-database-sql.md`; BL-64 → BL-68.

**Sửa**

- `tools/check-kit.mjs`, `tools/kickoff-copy.mjs`: nhận code mẫu Python (đuôi `.py`, `.toml`, `.sql`, `.csv`; K20 với `STEP_PLACEHOLDER` của Python; K22 nhận test máy kiểm đích Python, file khoá, dòng tải có SHA-256 ghim; K25 đòi file khoá cạnh `pyproject.toml`; `--name` điền tên gói Python).
- Agent `bug-reporter`: câu chữ cho topic không có trình duyệt.

### Cụm 8c: soát và sửa (2026-12-23)

Lượt soát duy nhất của topic `database-sql` (project-manager và qa-reviewer; R8C-01 → R8C-14: Nghiêm trọng 1, Lớn 8, Nhỏ 5) và vòng sửa duy nhất (quyết định chủ kit 23): `reviews/review-kit-v0.2-8c.md`, bảng "Xử lý sau review".

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 225 (+1 biên bản soát, +4 file code mẫu); quyết định chủ kit 42 (+3: 40 → 42); mã quy tắc, bài học, checklist không đổi; BACKLOG 69 mục (+1: BL-69)
- **Chạy thử** (PostgreSQL cục bộ, Docker context `default`): nạp lại hai bản chụp có dấu vân tay danh mục; nháp `example` `passed` 7/7; mọi ca đỏ của biên bản soát đều bị bắt: lần chính thức `failed` (superuser `EnvError`, `neg("select 1")`), `run-error` (oracle bằng SQL đang test), mã thoát 2 (tự ghi đối chứng âm, `conftest.py` con, cổng `chưa duyệt`), `invalid-leak` (schema, function, view); RTM `Failed 1/2`, `Chưa đủ bằng chứng`, `Failed 0/1 → Passed 1/1`
- **Test đơn vị**: 147 pass, 1 bỏ qua không cần CSDL; 161 pass có CSDL (cụm 8c: 100, 110); mỗi ca đỏ của biên bản một test
- **Copy thử**: `kickoff-copy.mjs --topic=database-sql` (83 file), venv Python 3.12, `pip install --require-hashes`; `check-kit --project` 0 Lỗi
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo

**Thêm**

- Quyết định chủ kit 40 → 42 (feature đầu tiên Pagila thuê và thanh toán, topic tự đủ, CI chạy test thật), chủ kit duyệt 2026-12-23: `core/sources-core.md` mục 6; README, pipeline của topic trích số mới thay quyết định 39.
- Code mẫu: `scripts/explore.py` (khám phá chỉ đọc của bước 1), `lib/casebook.py` (truy vấn `INV-nn` và SHA-256), `lib/dockerutil.py` (`docker --context`, digest, cổng); luật `check_sql.py` SQL-7 (khung); fixture `migrate`; dấu vân tay danh mục trong baseline; BL-69.

**Sửa**

- `build_rtm.py`: mọi test của TC, mọi lần chính thức cùng `code_hash`, xấu nhất thắng; bất biến lấy từ cột `invariant` của CSV; đối chứng âm chỉ tính bản ghi của `neg` có SHA-256 khớp `casebook.md` (R8C-01, 02, 03, 06).
- `neg` chạy truy vấn của `casebook.md` (0 / ≥ 1 / 0 dòng); plugin bỏ thuộc tính test tự ghi, thấy fixture của khung bị thay thì `run-error`; `check_sql.py` SQL-1, SQL-2, SQL-3 chặt hơn; fixture `q` đòi gọi cả `q.oracle` (R8C-03, 04).
- `run_tests.py`: môi trường của pytest không có mật khẩu quản trị, migration qua cổng riêng; nhãn cổng dạng `YYYY-MM-DD, <người duyệt>`; `requirement/requirement.md` phải commit; CI đặt mật khẩu ngẫu nhiên, nháp mọi feature, so `rtm.md` sinh lại (R8C-05, 11, 14).
- DB-02, DB-03, DB-06, DB-11, DB-14, DB-17, DB-18, DB-20, glossary, sơ đồ 2.3, CK-DB-05, CK-DB-16, khung casebook, phiếu setup-env, agent `executor-sql`, `script-gen-sql`, lệnh điều phối: một mô hình ba lớp `snapshot` / `transaction` / `disposable`, người nạp bản chụp là orchestrator, lệnh theo code (R8C-07 → 13).

### Cụm 8c: bài học đồ án D (2026-12-23)

Đưa về kit bài học của đồ án cơ sở dữ liệu đầu tiên dựng từ kit (nguồn D mới, `core/sources-core.md` mục 1, 2.14; đồ án `qa-database-sql-by-template`, kit `v0.2.0-dev+37c4203`, chạy `[0a]` → `[9]` một feature trên Pagila, 25 TC, 7 bug). Quyết định từng bài học: 14 nhận, 3 nhận một phần (D2, D16, D17), phần còn lại hoãn ở BL-70 → BL-73. Bài học riêng topic vào `database-sql`; hai bài học về agent chung (kết luận của qa-reviewer, lý do severity / priority) chỉ thêm một câu, máy kiểm chung hoãn. Phần thêm có hiệu lực Khuyến nghị. Lượt soát và vòng sửa: mục "Vòng sửa sau soát bài học D".

- **Số liệu** (`node tools/check-kit.mjs --stats`): bài học topic database-sql 7 (+5, LDB-03 → 07); file trong kit 238 (+13); mã quy tắc, checklist không đổi; BACKLOG 73 mục (+4: BL-70 → BL-73)
- **Chạy thử**: viết test đỏ trước khi sửa code (3 file lỗi thu thập, 19 test hỏng); code mẫu 205 test đơn vị pass, 1 bỏ qua không cần CSDL (cụm 8c: 147); bản copy mới `kickoff-copy.mjs --topic=database-sql` (96 file), venv Python 3.12, `pip install --require-hashes`, 205 pass; bản copy đã gỡ bộ mẫu (`tests/test_*_example.py`, `qa-runs/example/`, migration 001): 205 pass, `check_sql`, `check_docs` 0 lỗi. Phần cần CSDL chạy ở vòng sửa (mục "Vòng sửa sau soát bài học D")
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; `--project=<bản copy mới>` 0 Lỗi

**Thêm**

- Nguồn D ở `core/sources-core.md` mục 1, bảng quyết định từng bài học ở mục 2.14; LDB-03 (CI luôn đỏ vì bug đang mở), LDB-04 (đối chứng âm trên bản chụp đã vi phạm), LDB-05 (câu phá dựa vào lỗ hổng), LDB-06 (`OR NOT EXISTS` chậm), LDB-07 (script thêm sau lần chính thức).
- Code mẫu: `scripts/compare_draft.py` (lần nháp tái hiện lần chính thức từng test; nháp cũ hơn lần chính thức bị từ chối) và bước CI dùng nó; `scripts/repro.py` (SQL tái hiện của bug N ≥ 2 lần, CSDL mới mỗi lần, vai test, SQLSTATE); `neg(…, repair=)` và `negative_control_repaired`; cột Bug của RTM từ `defects.md`, đầu RTM ghi lần chạy, commit, máy chủ; khuôn `viewpoint.csv` (10 cột) và feature mẫu có `viewpoint.csv`; `check_docs.py` luật 9 (kết luận của biên bản soát), luật 10 (nhãn cổng ghi trước review, cảnh báo).
- Test đơn vị FG-61 → FG-66; dữ liệu của test đơn vị ở `tests/unit/fixtures/example/`.
- BL-70 (tách `code_hash`), BL-71 (đối chứng qua migration gỡ ràng buộc), BL-72 (máy kiểm kết luận cho mọi topic), BL-73 (máy kiểm priority chép severity).

**Sửa**

- `lib/gates.py`: nhận nhãn ủy quyền theo khuôn của `template-intake-core.md`, kiểm dòng `HITL #n` có ngày ở bảng "Cổng ủy quyền"; khuôn core không đổi.
- `load_snapshot.py`: file tải sẵn hỏng được tải lại, in và ghi "tải lại"; pipeline bước 0 sửa câu ca kiểm âm (bản sao tạm với SHA-256 sai).
- Test migration mẫu chỉ gọi phiên bản 1; tooling mục 6: giữ bộ mẫu làm smoke, gỡ cả ba phần cùng lúc.
- DB-03 (bản chụp đã vi phạm, bất biến do ràng buộc bảo đảm); khung sổ truy vấn (hàng "Sửa tạm", mẹo `LEFT JOIN`); pipeline bước 6, 7, mục 5.2 (code xong trước lần chính thức), 6.1, 12 (CI so lần chính thức, thứ tự commit); tooling mục 2 → 6 (ghi file LF trên Windows); README của topic (thứ tự viết `intake.md` khi lời giao việc đã định đích), README code mẫu.
- Lệnh `qa-orchestrator-database-sql.md` luật 3, agent `executor-sql` (dạng ủy quyền, code xong trước lần chính thức), `qa-reviewer` (không có kết luận thứ tư), `bug-reporter` (lý do severity, priority trỏ dòng của bảng tiêu chí).

### Vòng sửa sau soát bài học D (2026-12-23)

Lượt soát duy nhất của đợt bài học đồ án D (project-manager và qa-reviewer; RD-01 → RD-12: Nghiêm trọng 0, Lớn 5, Nhỏ 7) và vòng sửa duy nhất (quyết định chủ kit 23): `reviews/review-kit-v0.2-8c-d.md`, bảng "Xử lý sau review".

- **Số liệu** (`node tools/check-kit.mjs --stats`): file trong kit 239 (+1 biên bản soát); mã quy tắc, bài học, checklist, BACKLOG không đổi
- **Chạy thử**: test đỏ trước khi sửa code (64 hỏng); code mẫu 281 test đơn vị pass, 1 bỏ qua khi chưa có CSDL; bản copy mới `kickoff-copy.mjs --topic=database-sql` (96 file), venv Python 3.12.10, `pip install --require-hashes`. CSDL thật (Docker context `default`, `127.0.0.1:55432`): nạp Pagila, Chinook khớp bản ghim; `QA_REQUIRE_DB=1` 301 pass (gồm FG-63, FG-66 → FG-68); nháp `example` `passed` 7/7, `compare_draft.py` khớp; ca đỏ của lượt soát trên CSDL đều đỏ; `repro.py` thật 2 lần, `22012`, không mật khẩu ở đầu ra; dọn `compose down -v --remove-orphans`
- **Máy kiểm**: `check-kit` 0 Lỗi, 0 Cảnh báo; `--project=<bản copy mới>` 0 Lỗi, 0 Cảnh báo

**Sửa**

- Đối chứng trên dữ liệu sửa tạm: test bắt `InvariantViolated` vẫn đỏ (plugin `lib/pytest_record.py`), RTM ghi `Failed` khi `repaired` khác 0, `check_sql.py` SQL-3 từ chối `neg` trong `try`, `pytest.raises`, `suppress`; FG-67 (RD-01).
- Câu sửa tạm: một lệnh DML, số dòng đổi không vượt số dòng vi phạm; bản ghi `before` bằng số vi phạm, thêm `repair_rows` (RD-07).
- `repro.py`: danh sách lệnh psql cho phép, `docker exec -u 65534`, `POSTGRES_PASSWORD` rỗng, môi trường lọc, mật khẩu che ở `repro-output.txt`; FG-68 (RD-02).
- `lib/gates.py`: bảng dưới `## Cổng ủy quyền` (ngoài chú thích, khối code), ngày không sau hôm nay, agent của dòng khớp nhãn, chữ phủ định ở cả nhãn; dạng gộp HITL #0 của khuôn core (RD-03, RD-08).
- `compare_draft.py`: chỗ hỏng là khung của file test, loại lỗi, số dòng vi phạm, số đếm của `neg` (bản ghi thêm `where`, `exc`, `crash`); nháp mới nhất hỏng hay của code khác thì mã 1 (RD-04, RD-05).
- `check_docs.py` luật 9 đúng ba chữ, cả `Kết luận lượt n` (RD-06); RTM gắn bug không trỏ TC vào dòng AC và cảnh báo (RD-09); CI chạy được khi `qa-runs/` chưa có feature (RD-10).
- Tooling mục 3, 4, 5 và bảng xanh giả, khung sổ truy vấn, pipeline bước 6 và mục 12, README code mẫu ghi các hành vi trên; số nhận của đợt bài học D (RD-11).

## v0.1.0 (2026-12-13)

Hợp nhất bản gom nguyên văn (commit mốc `ccf6531`) thành kit có mã, nguồn, hiệu lực từng quy tắc, README từng thư mục và máy kiểm; sửa theo soát QA, PM và thử copy ở mục "Sửa sau soát", rồi theo lượt 2 của cả ba ở mục "Sửa sau soát lượt 2". Tag `kit-v0.1.0` đặt sau khi người dùng duyệt.

- Biên bản soát: [reviews/review-kit-v0.1-qa.md](reviews/review-kit-v0.1-qa.md), [reviews/review-kit-v0.1-pm.md](reviews/review-kit-v0.1-pm.md), [reviews/trial-kickoff-v0.1.md](reviews/trial-kickoff-v0.1.md); lượt 2: [reviews/review-kit-v0.1-qa-r2.md](reviews/review-kit-v0.1-qa-r2.md), [reviews/review-kit-v0.1-pm-r2.md](reviews/review-kit-v0.1-pm-r2.md), [reviews/trial-kickoff-v0.1-r2.md](reviews/trial-kickoff-v0.1-r2.md); bảng xử lý từng phát hiện: [reviews/response-kit-v0.1.md](reviews/response-kit-v0.1.md).

### Số liệu

| Mục | Số | Dải mã, ghi chú |
|---|---|---|
| Quy tắc core | 46 | `C-01` → `C-46` |
| Quy tắc topic web-api-playwright | 38 | `PW-01` → `PW-38` (`PW-28` → `PW-38` là Khuyến nghị từ nguồn ngoài) |
| Bài học core | 19 | `LC-01` → `LC-19` |
| Bài học topic web-api-playwright | 15 | `LPW-01` → `LPW-15` |
| Mục checklist mở và đóng đồ án | 25 | `CK-KICKOFF-01` → `17`, `CK-CLOSE-01` → `08` |
| Mục checklist của qa-reviewer | 87 | 14 họ, bảng dưới (74 trước đợt sửa sau soát) |
| Họ mã checklist của qa-reviewer | 14 | PLAN, REQ, TD, HITL, TI, SG, EXEC, HEAL, DEF, API, RT, FINAL, CR, CI |
| Mục checklist họ `CK-PLAN` | 4 | kế hoạch test (mới sau soát) |
| Mục checklist họ `CK-REQ` | 3 | phân tích requirement |
| Mục checklist họ `CK-TD` | 10 | test-design |
| Mục checklist họ `CK-HITL` | 3 | phiếu HITL |
| Mục checklist họ `CK-TI` | 9 | test-impl |
| Mục checklist họ `CK-SG` | 14 | script-gen-playwright |
| Mục checklist họ `CK-EXEC` | 11 | executor-playwright |
| Mục checklist họ `CK-HEAL` | 4 | healer-playwright |
| Mục checklist họ `CK-DEF` | 8 | bug-reporter, RTM |
| Mục checklist họ `CK-API` | 9 | test API |
| Mục checklist họ `CK-RT` | 4 | test lại và hồi quy (mới sau soát) |
| Mục checklist họ `CK-FINAL` | 4 | review cuối |
| Mục checklist họ `CK-CR` | 3 | báo cáo hoàn tất |
| Mục checklist họ `CK-CI` | 1 | thay đổi workflow CI |
| Dòng sổ xung đột | 36 | `sources-core.md` mục 3 |
| Agent | 7 | 6 agent theo bước + qa-reviewer |
| Lệnh điều phối | 1 | `/qa-orchestrator` |
| Sơ đồ Mermaid | 18 | trong file md; không có bản HTML |

### Thêm

- **core** (10 file): `rules-core.md`, `pipeline-principles-core.md`, `lessons-learned-core.md`, `doc-standard-core.md`, `glossary-core.md`, mới `sources-core.md`, `kickoff-checklist-core.md`, `template-test-plan-core.md`, `template-test-completion-report-core.md`, `template-qa-kit-map-core.md` (khung bản đồ `docs/qa-kit/README.md` của đồ án).
- **topic `web-api-playwright`**: pipeline `[0]` → `[9]` (bảng vai, HITL, bảng chạy tiếp, luồng test lại, hoàn tất đợt test), mới `glossary-web-api-playwright.md`, `template-requirement-web-api-playwright.md`; tooling có khuôn CSV duy nhất và mục "Code mẫu: việc cần chỉnh".
- **agent**: khối `## Phạm vi sử dụng` (có nhãn **Tra mã**) và `## Vai trò` ở 7 agent; nhãn `env-issue`, `spec-gap` ở executor-playwright (Khuyến nghị); checklist qa-reviewer có mã `CK-<bước>-nn`; review sau mỗi vòng healer, `review-completion.md` cho bước `[9]`.
- **README từng thư mục** (quyết định chủ kit 22): `agents/`, `commands/`, `core/`, `topics/`, `topics/web-api-playwright/`, `starter/`, `tools/`, `reviews/`; khi copy đổi tên thành `docs/qa-kit/readme-*.md`.
- **Quản trị**: `tools/check-kit.mjs` (K1 → K21), `BACKLOG.md`, thư mục `reviews/`; `core/sources-core.md` mục 6 (quyết định chủ kit 1–23), mục 7 (mã soát và đề xuất).
- **Đề xuất bổ sung đã nhận** (theo soát QA, quyết định chủ kit 6; hiệu lực Khuyến nghị): ADD-02 → ADD-08, ADD-10 → ADD-23 (ADD-13 gộp vào ADD-21, ADD-17 một phần), ADD-24 (nhận sau soát, mục "Sửa sau soát"), ADD-25 → ADD-35, TPL-01 → TPL-03, AGT-01 (không thêm agent). Đích từng mã: `sources-core.md` mục 2.6.

### Sửa

- **Hệ mã**: `C-`, `PW-`, `LC-`, `LPW-`, `CK-<bước>-`; mã gốc (R1–R31, lời dặn, ai-log #n, L1–L21) ghi ở dòng **Nguồn** của từng khối; bảng đối chiếu ở `sources-core.md` mục 2.
- **Tên**: topic đổi tên theo quy ước `<đối tượng>-<công cụ>` (tên cũ ghi ở `sources-core.md` sổ xung đột dòng 36); agent gắn công cụ đổi thành `script-gen-playwright`, `executor-playwright`, `healer-playwright` (quyết định chủ kit 7, 18).
- **Mức phát hiện** viết bằng chữ: Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ; kết luận review: Đạt, Cần sửa, Phải làm lại (quyết định chủ kit 8).
- **Luật**: lượt review 2 chỉ khi còn Nghiêm trọng hoặc Lớn; luật trước lần chạy chính thức; bug bị bác ở HITL #3 vì expected sai đi qua test-impl và HITL #2 thu nhỏ (quyết định chủ kit 9, 10, 11).
- **Hiệu lực**: mỗi quy tắc ghi Bắt buộc (nguồn P, L, K) hoặc Khuyến nghị (nguồn O, ý của kit, đề xuất chưa chốt).
- **Thuật ngữ** tách hai tầng: core và topic.
- **Link** viết theo bản copy (`docs/qa-kit/` phẳng; agent ghi `docs/qa-kit/<file>`, không làm link); `doc-standard-core.md` thêm mục 14 (README thư mục), lục giác cho rẽ nhánh do agent / script quyết.
- **Code mẫu**: chú thích trỏ `executor-playwright` thay tên agent cũ.

### Sửa sau soát

Theo `reviews/response-kit-v0.1.md` (một dòng mỗi phát hiện); mã ở `core/sources-core.md` mục 7.3.

- **RTM** (SQ-A01, Nghiêm trọng; ADD-24 nhận ở v0.1.0, BL-03): `build-rtm.mjs` lấy lần chạy full mới nhất, gộp tập con mới hơn theo từng TC (lần mới nhất thắng, cột "Lần chạy"), không để tập con `-g` làm TC khác thành "Not run"; lỗi môi trường ghi Blocked; báo Lỗi, exit 1 khi chưa có lần chạy full hoặc `code_hash` của code test lệch (C-05); bug `Fixed` / `Retest` vẫn đang mở (SQ-A05); đọc nhãn `run-results/labels.json` (SQ-A06); so kết quả lần chạy evidence (SQ-A03); so số test với TC `automatable` (SQ-D06). Script mới `scripts/lib/run-summary.mjs`; `run-tests.mjs`, `run-evidence.mjs` ghi `commit`, `code_hash`, `env_error`, trace; `run-evidence.mjs` ghi `run-results/evidence-*.json`; `run-stability.mjs` dùng giờ UTC, giữ trace (SQ-C06, SQ-D03). Chạy thử trên bộ dữ liệu giả lập 4 tình huống.
- **Hồi quy** (SQ-D01, Nghiêm trọng): pipeline mục 9 chọn bộ hồi quy bằng phân tích ảnh hưởng của bản sửa trên sản phẩm (CTFL v4.0.1 mục 2.2.3); người duyệt duyệt bộ hồi quy; họ checklist mới CK-RT.
- **Quy trình** (QA Lớn): bug đã biết chưa có report qua HITL #3 và bước 6 (SQ-A02); lần chạy chính thức và soát sau khi đổi code test sau HITL #3 (SQ-A04, CK-DEF-08); thẻ "Chốt flaky" có người làm và đường ra, chỉ gắn flaky khi có bằng chứng phía test (SQ-E01, SQ-D02, PW-21); tiêu chí kết luận Đạt / Cần sửa / Phải làm lại (SQ-E02); soát TC sửa expected trên đường quyết định 11 (SQ-E03, CK-TI-09); bảng chạy tiếp đọc mốc cổng có commit, thêm dòng trạng thái (SQ-E04); duyệt một phần ở HITL #3 (SQ-E05); TC làm tay trong định nghĩa xong (SQ-B01); khuôn `triage.md` đủ mục (SQ-B03); họ CK-PLAN, CK-EXEC-09 → 11 (SQ-B02); một bảng severity / priority ở C-16 (SQ-C01); công cụ agent khớp việc: test-design có Bash, executor-playwright có công cụ trình duyệt tối thiểu (SQ-C02); lint chặn `test.fixme()` và `.nth()` (SQ-D04, SQ-C04).
- **Quản trị, điều hướng** (PM Lớn): `sources-core.md` mục 6, 7 và K19; bản lưu quyết định, hướng dẫn, đề xuất ở `reviews/` (SP-01); lần thử copy và 10 câu kiểm hiểu lưu ở `reviews/trial-kickoff-v0.1.md` (SP-02); khung `CLAUDE.md` và `AGENTS.md` trỏ bản đồ, BL-22 đã nhận (SP-04); bản đồ có bảng "Tra nhanh" và thứ tự hiệu lực rules → pipeline → orchestrator → agent (`rules-core.md` mục 1; ST-13).
- **Máy kiểm**: `check-kit.mjs` thêm `--help`, `--project=<thư mục đồ án>` (K21), K19, K20; K11 đo thân bài, BL-14 đã nhận (SP-15); K13 chuẩn hoá thêm (SP-16); K14 nhận `classDiagram` (SP-13); K17 so hai bảng copy (SP-05); K9 so khung CSV (SQ-B05); cờ lạ báo lỗi. `check-docs.mjs` không dừng khi chưa có `qa-runs/` (ST-01) và kiểm dòng tiêu đề CSV (SQ-B05).
- **Nhỏ**: mở đầu `rules-core.md`, `kickoff-checklist-core.md` (SP-12); nơi lưu báo cáo và review hoàn tất của đợt ở cấp repo (SP-11); `example-test-plan-web-api-playwright.md` thay tên tài khoản bằng vai "QA lead" (SP-18); dòng văn xuôi dài tách thành danh sách (SP-14); trial ST-01 → ST-20; QA SQ-B04, SQ-C03 → SQ-C09, SQ-D05, SQ-E06; mã review cũ trong chú thích code mẫu (ST-10).
- **Hoãn mới**: BL-23 (chuẩn bị đa topic, SP-17), BL-24 (máy kiểm sơ đồ khớp bảng bước); SP-19 ghi vào BL-17.
- **Định nghĩa xong (hướng dẫn PM mục 6.4)** sau đợt này: mục 4 chưa đạt (10 câu kiểm hiểu trả lời trên bản `9345509`, chưa hỏi lại trên bản sửa); mục 5 chờ lượt 2; trạng thái sau lượt 2 ở mục "Sửa sau soát lượt 2".

### Sửa sau soát lượt 2

Theo `reviews/response-kit-v0.1.md` mục "Lượt 2" (một dòng mỗi phát hiện); mã ở `core/sources-core.md` mục 7.4. Số liệu ở bảng "Số liệu" không đổi (`--stats`: 72 file).

- **RTM và code mẫu** (QA lượt 2, Lớn): kết quả còn hiệu lực theo code test dùng chung (`code_hash`) và file spec của từng TC (`spec_hashes` mới), đổi spec chỉ cần chạy lại TC của spec đó, gộp theo từng TC, `tests/data/bugs.ts` không làm kết quả cũ hết hiệu lực (R2-01); nhãn của `labels.json` thắng dấu hiệu lỗi môi trường tự nhận (R2-02); nhãn flaky giữ tới `flaky_closed` của bước "Chốt flaky" (R2-03); kết quả làm tay `needs_human_confirm` ghi "Chờ xác nhận" tới khi có `confirmed_by` (R2-04); lần chạy gốc `env-issue` là Lỗi (R2-15); trạng thái bug so cả ô với 10 giá trị của vòng đời (R2-12); `run-evidence.mjs` giữ trace (R2-10). Chạy thử trên bộ dữ liệu giả lập 13 tình huống.
- **Luật giữa các file** (PM lượt 2, Lớn): một câu về file thua ở `rules-core.md` mục 1, chép vào `AGENTS.md`, bản đồ, orchestrator, `lessons-learned-core.md`, bỏ trích C-31 sai; ngoại lệ tooling chốt định dạng dữ liệu và file; nhãn "Ưu tiên nguồn" (SP-20, R2-07, ST-33, ST-34).
- **Quy trình, tài liệu**: sơ đồ 2.1, 2.2 (R2-05); câu cũ ở orchestrator, pipeline, PW-21 (R2-06, SP-24); cổng của luồng test lại trong bảng chạy tiếp, `hitl_pending = "Test lại"` (R2-08); người ghi `labels.json` (R2-09); file làm tay theo giờ UTC có giây (R2-11); CK-PLAN trỏ từ khung kế hoạch và CK-KICKOFF-17 (R2-13); ghi chú ở mục 7 của ví dụ kế hoạch (R2-14); biến thể ở trang khác cùng luật ở bug-reporter và pipeline mục 7 (ST-07, ST-27); nguyên tắc pipeline trích quyết định bằng số (ST-28 → ST-30); đường dẫn trong dòng nguồn ghi "nguồn P:", "nguồn L:" (ST-32).
- **Điều hướng**: "Tra nhanh" thêm 6 dòng (SP-25, ST-31); khung bản đồ nói rõ ô giữ chỗ, `<br/>`, file chưa có sau khi copy (ST-21 → ST-23); bảng copy nói rõ code mẫu copy cả thư mục con và file ẩn (ST-26); `starter/.gitignore` mới (ST-24; `.env.example` vẫn tự tạo ở bước 0).
- **Máy kiểm**: K11 so thân bài với thân bài P, trần đã duyệt cho executor-playwright (191) và qa-orchestrator (230) (SP-23); K13 bỏ `[ ]` hai phía (SP-16); K21 và kiểm 2 của `check-docs.mjs` báo link ra ngoài đồ án (SP-21); `--source-p`, `--project` thiếu giá trị báo lỗi (SP-22); `--project` chỉ in K21 (ST-25); K19 nhận họ mã `R2-nn`; `check-docs.mjs` kiểm 7 báo trạng thái bug ngoài vòng đời (R2-12).
- **Riêng tư**: URL repo P, L có tên tài khoản chủ kit chuyển từ `sources-core.md` mục 1 (đi theo copy) sang mục "Nguồn bài học" dưới; tên thư mục bổ sung của repo L giữ ở v0.1.0 (BL-25).
- **Định nghĩa xong (hướng dẫn PM mục 6.4)**: mục 4 đạt nhờ lần thử lượt 2 (`reviews/trial-kickoff-v0.1-r2.md`, trên `fa0adb6`): bản copy 49 file, `check-kit --project` và máy kiểm tài liệu của đồ án 0/0; 10 câu: 6 sạch, 3 lệch nhỏ và 1 thiếu ở bản đồ, đều sửa ở đợt này (ST-21 → ST-34). Ba câu PM hỏi thêm ở lượt 1 (test bug đã biết có phần đúng, ngân sách request của hệ thống dùng chung, quy tắc mới giữa đồ án) có dòng "Tra nhanh" riêng. Mục 5 chờ qa-reviewer, PM kiểm lại phần sửa lượt 2; mục 7 chờ người dùng.

### Sửa sau soát lượt 3

Lượt cuối của v0.1 theo quyết định chủ kit 23 (tối đa 2 lượt mỗi phiên bản; lượt 3 đã chạy trước khi có luật). QA lượt 3 (`reviews/review-kit-v0.1-qa-r3.md`): R2-03, R2-04 đã sửa; R2-01, R2-02 sửa chưa đủ, còn 2 Lớn mới. Orchestrator sửa tại chỗ và tự kiểm bằng bộ dữ liệu mẫu của QA lượt 3 (21 tình huống, đều đúng mong đợi), không mở lượt mới.

- **R3-01** (Lớn): `tests/repro/` ra khỏi phần băm code (`run-summary.mjs` `NOT_RESULT_CODE`), tooling mục 4, pipeline bước 6.
- **R3-02** (Lớn): test `test.fail()` fail đúng mong đợi ghi "Failed (bug đã biết)", không bị mẫu lỗi môi trường đổi thành Blocked (`build-rtm.mjs`).
- **R3-03, R3-04** (Nhỏ): hoãn ở BL-26.
- **Quản trị**: quyết định chủ kit 23 (trần số lượt soát) ở `CLAUDE.md`, `core/sources-core.md` mục 6; K11 thêm trần đã duyệt cho healer-playwright (63) và qa-reviewer (289).

### Bỏ

- File `build-spec-<topic>.md` của bản gom (trùng nội dung 5 file; bảng "mục nguồn → file đích" chuyển sang `sources-core.md` mục 2).
- File HTML của sơ đồ pipeline (quyết định chủ kit 12); Mermaid trong md là nguồn chuẩn duy nhất.
- Bảng L1–L21 trong qa-reviewer (thành mã `LC-` / `LPW-`); tiêu đề khung chia theo nguồn (kiểu "Nguồn X1"); emoji trang trí.

### Nguồn bài học

- Đồ án mẫu Playwright + TypeScript (nguồn P, commit `867d71c`, https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio): 5 feature, 231 test case, 57 bug, nhật ký AI #1–#24, bảng L1–L21 của qa-reviewer.
- Bản yêu cầu dựng hệ thống QA của đồ án học trước đó (nguồn L, commit `bfdb6e8`, https://github.com/MyHanhYuuki/learn-ai-automation-test): R1–R31.
- URL đầy đủ của hai repo chỉ ghi ở đây (file chỉ ở kit); `core/sources-core.md` mục 1 đi theo bản copy nên chỉ ghi tên repo (soát PM v0.1 lượt 2, câu hỏi mở).

### Để sau

- Đề xuất hoãn, bác và việc còn lại của v0.1 (ADD-01, ADD-09, TPL-04, AGT-02, agent project-manager / approval-advisor, sinh HTML từ Mermaid, RTM loại test `@mock`, chuẩn bị đa topic…): [BACKLOG.md](BACKLOG.md).
