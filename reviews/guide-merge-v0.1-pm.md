# Hướng dẫn hợp nhất v0.1 của project-manager (bản lưu)

Bản lưu hướng dẫn hợp nhất kit v0.1 từ góc nhìn quản lý dự án: file, dàn ý, chuẩn agent, sơ đồ, cổng chất lượng.

- **Ngày**: 2026-12-11
- **Mã phát hiện**: `PM-n` (mục 0); mã được kit trích định nghĩa ở `core/sources-core.md` mục 7
- **Đổi khi lưu**: tên file, tên đồ án riêng thành mô tả, ký hiệu mức thành chữ
- **Chỉ ở kit**: không copy sang đồ án

## Bản gốc: Hướng dẫn hợp nhất qa-agent-kit v0.1 (góc nhìn quản lý dự án)

File này chỉ cách biến bản gom thô của qa-agent-kit thành bộ tài liệu hợp nhất: danh sách file, dàn ý từng file, chuẩn agent, sơ đồ, cổng chất lượng và quyết định cho 41 đề xuất bổ sung.

- **Phạm vi**: toàn bộ `qa-agent-kit/` (44 file), các nguồn P, L, A, O (định nghĩa ở mục 2.2), `additions-v0.1.md` (41 mục)
- **Kết luận**: Đi tiếp sau khi sửa (1 Nghiêm trọng, 10 Chính, 4 Nhỏ; mục 0)
- **Người dùng file**: agent viết kit làm theo đúng câu chữ; chỗ nào hướng dẫn không nói thì giữ nguyên bản nguồn P
- **Đối chiếu**: PMBOK bản 8 (miền Governance, Scope, Risk), cách viết tài liệu và sơ đồ của đồ án chatbot đang làm của chủ kit
- **Ngày**: 2026-12-11; nguồn P tại commit `867d71c`, nguồn L tại commit `bfdb6e8`

## 0. Phát hiện trên kit hiện tại

| ID | Mức | Miền | File:dòng | Vấn đề | Đề xuất sửa |
|---|---|---|---|---|---|
| PM-20261211-1 | Nghiêm trọng | Governance | `git log` của kit: "does not have any commits yet" | Kit chưa có commit nào. Hợp nhất xong sẽ không có bản gốc để diff, không chứng minh được "không mất chữ" | Commit bản gom thô làm mốc trước khi sửa (người dùng duyệt commit theo `CLAUDE.md:13` của kit); đặt tag `kit-v0.1.0-raw` |
| PM-20261211-2 | Chính | Scope | `AGENTS.md:12`, `CHANGELOG.md:10-11`, `README.md:17`, `core/lessons-learned-core.md:6`, `topics/.../lessons-learned-e2e-api-playwright.md:6` | CHANGELOG và AGENTS hứa mã `C-xx`, `LC-xx` (16 mục), `PW-xx`, `LPW-xx` (10 mục); README ghi `R1–R31`; file thật dùng `R` và `#`, có 13 và 11 mục | Áp dụng hệ mã ở mục 2.3; CHANGELOG ghi số do script đếm |
| PM-20261211-3 | Chính | Scope | `build-spec-e2e-api-playwright.md:45-259` | File này trùng 100% với 5 file khác (`rules-core.md:119-158`, `rules-e2e...md:81-106`, `pipeline-e2e...md:178-253`, `setup-env...md:9-48`, `tooling...md:19-100`) | Bỏ file, nội dung đã có chỗ ở (mục 1.1) |
| PM-20261211-4 | Chính | Scope | 77 link tương đối, ví dụ `core/rules-core.md:95-96`, `core/pipeline-principles-core.md:28,36`, `agents/qa-reviewer.md:206`, `example-test-plan...md:9` | Link trỏ tới `docs/learning/`, `qa-runs/`, `../CLAUDE.md` của đồ án cũ; sau khi copy phẳng vào `docs/qa-kit/` sẽ gãy | Quy tắc link ở mục 2.6, máy kiểm K4 ở mục 6.3 |
| PM-20261211-5 | Chính | Scope | P `docs/learning/02` đến `11`: 30 mục "Ngoài thực tế", "Lỗi hay gặp", "Checklist"; P `docs/test-summary-report.md`, `docs/tong-quan-du-an.md` mục 10–11, `docs/audit-test-fail-l18.md` | Nội dung nguồn ưu tiên 1 chưa vào kit, trái yêu cầu "thà dư hơn thiếu" | Đưa vào theo bảng nguồn ở mục 3 |
| PM-20261211-6 | Chính | Scope | P `docs/ai-log.md` (#1–#24), P `.claude/agents/qa-reviewer.md:216-241` (L1–L21), L `yeu-cau-build-he-thong-qa.md` cột "Lỗi đã gặp" | Ba chuỗi bài học chồng nhau, cùng một sự cố có 2–3 mã, chưa có bảng đối chiếu | Gộp theo mục 2.3 và dàn ý `lessons-learned-*` |
| PM-20261211-7 | Chính | Governance | `core/rules-core.md:143` (R14: trả lời dạng `### Qn.`) với `agents/test-design.md:103-112` (bảng có cột Trả lời) và `core/pipeline-principles-core.md:181` ("cột Trả lời") | Hai nguồn trái nhau trong cùng kit | Theo P (bảng có cột Trả lời); ghi vào sổ xung đột (mục 2.1) |
| PM-20261211-8 | Chính | Scope | `core/rules-core.md:154-155` | R24 còn ô trống `[Ngôn ngữ tài liệu]`, R25 trỏ "mục 0" của file L không có trong core | Viết lại theo mục 3.1, phần định danh git chuyển sang `CLAUDE.md` của đồ án |
| PM-20261211-9 | Chính | Resources | `README.md:41` với `agents/script-gen.md:1-5` | README nói agent gắn công cụ mang hậu tố (`script-gen-playwright`), file thật không có; cả 6 agent theo bước đều gắn Playwright qua dòng `tools:` | Giữ tên hiện tại ở v0.1; sửa README: chỉ tách bản có hậu tố khi topic thứ hai cần cùng vai với công cụ khác |
| PM-20261211-10 | Chính | Governance | `README.md:44` | "Chỉ đưa vào kit thứ đã dùng thật" trái với việc thêm thực hành từ nguồn A, O | Thêm nhãn hiệu lực Bắt buộc / Khuyến nghị (mục 2.4); sửa câu README |
| PM-20261211-11 | Chính | Risk | L `MyHanhThem/README.md:3` | Thư mục gốc của repo L (agent, `CLAUDE.md`, `QC-Agent-Teams.html`) được gọi là "bộ pipeline mẫu gốc": chưa rõ ai viết, có giấy phép gì | Đến khi người dùng xác nhận, chỉ dùng `MyHanhThem/` như nguồn L; phần gốc của repo L xử lý như nguồn A (lấy ý, tự viết lại, ghi nguồn) |
| PM-20261211-12 | Nhỏ | Scope | `AGENTS.md:30-36`, `diagram-agent-workflow-e2e-api-playwright.html` | File HTML không nằm trong bảng copy, là bản phái sinh của sơ đồ Mermaid, dễ lệch | Bỏ ở v0.1 (mục 5.4); cần người dùng quyết |
| PM-20261211-13 | Nhỏ | Scope | `starter/README.md:3` với `tooling-e2e-api-playwright.md:23` | README của starter trỏ "bảng ở tooling mục 4", mục 4 không có bảng việc cần chỉnh | Thêm mục "Code mẫu: việc cần chỉnh" vào tooling (mục 3.10) |
| PM-20261211-14 | Nhỏ | Stakeholders | `agents/*.md:6-13`, `commands/qa-orchestrator.md:3-10` | Đầu file agent là chú thích HTML + `## Phạm vi sử dụng`, không có `# Tiêu đề` + câu mô tả theo chuẩn mở đầu | Chuẩn file agent ở mục 4.1 |
| PM-20261211-15 | Nhỏ | Stakeholders | `commands/qa-orchestrator.md` (tiêu đề "(biểu tượng kính lúp)", "(biểu tượng tạm dừng)"), `core/rules-core.md:84-87` | Emoji trang trí trái quy ước mới nhất của người dùng (đồ án chatbot đang làm của chủ kit `CLAUDE.md`, mục Tài liệu: không emoji) | Bỏ emoji trang trí, giữ ký hiệu có chức năng (mục 2.7) |

## 1. Cấu trúc cấp kit

### 1.1 Quyết định cho từng file hiện có

| File hiện tại | Quyết định | File đích ở v0.1 | Ghi chú |
|---|---|---|---|
| `AGENTS.md` | Giữ, viết lại | `AGENTS.md` | Cửa vào cho AI ở repo kit (mục 1.4); không copy sang đồ án |
| `README.md` | Giữ, sửa | `README.md` | Sửa dòng 17, 41, 44 (PM-2, PM-9, PM-10) |
| `CHANGELOG.md` | Giữ, sửa | `CHANGELOG.md` | Số liệu do script đếm; mục "Để sau" trỏ `BACKLOG.md` |
| `CLAUDE.md` | Giữ, bổ sung | `CLAUDE.md` | Thêm: chạy `node tools/check-kit.mjs` trước mỗi commit; quy tắc nguồn và mã |
| `core/rules-core.md` | Hợp nhất | `core/rules-core.md` | Mục 3.1 |
| `core/pipeline-principles-core.md` | Hợp nhất | `core/pipeline-principles-core.md` | Mục 3.2 |
| `core/lessons-learned-core.md` | Hợp nhất | `core/lessons-learned-core.md` | Mục 3.3 |
| `core/doc-standard-core.md` | Giữ, mở rộng | `core/doc-standard-core.md` | Thêm chuẩn nguồn, mã, file agent, sơ đồ (mục 3.4) |
| `core/glossary-core.md` | Tách đôi | `core/glossary-core.md` + `topics/e2e-api-playwright/glossary-e2e-api-playwright.md` | Nhóm "Automation và Playwright", "API và máy chủ dùng chung" (`glossary-core.md:58,84`) sang topic |
| `topics/.../pipeline-e2e-api-playwright.md` | Hợp nhất | giữ tên | Mục 3.8 |
| `topics/.../rules-e2e-api-playwright.md` | Hợp nhất | giữ tên | Mục 3.9 |
| `topics/.../lessons-learned-e2e-api-playwright.md` | Hợp nhất | giữ tên | Mục 3.3 |
| `topics/.../setup-env-e2e-api-playwright.md` | Viết lại thành phiếu | giữ tên | Mục 3.11 |
| `topics/.../tooling-e2e-api-playwright.md` | Hợp nhất | giữ tên | Mục 3.10 |
| `topics/.../guide-automation-e2e-api-playwright.md` | Giữ, bổ sung | giữ tên | Mục 3.12 |
| `topics/.../mcp-e2e-api-playwright.md` | Giữ, tổng quát hoá | giữ tên | Mục 3.13 |
| `topics/.../example-test-plan-e2e-api-playwright.md` | Giữ làm ví dụ đã điền | giữ tên | Sửa link (mục 2.6); khung trống tách sang template |
| `topics/.../build-spec-e2e-api-playwright.md` | Bỏ | (không) | PM-3; bảng "mục nguồn → file đích" ghi ở `sources-core.md` |
| `topics/.../diagram-agent-workflow-e2e-api-playwright.html` | Bỏ (chờ người dùng quyết) | (không) | PM-12, mục 5.4 |
| `agents/*.md` (7 file) | Hợp nhất theo chuẩn agent | giữ tên | Mục 4 |
| `commands/qa-orchestrator.md` | Hợp nhất | giữ tên | Mục 4.4 |
| `topics/.../starter/` | Giữ | giữ | Việc gỡ chi tiết đồ án cũ (`CHANGELOG.md:16`) giữ ở "Để sau"; v0.1 chỉ ghi rõ việc cần chỉnh trong tooling |

### 1.2 File thêm mới

| File mới | Vì sao cần | Copy sang đồ án |
|---|---|---|
| `core/sources-core.md` | Bảng mã nguồn, sổ xung đột đã giải, nội dung nguồn không đưa vào, giấy phép. Đồ án không trỏ ngược về kit nên nguồn phải đi theo bản copy | Có |
| `core/kickoff-checklist-core.md` | Hiện bước mở đồ án nằm rải ở `AGENTS.md:40-46` (không được copy) và `setup-env` mục 2; cần một danh sách kiểm có trong đồ án, kèm phần đóng đồ án | Có |
| `core/template-test-plan-core.md` | Khung trống kế hoạch test theo ISO/IEC/IEEE 29119-3 rút gọn, lấy cấu trúc mục 1–12 của `example-test-plan` (P `docs/ke-hoach-kiem-thu.md`) | Có |
| `core/template-test-completion-report-core.md` | Đề xuất TPL-01; khung lấy từ P `docs/test-summary-report.md` (mục 1–8), đối chiếu ISTQB CTFL v4.0.1 mục 5.3.2 | Có |
| `topics/e2e-api-playwright/template-requirement-e2e-api-playwright.md` | RTM đọc AC dạng `- **AC-n**: …` (P `CLAUDE.md:52`); thiếu mẫu là bước 1 dễ sai định dạng | Có |
| `topics/e2e-api-playwright/glossary-e2e-api-playwright.md` | Tách từ glossary-core (hai tầng) | Có |
| `BACKLOG.md` (gốc kit) | Giữ bền nội dung 21 đề xuất hoãn và việc "Để sau"; `additions-v0.1.md` đang nằm ở thư mục nháp, có thể mất | Không |
| `tools/check-kit.mjs` | Máy kiểm của kit (mục 6.3) | Không |
| `reviews/` (gốc kit) | Báo cáo soát kit của qa-reviewer và project-manager | Không |

Không thêm mẫu cho `q-and-a.md`, `defects.md`, `triage.md`, `test-cases.csv`: khuôn của các file này đã nằm trong agent (ví dụ `agents/test-design.md:103-112`); tách ra thành mẫu riêng là hai nơi giữ một sự thật.

### 1.3 Thứ tự đọc cho AI

Hai thứ tự, ghi ở hai nơi khác nhau:

1. **Ở repo kit, khi mở đồ án** (ghi trong `AGENTS.md` mục 1): `AGENTS.md` → `core/kickoff-checklist-core.md` → `topics/<topic>/pipeline-<topic>.md` mục "Agent tham gia" → `topics/<topic>/setup-env-<topic>.md`.
2. **Ở đồ án, sau khi copy** (ghi trong `kickoff-checklist-core.md` và khung `CLAUDE.md` của đồ án):
   1. `CLAUDE.md` của đồ án
   2. `docs/qa-kit/rules-core.md`, rồi `rules-<topic>.md`
   3. `pipeline-principles-core.md`, rồi `pipeline-<topic>.md`
   4. `lessons-learned-core.md`, rồi `lessons-learned-<topic>.md`
   5. `doc-standard-core.md`
   6. Khi cần: `tooling-`, `guide-automation-`, `mcp-`, `glossary-*`, `template-*`, `sources-core.md`

### 1.4 Trách nhiệm của các file ở gốc kit

| File | Chứa | Không chứa |
|---|---|---|
| `AGENTS.md` | Thứ tự đọc ở repo kit; chọn topic; bảng copy (sơ đồ D1); cách thêm topic mới (danh sách file bắt buộc của một topic); vòng đưa bài học về kit (sơ đồ D2); điều cấm | Quy tắc test, chi tiết pipeline, lịch sử phiên bản |
| `README.md` | Kit là gì, cấu trúc thư mục, nguyên tắc thiết kế, phiên bản hiện tại, cách dùng 4 bước | Hướng dẫn cho AI chi tiết (đã ở `AGENTS.md`) |
| `CHANGELOG.md` | Mỗi phiên bản: thêm / sửa / bỏ theo mã (`C-xx`, `LPW-xx`…), số liệu do script đếm, nguồn bài học (đồ án nào), mã đề xuất đã nhận từ `BACKLOG.md` | Nội dung quy tắc |
| `CLAUDE.md` | Quy ước khi sửa chính kit: ngôn ngữ, tên file, mã không đổi số, máy kiểm, git hỏi trước | Nội dung dành cho đồ án |
| `BACKLOG.md` | Đề xuất hoãn, mỗi mục giữ mã gốc (`ADD-xx`, `TPL-xx`, `AGT-xx`), nội dung, nguồn, điều kiện để nhận | Việc đã làm |

### 1.5 Đánh số phiên bản

Giữ cách đánh số ở `CHANGELOG.md:6`, nói rõ hơn:

- **Số vá** (v0.1.1): sửa câu chữ, thêm bài học, thêm quy tắc Khuyến nghị, nâng Khuyến nghị thành Bắt buộc.
- **Số phụ** (v0.2): thêm topic, thêm hoặc bỏ agent, đổi "hợp đồng" của pipeline (tên file đầu ra, nhãn phân loại, cổng HITL, cột CSV mà script đọc).
- **v1.0**: khi kit đã được một AI mới dùng để mở đồ án trên hệ thống thứ hai mà không cần hỏi thêm ngoài phiếu setup-env (`CHANGELOG.md:18`).
- Mỗi phiên bản có tag có chú thích `kit-vX.Y.Z`, chỉ thêm, không xoá hay dời (cách của đồ án chatbot đang làm của chủ kit, `CLAUDE.md` mục Git, "Tag mốc").
- Mã quy tắc và bài học không bao giờ đổi số hay dùng lại (`CLAUDE.md:11` của kit).
- Đồ án ghi phiên bản kit đã copy ở nhãn đầu `CLAUDE.md` của đồ án và mục đầu tiên của `docs/ai-log.md` (`AGENTS.md:45`).

### 1.6 Bài học chảy về kit sau mỗi đồ án

1. **Trong đồ án**: mỗi sai sót hay quyết định quan trọng của AI ghi vào `docs/ai-log.md` theo khuôn "Tổng hợp" + "Chi tiết" của P `docs/ai-log.md` (khuôn này ghi trong `kickoff-checklist-core.md`), để khi đưa về kit chỉ cần copy.
2. **Đóng đồ án** (`kickoff-checklist-core.md` mục đóng): đánh dấu sẵn mỗi mục ai-log là "chung" hay "riêng topic" bằng câu hỏi: "bài học này còn đúng khi không dùng công cụ của topic không?".
3. **Ở repo kit** (`AGENTS.md` mục 5):
   1. Bài học: cấp mã `LC-` / `L<topic>-` mới, cột "Gốc" ghi `<tên đồ án> ai-log #n`, giữ nguyên văn.
   2. Quy tắc mới: xuất hiện ở 1 đồ án thì vào với hiệu lực Khuyến nghị; lặp lại ở đồ án thứ hai, hoặc từng gây lỗi mức Nghiêm trọng, thì Bắt buộc.
   3. Khuyến nghị nào đã được một đồ án dùng thật thì nâng thành Bắt buộc, ghi bằng chứng ở CHANGELOG.
   4. Sửa agent: qua một lượt soát trước khi dùng (đồ án chatbot đang làm của chủ kit `CLAUDE.md`, mục Tài liệu, "Đồng bộ agent và quy trình").
   5. Chạy `tools/check-kit.mjs`, qa-reviewer soát phần thay đổi, ghi CHANGELOG, người dùng duyệt commit, đặt tag.
4. Phân biệt ba loại tri thức (ý tưởng từ A `testing-with-ai/RULES.md` §9, viết lại): quy tắc làm việc (vào `rules-*`), sự cố đã xảy ra (vào `lessons-learned-*`), sự thật về một hệ thống cụ thể (ở lại đồ án, không vào kit).

## 2. Quy ước chung khi hợp nhất

### 2.1 Thứ tự ưu tiên và cách giải xung đột

Thứ tự: P (playwright-ai-qa-portfolio) → L (learn-ai-automation-test, chỉ `CLAUDE.md`, `MyHanhThem/`, `kb/`; phần gốc khác xem PM-11) → A (anhdang28) → O (nguồn chính thức).

Thuật toán cho mỗi ý:

1. Tìm mọi chỗ nói về ý đó ở P, L, A, O.
2. **Chỉ một nguồn nói**: đưa vào. Nguồn P, L giữ nguyên văn; nguồn A viết lại bằng lời mới; nguồn O diễn giải, trích ngắn có ghi mục.
3. **Nhiều nguồn nói giống nhau**: giữ câu của nguồn cao nhất; thêm chi tiết mà nguồn thấp hơn có còn nguồn cao không có (ví dụ cột "Lỗi đã gặp" của L); cột "Nguồn" liệt kê đủ.
4. **Nguồn trái nhau**: nguồn cao hơn thắng. Ghi một dòng vào sổ xung đột ở `sources-core.md` mục 3: chủ đề, mỗi nguồn nói gì (file:dòng), chọn gì, vì sao.
5. **Ngoại lệ duy nhất**: khi khác biệt chỉ là P nói riêng cho đồ án cũ ("dự án này: `qa-runs/<feature>/`") còn L nói chung ("đổi theo cấu trúc dự án"), lấy nội dung của P với cách nói chung của L. Ví dụ: L `MyHanhThem/qa-reviewer.md:14` so với P `.claude/agents/qa-reviewer.md:14`.
6. **Quy tắc topic trái quy tắc core**: topic thắng, ghi lý do ngay trong quy tắc topic (giữ `rules-core.md:8`).

Xung đột đã biết, ghi sẵn vào sổ:

| Chủ đề | P | L | Chọn |
|---|---|---|---|
| Cách ghi câu trả lời HITL #1 | Bảng có cột Trả lời (`.claude/agents/test-design.md`, mục "Format q-and-a.md") | `### Qn.` + `**Trả lời:**` (yeu-cau R14) | P; R14 giữ phần "gom một lần, có context, đề xuất, ảnh hưởng" |
| Bỏ HITL #2 | Không có chế độ bỏ | "approve-all mode" (L `CLAUDE.md:20`) | P: HITL #2 bắt buộc |
| File câu hỏi | Một file `q-and-a.md` | `internal-question.md` riêng (L `.claude/agents/test-design.md:17`) | P (R14 cũng chống hai file trùng) |
| Healer gặp timeout điều hướng | Không tăng chờ, chờ phần tử của trang đích (`.claude/agents/healer.md:20-28`, `CLAUDE.md:74`) | "Tăng timeout", ví dụ "tăng actionTimeout lên 10s" (L `healer.md:30,103`) | P; ví dụ code của L chỉ lấy phần không trái |
| Healer sửa expected | Không bao giờ (`healer.md:35`) | "Trừ khi rõ ràng test viết sai logic" (L `healer.md:124`) | P |
| Số bước, số agent | 6 agent theo bước + qa-reviewer, "bước x/6" | 5 agent, "bước x/5" | P |
| Thư mục kiến thức | `knowledge-base/` | `kb/` | P |
| Định danh git | Cố định một tác giả (`CLAUDE.md:123`) | "Tác giả đúng như mục 0" (R25) | Quy tắc chung không ghi tên; tên đặt trong `CLAUDE.md` của đồ án (khung ở kickoff-checklist) |

### 2.2 Ghi nguồn không làm rối

Mã nguồn định nghĩa một lần ở `sources-core.md` mục 1:

| Mã | Nguồn | Trạng thái |
|---|---|---|
| `P` | playwright-ai-qa-portfolio, commit `867d71c` | Đã chạy thật: 5 feature, 231 TC, 57 bug |
| `L` | learn-ai-automation-test `MyHanhThem/`, `CLAUDE.md`, `kb/`, commit `bfdb6e8` | Đồ án học trước P; P phát triển tiếp từ đây (P `docs/ai-agent-workflow.md:14`) |
| `A` | Repo công khai của tài khoản anhdang28 (không giấy phép, phần lớn sinh bằng AI) | Chỉ lấy ý, viết lại, chưa chạy ở đồ án nào |
| `O` | Tài liệu chính thức: playwright.dev, istqb.org (CTFL v4.0.1), OWASP, GitHub Docs | Đã đọc nguồn; cách áp vào kit chưa chạy thật |

Cách ghi theo loại nội dung:

- **Quy tắc và bài học** (khối có mã): một dòng `- **Nguồn**: P CLAUDE.md "Quy ước viết test"; L R18; lời dặn 6`. Đây cũng là chỗ ghi mã gốc.
- **Văn xuôi, agent, hướng dẫn**: không gắn nhãn từng câu. Cuối file có mục `## Nguồn` liệt kê theo mục: "Mục 2–5: P `.claude/agents/executor.md` nguyên văn trừ các chỗ ở mục 2.6; mục 6: L …". Cách này theo đồ án chatbot đang làm của chủ kit (`.claude/agents/project-manager.md:100-102`).
- **Câu từ nguồn A hoặc O chen vào văn bản nguyên văn của P**: gắn nhãn cuối câu `(Khuyến nghị; O: playwright.dev/docs/auth)`, để người đọc thấy ngay phần chưa chạy thật.
- Không dùng tiêu đề "Nguồn A1", "Nguồn B1" làm khung bài nữa (`rules-core.md:10,69,119`): bài chia theo chủ đề, không theo nguồn.

### 2.3 Mã định danh

Quyết định: **dùng mã mới theo phạm vi, giữ mã gốc trong dòng "Nguồn"**. Lý do:

- Mã gốc chồng nhau: R1–R31 (L), lời dặn 1–12 (P), ai-log #1–#24 (P), L1–L21 (P qa-reviewer). Một sự cố có thể mang 2–3 mã (ví dụ file CRLF làm RTM đọc thiếu là ai-log #19 và L20).
- R1–R31 đã bị cắt làm hai file (R18–R23 ở topic), số nhảy, đọc là thấy thiếu.
- Đồ án cũ không trỏ vào kit, nên đổi mã không làm gãy gì; đồ án mới cần mã ổn định từ v0.1.
- `CHANGELOG.md:10-11` và `AGENTS.md:12` đã hứa đúng hệ mã này.

| Loại | Mã | Ví dụ | Thứ tự số |
|---|---|---|---|
| Quy tắc core | `C-nn` | `C-07` | v0.1: theo thứ tự mục trong file; về sau: số trống tiếp theo, không chèn |
| Quy tắc topic | `PW-nn` (topic `e2e-api-playwright`) | `PW-03` | như trên |
| Bài học core | `LC-nn` | `LC-05` | theo ngày xảy ra (giữ mạch chuyện của ai-log) |
| Bài học topic | `LPW-nn` | `LPW-02` | như trên |
| Lời dặn | "lời dặn 1–12" | lời dặn 4 | Bộ đóng 12 mục, giữ số gốc |
| Topic sau | mã viết tắt 2–3 chữ ghi trong pipeline của topic | `SEC-nn`, `LSEC-nn` | |

Luật:

- Không đổi số, không dùng lại số; quy tắc bỏ thì để khối với dòng `- **Trạng thái**: đã bỏ ở vX.Y, lý do`.
- Không tạo bảng đối chiếu riêng; dòng "Nguồn" là chỗ đối chiếu, tìm `R14` hay `#19` bằng grep là ra.
- Bài học gộp: một sự cố một mã. Các cặp gợi ý (agent viết phải tự đối chiếu lại từng cặp): L1 và #8; L2, L3 và #9; L4, L5 và #10; L7 và #8; L15 và #14; L19 và #16; L20 và #18, #19; L21 và #22; L18 và P `docs/audit-test-fail-l18.md`. Dòng L không có mục ai-log tương ứng (dự kiến L10–L14, L16, L17) thành bài học riêng.
- Mã của sản phẩm trong đồ án (`AC-n`, `TVP-xxx`, `TC-xxx`, `Qn`, `O-xx`, `IMP-xx`, `TD-xx`, `BUG-xx`) giữ như P `CLAUDE.md:54-57`; ghi một lần ở `pipeline-e2e-api-playwright.md` mục "Bắt đầu feature mới".

### 2.4 Hiệu lực: Bắt buộc và Khuyến nghị

- **Bắt buộc**: nguồn P hoặc L (đã chạy ở đồ án thật).
- **Khuyến nghị**: chỉ có nguồn A hoặc O. Agent làm theo khi điều kiện áp dụng có mặt; bỏ qua thì ghi lý do trong file đầu ra của bước.
- Câu `README.md:44` sửa thành: "Quy tắc bắt buộc chỉ gồm thứ đã dùng thật ở đồ án; thực hành từ nguồn ngoài vào với nhãn Khuyến nghị cho tới khi một đồ án dùng thật".

### 2.5 Một sự thật một nơi

- Mỗi ý có một nơi chính; nơi khác chỉ trỏ bằng mã hoặc tên file + mục.
- Phân vai: `rules-*` nói "phải / không được"; `pipeline-*` nói "ai làm gì, khi nào, ra file gì"; agent nói "làm thế nào ở bước của mình"; `guide-*`, `tooling-*` nói "cách dùng công cụ".
- Ngoại lệ có chủ đích: agent được chép lại quy tắc cần ngay trong lúc làm (agent không đọc hết `docs/qa-kit/`); dòng chép ghi mã, ví dụ "Không sửa expected để che bug (PW-05)".

### 2.6 Đường dẫn, link và dấu vết đồ án cũ

- Trong file sẽ copy vào `docs/qa-kit/`: link chỉ trỏ tới file cùng thư mục, bằng tên trần (`[rules-core.md](rules-core.md)`).
- Đường dẫn trong đồ án (`qa-runs/<feature>/`, `tests/`, `.claude/agents/`) viết dạng mã trong dấu \`…\`, không làm link.
- Trong agent và orchestrator (nằm ở `.claude/`): tài liệu kit ghi dạng `docs/qa-kit/rules-core.md`, không làm link.
- Không link tới `docs/learning/`, `qa-runs/<tên feature thật>/`, `../CLAUDE.md` hay repo nguồn. Ngoại lệ: `sources-core.md` có URL repo công khai và tài liệu chính thức.
- Chi tiết riêng của đồ án cũ (SauceDemo, Restful Booker, `RB_*`, `@bad-login`, `BUG-61`, ngày người dùng chốt):
  - Là quy tắc thì viết dạng chung, chi tiết cũ giữ làm ví dụ: "Ví dụ (đồ án mẫu): …".
  - Là lý do ("người dùng chốt 2026-11-26 sau khi …") thì giữ, vì đó là bằng chứng quy tắc đã qua thực tế.
  - Không xoá con số thật (231 TC, 57 bug, 1015 request): đó là bằng chứng.

### 2.7 Trình bày

- Theo `doc-standard-core.md` (P `docs/chuan-mo-dau-tai-lieu.md`): mở đầu 1 câu + 3–6 nhãn, mỗi ý một dòng, danh sách cho 3 ý trở lên, ô bảng tối đa khoảng 300 ký tự.
- Quy tắc dài (R30, R31 hiện vượt 300 ký tự trong ô bảng, `rules-core.md:148-149`) viết thành khối có nhãn, không nhét vào bảng.
- Emoji: bỏ emoji trang trí (tiêu đề "(biểu tượng kính lúp)", "(biểu tượng tạm dừng)", "(biểu tượng cấm)", khung bài học "(biểu tượng đích)(biểu tượng nhà máy)"); giữ ký hiệu có chức năng trong hợp đồng đã chạy thật: mức phát hiện ký hiệu mức (tròn đỏ, cam, vàng, dấu hỏi) (orchestrator dùng để quyết lượt 2), ✅ ❌ ⚠️ trong checklist và bảng "Xử lý sau review", ký hiệu do script in ra. Báo tiến độ dùng nhãn chữ (Đã xong, Đang làm, Sắp làm, Cần người dùng quyết) như đồ án chatbot đang làm của chủ kit.
- Mục hỏi đáp tên "Câu hỏi liên quan".
- File LF; ghi bằng script thì đọc lại file sau khi ghi (bài học ai-log #15, #22).

## 3. Dàn ý từng file

Ký hiệu cột nguồn: tên file nguồn rút gọn; "nv" là nguyên văn.

### 3.1 `core/rules-core.md`

Mở đầu: tiêu đề "Quy tắc chung (rules-core)", câu mô tả, nhãn: Áp dụng cho; Mã (`C-nn`); Hiệu lực (Bắt buộc / Khuyến nghị); Khi trái nhau; Quy tắc riêng topic.

Khối mỗi quy tắc:

```
### C-07. Báo tiến độ chủ động, đủ 4 phần
- **Quy tắc**: …
- **Vì sao**: … (chuyện đã xảy ra, trỏ LC-xx nếu có)
- **Hiệu lực**: Bắt buộc
- **Nguồn**: P CLAUDE.md "Báo cáo tiến độ"; L R30
```

| Mục | Nội dung | Nguồn |
|---|---|---|
| 1. Cách đọc | Nghĩa của mã, hiệu lực, dòng Nguồn; trỏ `sources-core.md` | mới |
| 2. Mười hai lời dặn | nv, đánh số 1–12; ví dụ Playwright bên trong giữ nguyên, gắn chữ "ví dụ Playwright" | P `docs/learning/00-loi-dan-truoc-khi-bat-dau.md` mục "12 lời dặn" |
| 3. Kiểm chứng | R1 (phần chung), R3, R4, R5, R7, R8, R9, R10; thêm ADD-03, ADD-04 (Khuyến nghị) | L yeu-cau §3.1; lời dặn 4 |
| 4. Giao tiếp với người | R13, R14 (bỏ phần `### Qn.`, xem 2.1), R15, R16, R17 | L §3.2 |
| 5. Xử lý phát hiện review | R11, R12, R29 gộp với P mục "Xử lý phát hiện của qa-reviewer"; quy trình chi tiết trỏ `pipeline-principles-core.md` mục 5 | P `CLAUDE.md:80-87`; L §3.2 |
| 6. Báo tiến độ | R30 gộp P (câu P làm chính, thêm "giữ ngắn" của L) | P `CLAUDE.md:89-98`; L R30 |
| 7. Tài liệu | R31 rút gọn thành "phải theo `doc-standard-core.md`"; đổi agent thì cập nhật pipeline cùng commit; ghi ai-log | P `CLAUDE.md:100-109`; L R31 |
| 8. Git | R24, R25 gộp P mục Git; định danh lấy từ `CLAUDE.md` của đồ án | P `CLAUDE.md:111-124`; L §3.4 |
| 9. Bảo mật và riêng tư | R26, R27, R28; thêm ADD-05 (Khuyến nghị) | L §3.4; P `CLAUDE.md:124` |
| 10. Đã bỏ | trống ở v0.1 | |
| Nguồn | danh sách theo mục | |

R2 và R6 (Playwright) sang `rules-e2e`. Quy tắc từ lời dặn 5–8 có phần Playwright thì phần thao tác sang `PW-nn`, lời dặn giữ ở đây.

### 3.2 `core/pipeline-principles-core.md`

| Mục | Nội dung | Nguồn |
|---|---|---|
| 1. Vai trò | Orchestrator, agent theo bước, agent soát, người duyệt; sơ đồ D4; bảng "Gợi ý model theo loại việc" (mạnh: sinh code, debug, soát; vừa: phân tích văn bản, chạy lệnh; sửa máy móc theo danh sách: vừa), dùng bí danh `opus` / `sonnet`, không ghi số phiên bản | L `CLAUDE.md:64-72`; P `qa-orchestrator.md:85` |
| 2. Luật vận hành | 9 luật nv, lệnh cụ thể đổi thành "máy kiểm của topic (ví dụ `npm run check:docs`)"; gộp "giao tiếp qua file", "trạng thái suy từ file kết quả" | P `docs/ai-agent-workflow.md:95-107`; L `CLAUDE.md:17-21` |
| 3. Điểm duyệt HITL | Loại quyết định ở mỗi cổng, phiếu do orchestrator tóm tắt phải qua soát; bảng cụ thể ở pipeline topic | P `ai-agent-workflow.md:84-93` |
| 4. Vòng của một bước | Soát sau mỗi bước, lượt 2 chỉ khi còn Nghiêm trọng/Lớn, tự kiểm khi chỉ còn Nhỏ, soát đủ mà không tốn thừa; sơ đồ D5 | P `qa-orchestrator.md` mục "Review sau mỗi bước" |
| 5. Không tái hiện được phát hiện | Quy trình 3 ý, nv | P `qa-orchestrator.md` mục cùng tên; P `qa-reviewer.md` mục 6b |
| 6. Chạy thử, chạy song song | Chạy thử không ghi vào thư mục kết quả chính thức; thư mục nháp riêng; số bug tạm | P `qa-orchestrator.md` |
| 7. Trạng thái và chạy tiếp | `.qa-state.json` chỉ giữ cái không suy ra được; nguyên tắc Resume; danh sách Resume cụ thể ở pipeline topic | P `qa-orchestrator.md` mục State, Resume |
| Nguồn | | |

### 3.3 `core/lessons-learned-core.md` và `lessons-learned-e2e-api-playwright.md`

Hai file cùng khung:

| Mục | Nội dung | Nguồn |
|---|---|---|
| Mở đầu | Số mục (script đếm), mã, phân chia core / topic, câu hỏi phân loại ở mục 1.6 | |
| 1. Tổng hợp | Bảng: Mã, Ngày, Việc, Sai sót, Kiểm soát của người, Lần sau soi chỗ nào; 6 cột, ô ngắn | P `docs/ai-log.md` "Tổng hợp" + cột "Lần sau soi chỗ nào" của P `qa-reviewer.md:216-241` |
| 2. Chi tiết | `### LC-nn. <tên>` rồi các nhãn nv của ai-log (Chuyện xảy ra, Phát hiện, Xử lý, Bài học); thêm `- **Quy tắc liên quan**: C-xx` và `- **Nguồn**: P ai-log #n; P qa-reviewer Ln` | P `docs/ai-log.md` "Chi tiết"; P `docs/audit-test-fail-l18.md` cho L18 |
| Nguồn | | |

- Chỉ ghi sự cố đã xảy ra ở đồ án thật. ADD-12, ADD-13, ADD-14 không vào file bài học (mục 7).
- Câu hỏi phân loại core / topic giữ như bản thô: mục #2, #4, #5, #7, #9, #10, #11, #14, #17, #19, #20 ở topic (`lessons-learned-e2e...md:6`).
- `qa-reviewer.md` mục 8 không chép lại bảng L1–L21; chỉ dặn đọc cột "Lần sau soi chỗ nào" của hai file này (mục 4.3).

### 3.4 `core/doc-standard-core.md`

| Mục | Nội dung | Nguồn |
|---|---|---|
| 1–7 | Giữ nv mục 1–7; mẫu theo loại file đổi đường dẫn thành dạng chung; bỏ link tới `qa-runs/` (`doc-standard-core.md:7,119`) | P `docs/chuan-mo-dau-tai-lieu.md` |
| 8. Nguồn và hiệu lực | Nội dung mục 2.2, 2.4 của hướng dẫn này | mới |
| 9. Mã định danh | Nội dung mục 2.3 | mới |
| 10. File định nghĩa agent | Chuẩn ở mục 4.1 | đồ án chatbot đang làm của chủ kit `.claude/agents/*.md` (cách viết) |
| 11. Sơ đồ | Quy ước ở mục 5.2 | P `ai-agent-workflow.md:18,54-61`; đồ án chatbot đang làm của chủ kit `docs/kickoff.md:8` |
| 12. Ghi file bằng script | LF, đọc lại sau khi ghi, không chèn ký hiệu `\n` thật vào bảng | P ai-log #15, #22; đồ án chatbot đang làm của chủ kit `CLAUDE.md` mục "Xuống dòng" |
| Câu hỏi liên quan | nếu nguồn có | |

### 3.5 `core/glossary-core.md` và `glossary-e2e-api-playwright.md`

- Core giữ nhóm: Quy trình QA, Kỹ thuật thiết kế test case, Bug, AI agent, Git và CI. Topic nhận nhóm: Automation và Playwright, API và máy chủ dùng chung.
- Cột "Ví dụ trong dự án" đổi tên "Ví dụ (đồ án mẫu)", giữ nội dung.
- Thêm thuật ngữ mới của kit: Hiệu lực Bắt buộc / Khuyến nghị, topic, core, nguồn P/L/A/O; thuật ngữ của các ADD đã nhận (ví dụ `storageState`, kiểm thử xác nhận).
- Định nghĩa chuẩn ISTQB ghi mục syllabus (O), diễn giải.

### 3.6 `core/kickoff-checklist-core.md`

| Mục | Nội dung | Nguồn |
|---|---|---|
| Mở đầu | Dùng khi mở và khi đóng một đồ án | |
| 1. Trước khi copy | Chọn topic; phiếu setup-env điền xong; bí mật để trong `.env` | `AGENTS.md:19-24, 40-42`; L yeu-cau §0 |
| 2. Copy xong thì kiểm | Danh sách file phải có trong `.claude/` và `docs/qa-kit/` | `AGENTS.md:26-38` |
| 3. Bước 0 | Dựng dự án, smoke test fail được, CI xanh; trỏ pipeline topic | L yeu-cau Bước 0; lời dặn 4 |
| 4. Khung `CLAUDE.md` của đồ án | Nhãn: phiên bản kit, topic, hệ thống test; mục: thứ tự đọc (1.3), lệnh, đặt tên, số bug tiếp theo, git (định danh, không đồng tác giả), báo tiến độ | P `CLAUDE.md` (cấu trúc mục); `AGENTS.md:44` |
| 5. Mục đầu tiên của `docs/ai-log.md` | Khuôn "Tổng hợp" + "Chi tiết" | P `docs/ai-log.md:1-12` |
| 6. Kế hoạch test | Điền `template-test-plan-core.md` | P `docs/ke-hoach-kiem-thu.md` |
| 7. Đóng đồ án | Báo cáo hoàn tất (`template-test-completion-report-core.md`), bug chưa sửa thành backlog có chủ, môi trường về trạng thái đã thỏa thuận, đánh dấu ai-log chung / riêng (Khuyến nghị theo ADD-07) | O ISTQB CTFL v4.0.1 mục 1.4.1, 1.4.3; P `test-summary-report.md` |
| Sơ đồ D3 | | |

### 3.7 `core/sources-core.md`

| Mục | Nội dung |
|---|---|
| 1. Mã nguồn | Bảng ở mục 2.2, có commit SHA từng nguồn lúc hợp nhất |
| 2. Mục nguồn đã đi đâu | Bảng: mục nguồn (ví dụ "L yeu-cau §3.3") → file kit + mã. Đây là chỗ thay cho `build-spec` đã bỏ |
| 3. Sổ xung đột đã giải | Bảng ở mục 2.1, thêm dòng khi gặp |
| 4. Nội dung không đưa vào | Mục nguồn, lý do (ví dụ: P `docs/learning/` phần dạy cho người mới; L `QC-Agent-Teams.html`; A các ví dụ MiniShop) |
| 5. Giấy phép và cách dùng | A: không giấy phép, chỉ lấy ý, tự viết lại; O: ISTQB và ISO giữ bản quyền, chỉ dẫn mục và diễn giải; OWASP, Playwright dẫn nguồn |

### 3.8 `topics/e2e-api-playwright/pipeline-e2e-api-playwright.md`

| Mục | Nội dung | Nguồn |
|---|---|---|
| Mở đầu | Agent tham gia, cổng duyệt, đã kiểm chứng (5 feature, 231 TC, 57 bug), mã topic `PW` | bản thô dòng 1-8 |
| 1. Tóm tắt; vai trò và mục tiêu của AI | | P `ai-agent-workflow.md` §1; L yeu-cau §1 |
| 2. Sơ đồ luồng (D6) | Sơ đồ Mermaid nv kèm chú giải | P `ai-agent-workflow.md:16-64` |
| 3. Agent tham gia và bảng vai | Bảng này là danh sách copy agent mà `AGENTS.md` dùng; giữ đoạn "Healer chưa chạy lần nào" | P `ai-agent-workflow.md` §3 |
| 4. Các bước, đầu ra, điều kiện xong | Bước 0–7 của L làm khung, câu chữ của P orchestrator thắng khi khác | L yeu-cau §5; P `qa-orchestrator.md` |
| 5. HITL cụ thể | Bảng 3 HITL + commit / push | P `ai-agent-workflow.md` §4 |
| 6. Bắt đầu feature mới, đánh số | Đặt tên `-screen` / `-api`, mã sản phẩm, bug mới hay biến thể, nhiều màn hình | P `CLAUDE.md:47-69` |
| 7. Nơi lưu kết quả, Resume | | P `ai-agent-workflow.md` §6; P `qa-orchestrator.md` Resume |
| 8. CI sau pipeline | | P `ai-agent-workflow.md` §7 |
| 9. Tối ưu thời gian | | L yeu-cau §8 |
| 10. So với agent có sẵn của Playwright | | P `ai-agent-workflow.md` §8 |
| 11. Định nghĩa xong cho một feature | | L yeu-cau §9; P `tong-quan-du-an.md` §10 |
| Nguồn | | |

### 3.9 `topics/e2e-api-playwright/rules-e2e-api-playwright.md`

| Mục | Nội dung | Nguồn |
|---|---|---|
| 1. Code test | R18–R23 gộp với P "Quy ước viết test" (một ý một mã: locator, chờ, đổi trang, typecheck + lint, tên test, không hardcode mật khẩu, không che bug); R2, R6 | P `CLAUDE.md:71-78`; L §3.3; lời dặn 5–8 |
| 2. Bug đã biết | `test.fail()` + tag, BUG id ở câu đầu `notes`, `CORRECT` + `gateThenFail()` | P `CLAUDE.md:58-61`; P `audit-test-fail-l18.md` §3, §7 |
| 3. Lần chạy chính thức và chạy thử | Chỉ executor dùng `--official`; chạy thử ra thư mục nháp | P `CLAUDE.md:19-31`; P orchestrator |
| 4. API trên máy chủ dùng chung | Ngân sách request, nhóm tốn request, đếm theo ngày UTC; tag cụ thể là ví dụ | P `CLAUDE.md:33-45`; P `docs/learning/10-test-api.md` "Lỗi hay gặp" |
| 5. Khuyến nghị từ nguồn ngoài | ADD-15, 16, 17 (phần nguyên tắc), 19, 20, 22, 23 | O, A theo `additions-v0.1.md` |
| Nguồn | | |

Mỗi quy tắc dùng khối như 3.1, mã `PW-nn`.

### 3.10 `topics/e2e-api-playwright/tooling-e2e-api-playwright.md`

| Mục | Nội dung | Nguồn |
|---|---|---|
| 1. Công nghệ | | L yeu-cau §4 |
| 2. Cấu trúc thư mục | Cây của P thắng; thêm so sánh cách đặt tên với chuẩn thị trường | P `CLAUDE.md:6-10`; L `MyHanhThem/cau-truc-code-playwright.md` |
| 3. Lệnh | nv; cờ riêng đồ án cũ gắn "Ví dụ (đồ án mẫu)" | P `CLAUDE.md:12-31` |
| 4. Hợp đồng script | | L yeu-cau §6 |
| 5. Code mẫu: việc cần chỉnh | Bảng file → chỉnh gì → vì sao (sửa PM-13) | `starter/README.md`; `CHANGELOG.md:16` |
| 6. Agent và orchestrator | Chỉ giữ ý chưa có ở pipeline / orchestrator, còn lại bỏ | L yeu-cau §7 |
| Nguồn | | |

### 3.11 `topics/e2e-api-playwright/setup-env-e2e-api-playwright.md`

- Chỉ là phiếu: bảng Ô, Giá trị (trống), Bắt buộc, Ví dụ (đồ án mẫu), Dùng ở đâu.
- Ô lấy từ L yeu-cau §0, thêm biến môi trường và ngân sách request của P (`CLAUDE.md:40-41`), thêm "hệ thống dùng chung hay riêng" (quyết định luật ở `PW` mục 4).
- Mục "Vai trò và mục tiêu" sang pipeline mục 1; "Dùng lại khung" sang kickoff-checklist mục 3.

### 3.12 `topics/e2e-api-playwright/guide-automation-e2e-api-playwright.md`

- Giữ nv P `docs/huong-dan-automation.md` mục 1–11 cùng các sơ đồ Mermaid sẵn có (ví dụ mục 5).
- Mục 9 "Quy ước và lỗi hay gặp" nhận phần "Lỗi hay gặp" và "Checklist" của P `docs/learning/02` đến `11`, xếp theo bước pipeline; ý nào đã là quy tắc thì chỉ ghi mã.
- Mục "Ngoài thực tế" của P `docs/learning/` gom thành mục mới "Ngoài thực tế".
- Thêm cách làm cho các khuyến nghị đã nhận: đăng nhập bằng setup project (ADD-15), múi giờ và đồng hồ giả (ADD-16), quét tiếp cận (ADD-19), chạy song song ở local (ADD-22), an toàn CI (ADD-23).
- Kích thước: được dài; đây là tài liệu tra cứu, agent không phải đọc hết.

### 3.13 Các file còn lại của topic

- `mcp-e2e-api-playwright.md`: giữ nv P `docs/mcp.md`; bảng "agent nào dùng công cụ nào" phải khớp dòng `tools:` của 7 agent (máy kiểm K9).
- `example-test-plan-e2e-api-playwright.md`: giữ nv P `docs/ke-hoach-kiem-thu.md`; link đổi thành chữ; nhãn mở đầu thêm "Loại: ví dụ đã điền, khung trống ở `template-test-plan-core.md`".
- `template-requirement-e2e-api-playwright.md`: khung theo mẫu SD-101 của P (`CLAUDE.md:52`), AC dạng `- **AC-n**:`, mục URL, ngoài phạm vi.
- `lessons-learned-e2e-api-playwright.md`: xem 3.3.

## 4. File agent và orchestrator

### 4.1 Chuẩn file agent

```
---
name: <tên, trùng tên file>
description: <nv P>
tools: <nv P, quyền tối thiểu>
---

# Agent <tên>

<1 câu: agent làm gì trong pipeline.>

- **Dùng khi**: …
- **Không dùng khi**: …
- **Pipeline**: `pipeline-<topic>.md`, bước n
- **Kỹ thuật**: …
- **Quyền ghi**: … (file nào được tạo / sửa; không có Bash thì ghi rõ)

<Đoạn "Bạn là …" nv P>

## Đầu vào
… (thân bài nv P, chỉ đổi theo mục 2.6)

## Phụ lục: … (nếu có ý từ L, A, O)

## Nguồn
- Thân bài: P `.claude/agents/<tên>.md` (`867d71c`), nguyên văn trừ: …
- Phụ lục: L … / O …
```

- Nhãn đầu thay khối "Phạm vi sử dụng" và chú thích HTML hiện có (`agents/*.md:6-13`); nội dung nhãn lấy từ khối đó. Cách viết theo đồ án chatbot đang làm của chủ kit (`.claude/agents/approval-advisor.md:8-17`).
- Không thêm `model:` vào frontmatter ở v0.1 (P không có; tên model đổi theo thời gian). Gợi ý model nằm ở `pipeline-principles-core.md` mục 1.
- Đường dẫn tài liệu kit trong agent viết `docs/qa-kit/<file>`.
- Ngân sách độ dài: mỗi agent không dài hơn bản P quá 20% số dòng (P: healer 58, test-impl 78, test-design 120, bug-reporter 122, script-gen 132, executor 148, qa-reviewer 241, orchestrator 188). Phần vượt chuyển sang `rules-*` hay `guide-*` và trỏ mã. Lý do: agent được nạp vào ngữ cảnh mỗi lần gọi.

### 4.2 Hợp nhất bản L và ý từ A vào bản P

1. Bản P là thân bài. Không viết lại câu của P; chỉ sửa theo mục 2.6 (đường dẫn, ví dụ đồ án cũ) và 2.7 (emoji trang trí).
2. So từng mục với bản L (`learn-ai-automation-test/.claude/agents/`, `MyHanhThem/qa-reviewer.md`, `MyHanhThem/bug-reporter.md`). Chỉ lấy ý P chưa có và không trái P. Ý lấy được đã biết:
   - healer: ví dụ code "trước / sau" theo thứ tự ưu tiên locator → chờ → assertion → logic (L `healer.md:33-73`), bỏ ví dụ tăng timeout; câu "Không tự gọi executor, orchestrator điều phối chạy lại" (L `healer.md:118,125`).
   - qa-reviewer: cách nói chung của `MyHanhThem/qa-reviewer.md` ở chỗ P nói "dự án này" (quy tắc 2.1 bước 5).
   - test-impl: so mục kỹ thuật BVA / EP / bảng quyết định / chuyển trạng thái; P có bản ngắn (P `test-impl.md:25-27`), L có ví dụ (L `test-impl.md:23-53`). Ví dụ của L vào phụ lục nếu không trái.
3. Ý từ A, O chỉ vào agent khi mã ADD tương ứng có quyết định "Giữ" ở mục 7 và đích là agent đó; gắn nhãn Khuyến nghị cuối câu.
4. `qa-reviewer.md` mục 8: thay bảng L1–L21 bằng: đọc cột "Lần sau soi chỗ nào" của `docs/qa-kit/lessons-learned-core.md` và `lessons-learned-<topic>.md`; bài học riêng đồ án thêm vào `docs/ai-log.md`. Thêm hai file đó vào "Đầu vào". Ý này đúng tinh thần L (`MyHanhThem/README.md:11`: mục 8 để trống cho từng dự án).
5. Sau khi sửa: diff với bản P; mọi dòng bị xoá phải có lý do trong `## Nguồn` hoặc sổ xung đột.

### 4.3 Agent mới cho kho ở v0.1

Tiêu chí nhận một agent vào kho (đủ cả 4):

1. Đã dùng thật ở ít nhất một đồ án đã đóng, có hồ sơ (file review, ai-log).
2. Một pipeline topic có bước cần agent đó (có tên trong bảng "Agent tham gia").
3. Không agent có sẵn nào làm được chỉ bằng cách mở rộng "Dùng khi".
4. Qua một lượt soát trước khi dùng.

Áp tiêu chí:

| Ứng viên | Kết luận v0.1 | Lý do |
|---|---|---|
| `project-manager`, `approval-advisor` (đồ án chatbot đang làm của chủ kit) | Hoãn tới khi đồ án chatbot đang làm của chủ kit đóng | Đang dùng ở đồ án chưa xong; gắn với cổng G0–G3 và uỷ quyền Q-24 của đồ án đó (đồ án chatbot đang làm của chủ kit `CLAUDE.md`); pipeline `e2e-api-playwright` không có bước cần chúng. Kit vẫn dùng project-manager để soát chính kit (ngoài kho) |
| `product-owner`, `bot-dev`, `red-teamer` (đồ án chatbot đang làm của chủ kit) | Để cho topic kiểm thử chatbot sau này | Thuộc kiểu test khác |
| `qa-chief`, `qa-verifier`, `qa-reporter`, `qa-reviewer-debugger` (A `testing-with-ai/agents/`) | Không nhận | Chưa chạy ở đồ án nào; vai đã có: orchestrator, qa-reviewer + tái hiện độc lập của bug-reporter (P luật vận hành 4) |
| `completion-reporter` (AGT-01), `pr-qa-reviewer` (AGT-02) | Hoãn / Bỏ | Mục 7 |

Kho v0.1 giữ đúng 7 agent + `qa-orchestrator`.

### 4.4 `commands/qa-orchestrator.md`

- Thân bài nv P; đầu file theo chuẩn mở đầu (tiêu đề, 1 câu, nhãn Dùng khi, Pipeline, Gọi các agent).
- Phần trùng với `pipeline-principles-core.md` (luật soát, chạy song song): giữ trong orchestrator vì đây là nơi thực thi; file principles là bản giải thích, trỏ về orchestrator khi lệch (đúng như P `ai-agent-workflow.md:6`: "khi lệch nhau thì luật gốc đúng").
- Từ L `qa-orchestrator.md` chỉ lấy ý P chưa có; "approve-all" không lấy.

## 5. Sơ đồ

### 5.1 Danh sách sơ đồ

| Mã | Sơ đồ | Loại Mermaid | Đặt ở | Nguồn ý |
|---|---|---|---|---|
| D1 | Kit → đồ án: copy gì vào đâu | flowchart LR, 2 subgraph | `AGENTS.md` mục 3 | `AGENTS.md:30-36` |
| D2 | Vòng bài học: ai-log đồ án → phân loại → kit → phiên bản → đồ án sau | flowchart LR, cạnh nét đứt cho đường quay lại | `AGENTS.md` mục 5 | mục 1.6 |
| D3 | Mở đồ án: chọn topic → phiếu → copy → bước 0 → CLAUDE.md, ai-log → kế hoạch test → feature đầu tiên; hình thoi "có topic?" | flowchart TD | `kickoff-checklist-core.md` | `AGENTS.md:19-46` |
| D4 | Bản đồ vai: người duyệt, orchestrator, agent theo bước, agent soát, máy kiểm, file | flowchart LR | `pipeline-principles-core.md` mục 1 | đồ án chatbot đang làm của chủ kit `docs/kickoff.md:104-139` (cách vẽ) |
| D5 | Vòng của một bước: giao việc → máy kiểm → soát → sửa → lượt 2 → HITL | sequenceDiagram | `pipeline-principles-core.md` mục 4 | đồ án chatbot đang làm của chủ kit `docs/kickoff.md:181-204` (cách vẽ); luật của P |
| D6 | Pipeline topic | flowchart TD, nv | `pipeline-e2e-api-playwright.md` mục 2 | P `ai-agent-workflow.md:20-62` |
| (có sẵn) | Các lớp gọi nhau, luồng chạy | sequenceDiagram | `guide-automation-…` mục 5–6 | P `huong-dan-automation.md` |

- Không vẽ sơ đồ "agent đọc / ghi file nào": bảng vai ở D6 mục 3 đã nói, vẽ thêm là hai nơi giữ một sự thật. Ý tưởng bản đồ quan hệ của L `QC-Agent-Teams.html` đã nằm trong bảng đó.
- Không vẽ HITL riêng: cổng HITL nằm trong D5 và D6.

### 5.2 Quy ước vẽ

- **Mermaid trong file md là nguồn chuẩn**; GitHub hiển thị trực tiếp (đồ án chatbot đang làm của chủ kit `docs/kickoff.md:8`; P `CLAUDE.md:106`: "md là nguồn chuẩn").
- **Hình khối** (giữ chú giải của P `ai-agent-workflow.md:18`): chữ nhật = agent theo bước hoặc orchestrator; bo tròn `([…])` = agent soát / máy kiểm; hình thoi `{…}` = người duyệt hoặc rẽ nhánh; hình bình hành `[/…/]` = file; subgraph = nhóm hoặc tầng (kit, đồ án, đợt).
- **Màu**: chép đúng 4 dòng `classDef` của P (`ai-agent-workflow.md:54-57`: agent, review, human, file); mọi flowchart khai báo đủ, không dùng theme riêng. Màu chỉ phụ trợ; hình khối mang nghĩa.
- **Cạnh**: mũi tên liền = luồng chính; `-.->` = tuỳ chọn hoặc vòng phản hồi; nhãn cạnh là động từ ngắn trong ngoặc kép.
- **Mã nút**: 2–4 chữ in hoa, duy nhất trong sơ đồ (`TD`, `TI`, `H1`); nhãn trong ngoặc kép, tối đa 2 dòng (`<br/>`), tên agent đúng tên file, bước đánh số `[n]`.
- **Một sơ đồ một ý**, tối đa khoảng 20 nút; chiều `TD` cho luồng, `LR` cho bản đồ.
- Trước sơ đồ: 1 câu nói sơ đồ cho thấy gì + câu chú giải hình khối; sau sơ đồ: 2–4 gạch đầu dòng "đọc sơ đồ" (như đồ án chatbot đang làm của chủ kit `docs/kickoff.md:138-139`).
- Chỉ dùng loại GitHub hiển thị chắc: `flowchart`, `sequenceDiagram`, `stateDiagram-v2`. Không emoji, không HTML ngoài `<br/>`.

### 5.3 Nơi đặt

Sơ đồ nằm trong file nói về ý đó (bảng 5.1), không có thư mục sơ đồ riêng; khi copy sang đồ án, sơ đồ đi theo file.

### 5.4 Bản HTML

- Bỏ `diagram-agent-workflow-e2e-api-playwright.html` ở v0.1: không được copy (`AGENTS.md:30-36`), lặp sơ đồ D6, phải sửa tay cùng lúc (P `CLAUDE.md:106`), không có máy kiểm khớp.
- Nếu người dùng muốn giữ bản tương tác: đặt ở `BACKLOG.md` cho v0.2, kèm điều kiện có script sinh HTML từ Mermaid.

## 6. Quản trị và cổng chất lượng của kit

### 6.1 Ai làm, ai soát

| Vai | Việc | Không làm |
|---|---|---|
| Agent viết (có thể chia theo cụm, một agent giữ file chung) | Hợp nhất theo hướng dẫn này, mỗi file một commit đề xuất | Tự quyết các mục "Cần người dùng quyết" |
| Agent giữ file chung | `sources-core.md`, `doc-standard-core.md`, cấp mã `C-`, `PW-`, `LC-`, `LPW-` | |
| `qa-reviewer` (bản P) | Soát từng cụm: đúng nguồn, không mất chữ, mâu thuẫn, ví dụ đúng | Sửa file |
| `project-manager` | Soát cuối: cấu trúc, nhất quán chéo, phạm vi, tuân hướng dẫn này | Sửa file, ra kết luận thay người dùng |
| Người dùng | Duyệt commit, quyết mục "Cần người dùng quyết", duyệt tag `kit-v0.1.0` | |

### 6.2 Thứ tự làm

1. Commit bản gom thô làm mốc (PM-1).
2. `sources-core.md` (mã nguồn, SHA) và `doc-standard-core.md` (quy ước 2.2–2.7, 4.1, 5.2).
3. `tools/check-kit.mjs` (6.3), chạy trên bản thô để có danh sách lỗi ban đầu.
4. `rules-core`, `rules-e2e` (cấp mã).
5. `lessons-learned-core`, `lessons-learned-e2e`.
6. `pipeline-principles-core`, `pipeline-e2e`, `qa-orchestrator`.
7. 7 agent.
8. `tooling`, `setup-env`, `guide-automation`, `mcp`, `glossary` tách đôi, `example-test-plan`, 3 template.
9. `kickoff-checklist-core`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `CLAUDE.md`, `BACKLOG.md`.
10. Xoá `build-spec` và file HTML; kiểm phủ nguồn; qa-reviewer; project-manager; người dùng duyệt; tag.

Bước 4–8 chia được cho nhiều agent theo cụm sau khi bước 2 xong; mã chỉ do agent giữ file chung cấp.

### 6.3 Máy kiểm của kit (`tools/check-kit.mjs`)

Lấy cách làm của P `scripts/check-docs.mjs` và đồ án chatbot đang làm của chủ kit `scripts/check_docs.py`:

| Mã | Kiểm | Mức |
|---|---|---|
| K1 | Mở đầu: `# Tiêu đề`, 1 câu, 3–6 nhãn (miễn `CLAUDE.md`) | Lỗi |
| K2 | LF, không CRLF | Lỗi |
| K3 | Emoji trang trí (danh sách cho phép: ký hiệu mức (tròn đỏ, cam, vàng, dấu hỏi) ✅ ❌ ⚠️) | Lỗi |
| K4 | Link: giả lập bản copy (agent → `.claude/agents/`, md của core và topic → `docs/qa-kit/`), mọi link tương đối phải trỏ tới file có trong bản copy | Lỗi |
| K5 | Riêng tư: đường dẫn máy, email ngoài `users.noreply.github.com` / `example.*`, chuỗi giống khoá | Lỗi |
| K6 | Mã: `C-`, `PW-`, `LC-`, `LPW-` không trùng, không dùng lại; mỗi khối có đủ Quy tắc / Hiệu lực / Nguồn; mã được trỏ tới thì phải tồn tại | Lỗi |
| K7 | Còn tiêu đề khung cũ "Nguồn A1", "Nguồn B1", "Nguồn bổ sung" hoặc chữ "nguyên văn từ" làm tiêu đề | Lỗi |
| K8 | Số liệu trong `CHANGELOG.md`, `README.md`, nhãn "Số mục" khớp số đếm thật | Lỗi |
| K9 | Mỗi agent trong bảng "Agent tham gia" của pipeline có file trong `agents/`; frontmatter có `name` trùng tên file, `description`, `tools`; bảng công cụ của `mcp-…md` khớp `tools:` | Lỗi |
| K10 | Dòng bảng bị cắt, ô bảng dài hơn khoảng 300 ký tự | Cảnh báo |
| K11 | Agent dài hơn bản P quá 20% | Cảnh báo |
| K12 | Phủ nguồn: liệt kê mọi R1–R31, lời dặn 1–12, ai-log #1–#24, L1–L21 và tiêu đề mục của các file P, L đã dùng; mỗi mục phải xuất hiện trong dòng "Nguồn" của kit hoặc ở `sources-core.md` mục 4 | Lỗi |
| K13 | Câu nguyên văn của P: mỗi gạch đầu dòng, dòng bảng của file P nguồn phải có trong kit (so sau chuẩn hoá khoảng trắng, đường dẫn); phần thiếu in ra để soát tay | Cảnh báo |
| K14 | Khối Mermaid: có `classDef` đủ 4 lớp trong flowchart; tuỳ chọn: phân tích bằng `@mermaid-js/mermaid-cli` nếu đã cài | Cảnh báo |

### 6.4 Định nghĩa xong cho v0.1

1. Mọi file ở mục 1.1 và 1.2 đã làm theo quyết định; không còn `build-spec`, file HTML, tiêu đề khung "Nguồn A1/B1".
2. `node tools/check-kit.mjs` không còn Lỗi; mọi Cảnh báo K13 đã được soát tay và ghi lý do.
3. Phủ nguồn K12 đạt 100%.
4. Chạy thử copy: copy theo `AGENTS.md` vào một thư mục nháp; K4 đạt trên bản copy; một agent mới, chỉ đọc bản copy, trả lời đúng 10 câu kiểm hiểu (ví dụ: bước nào sau HITL #2, ai được chạy `--official`, bug mới hay biến thể đánh số thế nào, gặp phát hiện không tái hiện được thì làm gì); câu sai nào thì sửa tài liệu.
5. qa-reviewer kết luận đạt cho mọi cụm; project-manager kết luận "Đi tiếp".
6. CHANGELOG ghi v0.1.0: thêm / sửa / bỏ, mã đề xuất đã nhận, số liệu đếm bằng script.
7. Người dùng duyệt commit và tag `kit-v0.1.0`.

Thử thật trên hệ thống thứ hai là cổng của v0.2 / v1.0, không phải v0.1.

## 7. Quyết định cho `additions-v0.1.md` (41 mục)

Tiêu chí:

- **Giữ**: có nguồn chính thức đã đọc hoặc ít rủi ro, chỉ thêm, không đổi hợp đồng của pipeline (tên file, nhãn phân loại, bước, cột mà script đọc, kho agent). Vào với hiệu lực Khuyến nghị.
- **Hoãn**: đổi hợp đồng, đổi script, đổi câu chữ đã chạy thật của P, hoặc chưa kiểm chứng mà tốn công; ghi vào `BACKLOG.md`, thử ở đồ án tiếp theo.
- **Bỏ**: kit đã có ý tương đương hoặc không có nhu cầu.

Kết quả: Giữ 18, Hoãn 21, Bỏ 2. Trong 15 mục ưu tiên Cao: Giữ 10, Hoãn 5.

| Mã | Quyết định | Đích | Lý do |
|---|---|---|---|
| ADD-01 | Hoãn | | Đổi hợp đồng: `[PENDING Qn]` ở câu đầu `notes` va với luật RTM đọc BUG id ở câu đầu (P `CLAUDE.md:59`) |
| ADD-02 | Giữ | `doc-standard-core` mục 9 | Chỉ là cách trích dẫn, không đổi quy trình |
| ADD-03 | Giữ | `rules-core` mục 3 | Bổ sung R4, đúng nguyên tắc con số phải đo được |
| ADD-04 | Giữ | `rules-core` mục 3 | Lấp lỗ "không chạy được mà suy ra đạt", hợp R10, R30 |
| ADD-05 | Giữ | `rules-core` mục 9 | Rủi ro lộ dữ liệu khi gửi trace cho AI là thật, chi phí thấp |
| ADD-06 | Hoãn | | Ưu tiên Thấp, đồ án chưa đổi cấu hình dùng chung |
| ADD-07 | Giữ (dạng checklist) | `kickoff-checklist-core` mục 7 | Có nguồn ISTQB; đặt ở đóng đồ án, không thêm bước vào pipeline đã chạy thật |
| ADD-08 | Hoãn | | Luồng mới trong orchestrator, cần thử thật |
| ADD-09 | Hoãn | | Cần bộ feature chuẩn và cách chấm; hợp làm cổng v1.0 |
| ADD-10 | Hoãn | | Đổi khuôn `knowledge-base/`, chưa kiểm chứng |
| ADD-11 | Hoãn | | Resume theo file kết quả đã che phần lớn; chưa có sự cố |
| ADD-12 | Hoãn | | Không phải sự cố đã xảy ra nên không vào bài học; cân nhắc làm việc định kỳ ở v0.2 |
| ADD-13 | Hoãn | | Đi cùng ADD-21; không vào bài học vì chưa xảy ra |
| ADD-14 | Bỏ | | Đã có ở test-impl (EP một đại diện mỗi phân vùng) và lời dặn 11 |
| ADD-15 | Giữ | `rules-e2e` mục 5, `guide` | Playwright chính thức; sửa `.gitignore` của starter để ở BACKLOG |
| ADD-16 | Giữ | `rules-e2e` mục 5, `guide` | Playwright chính thức, chỉ thêm cấu hình |
| ADD-17 | Giữ một phần | `rules-e2e` mục 5 | Giữ nguyên tắc mock chỉ cho bên thứ ba; tag `@mock` và luật RTM hoãn (đổi script) |
| ADD-18 | Hoãn | | Quy trình + CI mới, con số tự đặt |
| ADD-19 | Giữ | `guide`, `rules-e2e` mục 5 | Playwright chính thức, chỉ dùng khi có AC tiếp cận |
| ADD-20 | Giữ | `rules-e2e` mục 5, checklist API của `qa-reviewer` | Ưu tiên Cao, có nguồn, chỉ thêm dòng kiểm |
| ADD-21 | Hoãn | | Đổi code fixture, chưa kiểm chứng |
| ADD-22 | Giữ | `guide` | Starter đã có `fullyParallel`, chỉ ghi mục đích |
| ADD-23 | Giữ | `rules-e2e` mục 5, `guide` mục 7 | GitHub Docs chính thức, ưu tiên Cao |
| ADD-24 | Hoãn | | Cần sửa `run-tests.mjs`, `build-rtm.mjs`; làm ở v0.1.1 kèm thử |
| ADD-25 | Hoãn | | Chưa kiểm chứng, danh sách vùng là đề xuất |
| ADD-26 | Giữ | `executor` (đoạn thêm, Khuyến nghị) | ISTQB 5.1.3, một bước kiểm nhỏ trước lần chạy chính thức |
| ADD-27 | Hoãn | | Đổi nhãn phân loại: chạm executor, orchestrator, RTM, máy kiểm |
| ADD-28 | Hoãn | | Trái câu đã chạy thật của P executor (`--repeat-each=2`) |
| ADD-29 | Hoãn | | Healer chưa chạy lần nào (P `ai-agent-workflow.md:79-82`), chưa có dữ liệu |
| ADD-30 | Giữ | `healer` (một dòng ở Ranh giới) | Cùng chiều luật `reclassify: real-bug` của P, chi phí thấp |
| ADD-31 | Giữ | `qa-reviewer` checklist API | OWASP chính thức; chỉ áp khi phạm vi và ngân sách request cho phép |
| ADD-32 | Hoãn | | Chưa kiểm chứng; rủi ro vượt ngân sách request trên máy chủ công khai |
| ADD-33 | Giữ một phần | `qa-reviewer` checklist "Code test" | Giữ danh sách dấu hiệu; bỏ luật tự gán Nghiêm trọng, mức do reviewer chấm như cũ |
| ADD-34 | Hoãn | | Thêm file đầu ra và bước debrief, đi cùng TPL-02 |
| ADD-35 | Giữ | `bug-reporter` (trường tuỳ chọn "nếu có") | Chỉ thêm trường, hợp cách đặt tên lần chạy theo UTC |
| AGT-01 | Hoãn | | Không đạt tiêu chí 4.3 (chưa chạy thật); TPL-01 dùng tay trước |
| AGT-02 | Bỏ | | Topic không có PR của dev; xét lại khi có topic cần |
| TPL-01 | Giữ | `template-test-completion-report-core.md` | ISTQB 5.3.2 + khung đã chạy thật của P `test-summary-report.md` |
| TPL-02 | Hoãn | | Đi cùng ADD-34 |
| TPL-03 | Hoãn | | Phần an toàn đã vào ADD-23; phần còn lại chưa kiểm chứng |
| TPL-04 | Hoãn | | Đi cùng ADD-10, ADD-18 |

Ghi chú cho người viết: lời văn của các mục Giữ lấy từ cột "Nội dung" của `additions-v0.1.md` (đã viết lại, không chép A), rút gọn theo mục 2.7; dòng Nguồn ghi đủ O và A như cột "Nguồn" của file đó. Toàn bộ 21 mục Hoãn chép nguyên vào `BACKLOG.md`.

## 8. Rủi ro chính và cách giảm

| Rủi ro | Dấu hiệu | Cách giảm | Chủ |
|---|---|---|---|
| Mất câu chữ đã chạy thật khi "làm cho hài hoà" | Diff với P có dòng bị xoá không lý do; K13 báo thiếu | Mốc commit (PM-1); nguyên văn trước, chỉ diễn đạt lại nguồn A; K12, K13; qa-reviewer soát diff từng cụm | Agent viết, qa-reviewer |
| Phình to | Agent vượt ngân sách 20%; một ý ở nhiều file | Một sự thật một nơi (2.5); K11; Khuyến nghị đặt ở `rules-e2e` / `guide`, không nhồi vào agent | Agent giữ file chung |
| Mâu thuẫn chéo | Số liệu, mã, tên file lệch (như PM-2, PM-7) | Sổ xung đột; K6, K8, K9; project-manager soát chéo cuối | project-manager |
| Bản quyền | Câu giống nguyên văn repo A; bảng chép syllabus ISTQB | A chỉ lấy ý, tự viết lại; ISTQB, ISO chỉ dẫn mục và diễn giải; phần gốc repo L xử lý như A (PM-11) | Agent viết |
| Dấu vết đồ án cũ thành quy tắc chung | Agent ở đồ án mới áp `@bad-login`, `RB_*`, ngân sách 30 lần cho hệ thống khác | Nhãn "Ví dụ (đồ án mẫu)"; phiếu setup-env có ô "hệ thống dùng chung hay riêng" | Agent viết |
| Khuyến nghị bị coi là bắt buộc, hoặc ngược lại | Agent dừng pipeline vì thiếu thứ chỉ là khuyến nghị | Nhãn hiệu lực trên từng khối; luật "bỏ qua thì ghi lý do" | Agent viết |
| Link gãy sau khi copy | Đồ án mới có link chết | K4 chạy trên bản copy giả lập | Agent viết |
| Đề xuất hoãn bị mất | `additions-v0.1.md` ở thư mục nháp bị xoá | Chép 21 mục vào `BACKLOG.md` trong cùng đợt | Agent giữ file chung |
| Tốn token khi chạy song song nhiều agent viết | Hạn mức chạm giữa chừng (P ai-log #21) | Mặc định tuần tự; chia cụm chỉ khi người dùng đồng ý, mỗi agent thư mục nháp riêng | Orchestrator |

## Cần người dùng quyết

| Việc | Vì sao | Đề xuất |
|---|---|---|
| Thư mục gốc repo L ("bộ pipeline mẫu gốc") có phải do bạn viết không | Quyết định được trích nguyên văn hay chỉ lấy ý (PM-11) | Nếu không chắc: chỉ dùng `MyHanhThem/`, `CLAUDE.md` của bạn; phần còn lại như nguồn A |
| Bỏ file HTML sơ đồ ở v0.1 | Bản phái sinh không được copy, dễ lệch (PM-12) | Bỏ; ghi vào `BACKLOG.md` |
| Ký hiệu mức phát hiện ký hiệu mức (tròn đỏ, cam, vàng, dấu hỏi) có đổi sang chữ (Nghiêm trọng / Chính / Nhỏ như đồ án chatbot đang làm của chủ kit) không | Hợp đồng đã chạy thật của P dựa vào các ký hiệu này | v0.1 giữ; cân nhắc đổi ở v0.2 cùng lúc với máy kiểm |
| Hệ mã mới `C-`, `PW-`, `LC-`, `LPW-` | Đổi mã so với bản thô | Nhận (mục 2.3) |
| Nhận 18 / hoãn 21 / bỏ 2 đề xuất | Phạm vi v0.1 | Nhận theo mục 7 |
| Commit bản thô làm mốc | Cần cho mọi kiểm "không mất chữ" (PM-1) | Commit ngay, trước khi hợp nhất |

## Nguồn

- qa-agent-kit (bản gom thô, chưa commit): `AGENTS.md`, `README.md`, `CHANGELOG.md`, `CLAUDE.md`, `core/*.md`, `topics/e2e-api-playwright/*`, `agents/*.md`, `commands/qa-orchestrator.md`.
- P playwright-ai-qa-portfolio `867d71c`: `CLAUDE.md`, `.claude/agents/*.md`, `.claude/commands/qa-orchestrator.md`, `docs/ai-agent-workflow.md`, `docs/ai-log.md`, `docs/learning/00`–`11`, `docs/test-summary-report.md`, `docs/tong-quan-du-an.md`, `docs/audit-test-fail-l18.md`.
- L learn-ai-automation-test `bfdb6e8`: `CLAUDE.md`, `MyHanhThem/*.md`, `.claude/agents/*.md`, `.claude/commands/qa-orchestrator.md`, `README.md`.
- A anhdang28 `testing-with-ai`: `RULES.md` §2, §5, §9, §10, §11, `AGENTS.md`, `agents/*.md`, `workspace-template/KNOWLEDGE.md` (chỉ lấy ý).
- Đề xuất bổ sung: `additions-v0.1.md` trong thư mục nháp của phiên (41 mục).
- Cách viết tài liệu và sơ đồ: đồ án chatbot đang làm của chủ kit `CLAUDE.md`, `docs/kickoff.md`, `docs/quy-trinh-du-an.md`, `.claude/agents/*.md`, `scripts/check_docs.py`.
- PMBOK Guide bản 8 (PMI): https://www.pmi.org/standards/pmbok

## Quyết định mức phát hiện

Quyết định ngày 2026-12-11: **đổi sang chữ ngay ở v0.1**, thay đề xuất "giữ ký hiệu tới v0.2" ở mục 2.7 và mục "Cần người dùng quyết".

- **Vì sao**:
  - Mốc đã commit (`ccf6531`), diff kiểm được.
  - v0.1 đã đổi hợp đồng (đổi tên agent, hệ mã mới), gộp một lần đỡ hơn hai lần.
  - Chỉ có 7 chỗ dùng ký hiệu, không script nào đọc chúng (đã grep `*.md`, `*.mjs`, `*.ts`, kể cả `starter/`).
- **Bảng đổi**:
  - Nghiêm trọng Critical → **Nghiêm trọng**: làm hỏng các bước sau.
  - Lớn Major (lớn) → **Lớn**: nên sửa trước khi đi tiếp.
  - Nhỏ Minor (góp ý nhỏ) → **Nhỏ**: sửa sau được.
  - ký hiệu dấu hỏi → **Nghi ngờ**: chưa kiểm chứng, phải ghi lý do và cách kiểm. Đây là độ chắc chắn, không phải mức; ✅ cặp với nó ở `qa-reviewer.md:35` đổi thành "Đã kiểm chứng".
  - Định nghĩa của từng mức giữ nguyên văn `qa-reviewer.md:223`, chỉ thay nhãn.
- **Phải đổi ở các chỗ**:
  - `agents/qa-reviewer.md`: dòng 35, 73, 223 và cột "Mức" của mẫu báo cáo mục 7.
  - `commands/qa-orchestrator.md:92` và `core/pipeline-principles-core.md` mục 4: luật cổng viết đúng câu "Lượt 2 chỉ chạy khi lượt 1 còn phát hiện Nghiêm trọng hoặc Lớn; chỉ còn Nhỏ hoặc Nghi ngờ thì orchestrator tự kiểm".
  - `core/doc-standard-core.md:73`: nhãn mở đầu file review là `- **Số phát hiện**: Nghiêm trọng a, Lớn b, Nhỏ c, Nghi ngờ d`.
  - Nội dung ADD-33 trong kit.
  - Sổ xung đột ở `sources-core.md`: một dòng "P dùng ký hiệu; chọn chữ theo quyết định của chủ dự án 2026-12-11".
  - Khung bài học có ký hiệu (`doc-standard-core.md:100`, `rules-core.md:100`) là trang trí, bỏ theo mục 2.7.
- **Không đổi**: severity của bug (Critical, High, Medium, Low của bug-reporter, ISTQB) là thang khác, giữ nguyên.
- **check-kit**:
  - K3: bỏ ký hiệu mức (tròn đỏ, cam, vàng, dấu hỏi) khỏi danh sách cho phép, gặp ở bất kỳ file nào cũng là Lỗi.
  - K15 (mới): trong `qa-reviewer.md` mục 7, cột "Mức" chỉ nhận Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ.
  - K15: câu luật lượt 2 ở orchestrator và pipeline-principles phải có đủ "Nghiêm trọng" và "Lớn".
  - K15: `qa-reviewer.md` và orchestrator không còn Critical, Major, Minor làm nhãn mức phát hiện (bug-reporter không thuộc phạm vi kiểm này).

## Giải thích mức và luật chạy chính thức

Đổi chữ: dùng **Lớn** thay cho "Chính". "Chính" dễ đọc thành "đúng" hay "chính thức"; "lớn" là chữ P đã dùng (`commands/qa-orchestrator.md:92`: "Lớn (lớn)"). Mục "Quyết định mức phát hiện" ở trên đã sửa theo, K15 kiểm chữ "Lớn".

| Mức | Nghĩa (theo `qa-reviewer.md:223`) | Ví dụ khi soát code test Playwright |
|---|---|---|
| Nghiêm trọng | Làm hỏng các bước sau: kết quả chạy hay bug report dựa trên nó sẽ sai | Test bug đã biết có `test.fail()` nhưng fail vì hết giờ, không fail đúng assertion của bug, nên kết quả "fail như mong đợi" là giả (P ai-log #10) |
| Lớn | Nên sửa trước khi đi tiếp; chưa làm sai kết quả ngay nhưng dễ làm sai | Sau khi bấm sang trang giỏ hàng, test chỉ chờ URL, không chờ phần tử riêng của trang đích, nên chập chờn trên CI và có thể đọc nhầm trang cũ (P ai-log #9) |
| Nhỏ | Sửa sau được; không đổi kết quả test | Tên test thiếu tag `@AC-x`, hoặc tên biến khó hiểu |
| Nghi ngờ | Chưa kiểm chứng, mức thật chưa biết; phải ghi lý do và cách kiểm | Reviewer thấy `getByText('Add')` có thể khớp 2 nút nhưng chưa chạy thử để xem |

**Luật trước lần chạy chính thức** (sau khi soát xong script-gen, ghi vào `qa-orchestrator.md` Bước 3 và `pipeline-principles-core.md` mục 4):

> Còn phát hiện Nghiêm trọng hoặc Lớn: sửa xong, qa-reviewer kiểm lại phần đã sửa, rồi mới chạy chính thức. Còn Nghi ngờ: kiểm trước bằng lần chạy thử không ghi vào `qa-runs/` (`npx playwright test -g`), rồi xếp lại thành mức thật và áp luật theo mức đó. Chỉ còn Nhỏ: được chạy chính thức, ghi vào bảng "Xử lý sau review" để sửa sau.

- **Vì sao Lớn cũng phải chặn**: lần chạy chính thức ghi kết quả và evidence vào `qa-runs/`. Chạy khi code còn lỗi Lớn thì phải chạy lại và chụp lại evidence (P ai-log #16, #10).
- **Nghi ngờ không kiểm được nhanh**: liên quan oracle, `test.fail()` hay số test đã chạy thì coi như Lớn (chặn). Các trường hợp khác được chạy tiếp, nhưng ghi rõ "chưa kiểm" trong bảng "Xử lý sau review" và báo người dùng.
- **Luật này không thay luật lượt 2** ở mục trên. Lượt 2 vẫn chỉ chạy khi còn Nghiêm trọng hoặc Lớn.

## Quyết định file sơ đồ HTML

Chọn **(a)**: bỏ `diagram-agent-workflow-e2e-api-playwright.html` khỏi v0.1. Mermaid trong `pipeline-e2e-api-playwright.md` mục 2 là nguồn chuẩn duy nhất.

- **Vì sao**:
  - Ở đồ án nguồn, bản md và bản HTML đã lệch nhau (`qa-orchestrator.md:50`); QA còn thấy màu mang nghĩa khác nhau giữa hai bản.
  - Agent chỉ đọc md, file HTML không nằm trong bảng copy (`AGENTS.md:30-36`), và GitHub hiển thị Mermaid trực tiếp.
- **Ghi vào `BACKLOG.md`**: "Sinh HTML tương tác từ khối Mermaid của md bằng script". Chỉ nhận khi có script sinh, màu và hình khối lấy từ 4 `classDef` của md, và `check-kit` báo lỗi khi HTML cũ hơn md.
- **Phương án (b)**: viết script sinh HTML ngay ở v0.1 là thêm việc ngoài phạm vi.
- **Phương án (c)**: giữ bản copy như hiện tại là giữ lại đúng nguồn lệch đã gặp.
- **Bản gốc**: vẫn còn ở commit mốc `ccf6531` của kit và ở P `docs/ai-agent-workflow.html`, không mất.
