# Review: qa-agent-kit v0.1, góc nhìn quản lý dự án

Biên bản soát cấp dự án cho toàn bộ kit v0.1: cấu trúc, quản trị, mã, điều hướng, sơ đồ, định nghĩa xong.

- **Ngày · Reviewer**: 2026-12-13 · project-manager
- **Phiên bản soát**: 96feb05
- **Kết luận**: Cần sửa; PM: đi tiếp sau khi sửa
- **Số phát hiện**: Nghiêm trọng 0, Lớn 3, Nhỏ 15, Nghi ngờ 1
- **Phạm vi · Nguồn đối chiếu**: cả repo kit; hướng dẫn PM, quyết định 1–22, bàn giao cụm

## Tóm tắt

- Kit đạt phần lớn kế hoạch: đủ file của hướng dẫn PM mục 1.1, 1.2; máy kiểm 0 Lỗi; mã không trùng; 18/18 sơ đồ Mermaid phân tích được; mọi thư mục có README đủ khung; bản copy giả lập qua được cả máy kiểm của kit lẫn máy kiểm tài liệu của đồ án (0 lỗi).
- Ba điểm Lớn chặn tag: (1) quyết định chủ kit và mã soát `F-nn` được trích khắp kit nhưng không có trong kit; (2) bản đồ `docs/qa-kit/README.md` của đồ án không được file nào ở đồ án trỏ tới; (3) chưa chạy thử copy và 10 câu kiểm hiểu (DoD 6.4 mục 4).
- Không có điểm nào phải làm lại; các điểm Nhỏ rẻ, nằm cùng file với điểm Lớn, nên sửa chung một đợt.
- Ngân sách độ dài agent (BL-14): không cắt; đổi cách đo của K11 (mục "Ngân sách độ dài agent").

## Phạm vi và cách kiểm

- Đọc toàn bộ file md của kit: 3 file gốc, 8 README thư mục, 10 file core, 11 file topic, 7 agent, lệnh điều phối, `CHANGELOG.md`, `BACKLOG.md`, `tools/check-kit.mjs`; đọc lướt code mẫu (`starter/`).
- `node tools/check-kit.mjs --verbose`: Lỗi 0, Cảnh báo 12 (K1 ×2, K10 ×1, K11 ×8, K14 ×1).
- `node tools/check-kit.mjs --source-p=<repo P>`: thêm 11 cảnh báo K13 (215 trên 702 dòng của 11 file P "không thấy nguyên văn"); soát tay theo mẫu ở mục "Xử lý cảnh báo".
- `node tools/check-kit.mjs --mermaid=<node_modules>`: 18/18 sơ đồ hợp lệ.
- Chạy thử copy: copy kit theo bảng `core/kickoff-checklist-core.md` mục 2 vào một thư mục nháp ngoài repo, chạy `node scripts/check-docs.mjs --repo` của code mẫu: 0 lỗi, 10 cảnh báo trình bày (phát hiện 14).
- Đối chiếu mọi số mục, số dòng được trích chéo giữa `AGENTS.md`, `README.md`, README thư mục, bảng copy, pipeline, agent; mỗi phát hiện dưới đây đã mở đúng dòng được trích.
- Không đọc nội dung biên bản soát QA chạy song song (chỉ đọc nhãn kết luận để điền DoD mục 5), để ý kiến PM không bị dẫn.

## Checklist DoD (hướng dẫn PM mục 6.4)

| # | Mục DoD | Trạng thái | Bằng chứng |
|---|---|---|---|
| 1 | Mọi file mục 1.1, 1.2 làm theo quyết định; không còn `build-spec`, file HTML, tiêu đề chia theo nguồn kiểu "Nguồn X1" | Đạt | Danh sách file của repo; K7 0 lỗi; tên topic, tên agent theo quyết định 7, 18 (K18 0 lỗi) |
| 2 | check-kit không còn Lỗi; mọi cảnh báo K13 đã soát tay, ghi lý do | Đạt khi người dùng nhận bảng "Xử lý cảnh báo" của biên bản này | 0 Lỗi; trước biên bản này chưa nơi nào ghi lý do cảnh báo (phát hiện 3) |
| 3 | Phủ nguồn K12 đạt 100 % | Đạt một phần | Phủ mã gốc đạt (R1–R31, 12 lời dặn, ai-log #1–#24, L1–L21); phủ tiêu đề mục hoãn ở `BACKLOG.md:47` (BL-17), chấp nhận hoãn; phần chưa kiểm ở phát hiện 19 |
| 4 | Chạy thử copy; K4 trên bản copy; agent mới trả lời đúng 10 câu kiểm hiểu | Chưa đạt | K4, K17 đạt trên bản giả lập; lần copy thật của biên bản này: máy kiểm đồ án 0 lỗi; chưa có 10 câu kiểm hiểu (phát hiện 2) |
| 5 | qa-reviewer kết luận Đạt mọi cụm; project-manager "Đi tiếp" | Chưa đạt | Biên bản QA (chưa commit, ngoài `96feb05`) kết luận Cần sửa; PM: đi tiếp sau khi sửa |
| 6 | CHANGELOG ghi v0.1.0: thêm, sửa, bỏ, mã đề xuất, số liệu bằng script | Đạt | `CHANGELOG.md:10-75`; K8 0 lỗi. Sau soát cần thêm dòng trỏ biên bản (`reviews/README.md:26`) |
| 7 | Người dùng duyệt commit và tag `kit-v0.1.0` | Chưa | Làm sau cùng |

## A. Quản trị và truy vết

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| 1 | "Quyết định chủ kit n" được trích 88 lần, mã soát `F-nn` 46 lần (15 mã), nhưng kit không có bảng nào định nghĩa chúng; file copy sang đồ án cũng trích. Danh sách quyết định và hướng dẫn PM, QA chỉ nằm ở thư mục nháp, có thể mất. | `core/sources-core.md:18`; `core/pipeline-principles-core.md:185`; `agents/healer-playwright.md:63`; `BACKLOG.md:14` | Lớn | Thêm `sources-core.md` mục 6: bảng số quyết định → một câu nội dung → nơi áp; bảng 15 mã `F-nn` cùng khuôn. Lưu bản đã quét riêng tư của hướng dẫn PM, QA vào `reviews/`. K6 kiểm số được trích có trong bảng. |
| 2 | DoD mục 4 chưa có bằng chứng: chưa ghi lần copy thử nào, chưa có agent mới nào trả lời 10 câu kiểm hiểu chỉ từ bản copy; K4, K17 chỉ giả lập trong script. | `reviews/README.md:21`; `CHANGELOG.md:10-75` không nhắc; hướng dẫn PM mục 6.4 ý 4 | Lớn | Copy theo bảng kickoff mục 2 vào thư mục nháp; một agent mới chỉ đọc bản copy trả lời 10 câu ở mục "Việc cần làm"; ghi kết quả vào `reviews/`; câu trả lời sai thì sửa tài liệu rồi hỏi lại. |
| 3 | Cảnh báo còn lại của check-kit chưa có lý do ghi ở đâu (12 cảnh báo mặc định, 11 cảnh báo K13), trong khi quy ước kit và DoD mục 2 đòi ghi. | `CLAUDE.md:16`; hướng dẫn PM mục 6.4 ý 2 | Nhỏ | Nhận bảng "Xử lý cảnh báo" ở biên bản này; từ đợt sau, báo cáo của đợt sửa có bảng này. |

## B. Điều hướng (quyết định chủ kit 22)

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| 4 | Ở đồ án, bản đồ `docs/qa-kit/README.md` mồ côi: khung "Đọc trước" của `CLAUDE.md` không nhắc bản đồ và `readme-*.md`, còn bản đồ trỏ ngược về "Đọc trước". `AGENTS.md` nói thứ tự đọc ở đồ án là của khung, nhưng bản của nó có bản đồ, khung thì không. | `core/kickoff-checklist-core.md:127-133`; `core/template-qa-kit-map-core.md:27`; `AGENTS.md:21`, `:28`; `BACKLOG.md:57` | Lớn | Chép phần bản đồ của `AGENTS.md:28` vào ý 6 của khung; mục "Cấu trúc" của khung thêm "Tài liệu kit: `docs/qa-kit/` (bản đồ: `docs/qa-kit/README.md`)"; BL-22 ghi "Đã nhận ở v0.1.0". Chi tiết ở ý (b). |
| 5 | Luật copy nằm ở 3 nơi không có máy so: bảng của `AGENTS.md`, bảng của kickoff, hàm `copyDest` của check-kit. `AGENTS.md:40` nói K17 giả lập theo bảng kickoff, thực tế script tự viết luật. Hai bảng đã lệch chữ (cùng ý). | `AGENTS.md:40`, `:83-96`; `core/kickoff-checklist-core.md:79-92`; `tools/check-kit.mjs:157-177`; `AGENTS.md:91` so với `core/kickoff-checklist-core.md:87` | Nhỏ | `AGENTS.md` mục 3 giữ sơ đồ, thay bảng bằng câu trỏ kickoff mục 2 (bảng đi theo bản copy). Hoặc K17 đọc bảng kickoff và so với `copyDest`. |
| 6 | `reviews/README.md` lệch thực tế: ví dụ tên `review-kit-v0.1.0-qa.md` trong khi hai biên bản dùng `v0.1`; câu "Hiện chưa có biên bản nào" sẽ sai; kết luận của PM chỉ liệt kê hai giá trị. | `reviews/README.md:8`, `:19`, `:21` | Nhỏ | Ví dụ đổi thành `review-kit-v0.1-qa.md`; bỏ câu dòng 21; dòng 8 thêm "Dừng để sửa". |

## C. Không nhất quán giữa các file

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| 7 | Tiêu đề `sources-core.md` mục 2.6 ghi "có đích ở các file core", nhưng mục có cả bảng đích topic, agent và dòng ADD-09 → BACKLOG; CHANGELOG, BACKLOG dùng mục này làm nơi tra đích của mọi mã. Dòng "ADD-15, 16, 17, 18, 19, 31, 32" ở bảng core lặp bảng topic. | `core/sources-core.md:130`, `:132`, `:150`, `:152`; `CHANGELOG.md:49`; `BACKLOG.md:15` | Nhỏ | Tiêu đề: "2.6 Đề xuất bổ sung (ADD, TPL, AGT): đích trong kit". Câu dẫn: "Bảng 1 đích ở core, bảng 2 đích ở topic, agent; mục hoãn, bác ở `BACKLOG.md` (ADD-01, ADD-09, ADD-24, TPL-04, AGT-02)". Dời dòng 150 sang bảng 2. |
| 8 | LPW-15 trích quy tắc bằng tên file, trái quy ước ngay đầu file. Core có cùng kiểu ở LC-03, LC-12, LC-15, LC-16, LC-17. Gốc: luật vận hành và chuẩn tài liệu mục 12 không có mã. | `topics/web-api-playwright/lessons-learned-web-api-playwright.md:13`, `:174`; `core/lessons-learned-core.md:18`, `:143`, `:206` | Nhỏ | Quy ước (topic dòng 13, core dòng 18) thêm: "quy tắc chưa có mã thì trích như lời dặn: luật vận hành n, chuẩn tài liệu mục n". LPW-15 ghi: "chưa có mã; luật vận hành 2; chuẩn tài liệu mục 12". Không cấp mã C mới ở v0.1. |
| 9 | Sơ đồ pipeline thiếu đường `spec-gap`: mục 2.1 chỉ có "có real-bug" → HITL #3, mục 2.2 không có nhánh `spec-gap`; bảng nhãn, bảng chạy tiếp và sơ đồ ở `agents/README.md` đều có. | `topics/web-api-playwright/pipeline-web-api-playwright.md:77`, `:127`, `:438`, `:522`; `agents/README.md:54` | Nhỏ | Mục 2.1: nhãn cạnh "real-bug, spec-gap". Mục 2.2: thêm `TR -- "spec-gap" --> QN` (QN đã nối về H3). Chạy lại `--mermaid`. |
| 10 | Thứ tự mở đồ án tự mâu thuẫn: CK-KICKOFF-11 (bước 0) chỉ xong khi `CLAUDE.md` đủ quy ước, nhưng `CLAUDE.md` là CK-KICKOFF-12, làm sau bước 0 theo sơ đồ và `AGENTS.md` mục 4. | `core/kickoff-checklist-core.md:109`, `:36-37`; `AGENTS.md:104-105` | Nhỏ | Bỏ vế "`CLAUDE.md` có đủ quy ước (mục 4)" khỏi cột "Xong khi" của CK-KICKOFF-11; CK-KICKOFF-12 đã kiểm việc này. |
| 11 | Nơi lưu review và báo cáo hoàn tất của một đợt nhiều feature chưa định: qa-reviewer ép `qa-runs/<feature>/reviews/`, pipeline ghi `reviews/review-completion.md` không nói thư mục, khung báo cáo không nói nơi lưu. | `agents/qa-reviewer.md:269`; `topics/web-api-playwright/pipeline-web-api-playwright.md:597`; `commands/qa-orchestrator.md:194`; `core/template-test-completion-report-core.md:12` | Nhỏ | Theo ý (c) ở mục "Câu hỏi mở của cụm 4". |

## D. Sai chuẩn tài liệu, sơ đồ, máy kiểm

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| 12 | Hai file kickoff và quy tắc chung vượt ngưỡng mở đầu (87 và 90 từ). Chuẩn ghi ≤ ~80 từ, máy kiểm dùng 85 mà không nói đó là dung sai. | `core/rules-core.md:3-9`; `core/kickoff-checklist-core.md:3-8`; `core/doc-standard-core.md:28`; `tools/check-kit.mjs:30` | Nhỏ | Dùng mở đầu ở mục "Mở đầu đề xuất". `tools/README.md:38` ghi: "chuẩn ~80 từ; máy cho dung sai tới 85". |
| 13 | `classDiagram` nằm ngoài danh sách loại sơ đồ của chuẩn; ba sơ đồ nguyên văn P của guide thiếu câu dẫn trước sơ đồ. Cả ba phân tích được. | `topics/web-api-playwright/guide-automation-web-api-playwright.md:123-125`, `:282-284`, `:303-305`; `core/doc-standard-core.md:244-245` | Nhỏ | Giữ `classDiagram` (P nguyên văn, quyết định 1, 2). Chuẩn mục 11 thêm "`classDiagram` cho sơ đồ lớp của code"; K14 nhận loại này. Thêm một câu dẫn cho mỗi sơ đồ, ghi ở mục Nguồn của guide. |
| 14 | Bản copy sinh 10 cảnh báo trình bày ở máy kiểm tài liệu của đồ án ngay ngày đầu (dòng văn xuôi > 400 ký tự, bước đánh số viết liền), làm nhiễu `check:docs` của mọi đồ án; check-kit không có kiểm tương ứng. | `core/doc-standard-core.md:273`; `rules-web-api-playwright.md:155`; `lessons-learned-web-api-playwright.md:151`, `:153`; 6 dòng khác ở mục "Xử lý cảnh báo" | Nhỏ | Tách các dòng đó thành danh sách (phần lớn ở mục Nguồn). check-kit thêm một kiểm như kiểm số 11 của code mẫu, mức Cảnh báo. |
| 15 | K11 đo cả file nên tính cả khối đầu bắt buộc (26–27 dòng: mở đầu, Phạm vi sử dụng, Tra mã) vào "vượt ngân sách"; BL-14 đang treo chờ PM. | `tools/check-kit.mjs:447-456`; `core/doc-standard-core.md:227`; `BACKLOG.md:39` | Nhỏ | Không cắt agent; K11 đo thân bài. Chi tiết ở mục "Ngân sách độ dài agent". |
| 16 | K13 báo 215/702 dòng "không thấy" nhưng mẫu soát tay không thấy mất chữ: hàm chuẩn hoá không bỏ tiền tố nhãn khối (`**Quy tắc**:`), mã `CK-…`, tên agent mới, nên mỗi lần soát tay tốn công. | `tools/check-kit.mjs:473` | Nhỏ | Chuẩn hoá thêm: bỏ `- **<Nhãn>**:` đầu dòng và mã CK, đổi tên agent mới về tên cũ trước khi so; `--verbose` in dòng thiếu kèm `file:dòng` của P. |

## E. Rủi ro dự án và đề xuất quy trình

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| 17 | Rủi ro v0.2: agent "không gắn công cụ" (test-design, bug-reporter, qa-reviewer) mang công cụ MCP và checklist Playwright; `commands/` chỉ có một `qa-orchestrator.md` riêng của topic này. README nói các agent đó dùng cho mọi topic. | `agents/test-design.md:4`; `agents/qa-reviewer.md:4`, `:294`; `commands/qa-orchestrator.md:5`; `README.md:101`; `agents/README.md:13` | Nhỏ | Giữ ở v0.1 (quyết định 7). Thêm mục BACKLOG "Chuẩn bị đa topic": lệnh điều phối theo topic, checklist theo topic của qa-reviewer, `tools:` theo topic; đưa vào hướng dẫn PM, QA của v0.2 (quyết định 20). |
| 18 | Ví dụ kế hoạch test được copy vào mọi đồ án, kể cả repo của công ty, nhưng ghi tên tài khoản GitHub của chủ đồ án mẫu ở khoảng 25 chỗ; vai "QA lead" đã đủ nghĩa. | `topics/web-api-playwright/example-test-plan-web-api-playwright.md:6`, `:201`, `:216-226`, `:280` | Nhỏ | Người dùng quyết: thay bằng "QA lead (chủ đồ án mẫu)", ghi việc đổi ở mục Nguồn của file; URL repo ở `sources-core.md` mục 1 giữ nguyên. |
| 19 | Câu chữ của nguồn ngoài 11 file mà K13 so (P `docs/learning/02`–`11`, kế hoạch, báo cáo tổng kết; các file L) chưa được kiểm; K12 chỉ kiểm mã gốc. Chưa biết có mất ý hay không. | `tools/check-kit.mjs:475-476`; `tools/README.md:65-66`; `BACKLOG.md:47` | Nghi ngờ | Cách kiểm: mở rộng danh sách file của K13 (thêm tham số cho nguồn L), soát tay mẫu khoảng 20 dòng mỗi file. Không thấy mất thì giữ hoãn BL-17; thấy mất thì xếp lại thành Lớn. |

## Câu hỏi mở của cụm 4

### (a) Khung bản đồ thành `docs/qa-kit/README.md`, không copy giữ tên

Đồng ý.

- Đúng quyết định 22: `docs/qa-kit/README.md` là bản đồ sinh lúc mở đồ án.
- Không trùng đích: K17 giả lập thấy khung đi tới đúng một đích (`tools/check-kit.mjs:166`).
- Giữ tên mẫu trong đồ án sẽ để lại hai "bản đồ" và các bước "Cách dùng" chỉ đúng lúc mở đồ án; một sự thật một nơi.
- Điều kiện kèm theo: bản đồ phải được `CLAUDE.md` của đồ án trỏ tới (phát hiện 4), CK-KICKOFF-07 và CK-KICKOFF-09 kiểm bản đã điền; script sinh bản đồ để ở BL-19 là hợp lý.

### (b) Khung "Đọc trước" có nêu bản đồ và `readme-*.md` không (BL-22)

Có, ngay ở v0.1.

- Không nêu thì bản đồ không có đường vào ở đồ án, mục tiêu của quyết định 22 (người mới, AI mới hiểu được thư mục) không đạt.
- Đặt ở ý "Khi cần", không đặt lên đầu, để không tăng lượng đọc bắt buộc mỗi phiên. Câu đề xuất cho ý 6 của khung: "Khi cần: `tooling-<topic>.md`, `guide-*`, `mcp-<topic>.md`, `glossary-*`, `template-*`, `sources-core.md` trong `docs/qa-kit/`; chưa biết file nào ở đâu: bản đồ `docs/qa-kit/README.md`, rồi `readme-*.md` của nhóm cần tra."
- Chép cùng câu vào `AGENTS.md:28` để hai danh sách giống hệt; đóng BL-22.

### (c) `review-completion.md` của một đợt nhiều feature đặt ở đâu

Đặt ở `reviews/` cấp repo của đồ án, cho mọi đợt (kể cả đợt một feature), một luật không rẽ nhánh.

- Hoàn tất là việc của cả đợt: điều kiện vào là mọi feature của đợt đã qua cổng commit (`pipeline-web-api-playwright.md:595`); đặt vào thư mục một feature là gán việc của đợt cho một feature.
- Bảng chạy tiếp là theo feature và dừng ở "feature hoàn tất → bước 9" (`pipeline-web-api-playwright.md:528`); file của đợt nằm trong một feature làm bảng này khó đọc.
- Máy kiểm của code mẫu đã coi `reviews/**` cấp repo là tài liệu của repo (`starter/scripts/check-docs.mjs:4`), không cần sửa script.
- Tên: báo cáo `docs/test-completion-report-<đợt>.md` (hoặc tên đồ án ghi ở `CLAUDE.md`), review `reviews/review-completion-<đợt>.md`; `<đợt>` là ngày `yyyymmdd` hoặc tên đợt.
- Sửa cùng commit: `agents/qa-reviewer.md:269` (ngoại lệ cho `completion`), `pipeline-web-api-playwright.md:597`, `commands/qa-orchestrator.md:194`, CK-CLOSE-05 (`core/kickoff-checklist-core.md:219`), `core/template-test-completion-report-core.md:12`, nút RV của khung bản đồ (`core/template-qa-kit-map-core.md:48`). `reviews/` của đồ án khác `reviews/` của kit (chỉ ở kit, không copy).

## Ngân sách độ dài agent (BL-14)

Đo lại: "đầu" là từ frontmatter tới trước `## Vai trò`; "thân" là từ `## Vai trò` tới trước `## Nguồn`; so với số dòng cả file P (thân bài P còn ít hơn vài dòng frontmatter, nên con số thật cao hơn một chút).

| Agent | Tổng | Đầu | Thân | P | Thân so với P |
|---|---|---|---|---|---|
| healer-playwright | 93 | 26 | 63 | 58 | +9 % |
| test-impl | 109 | 26 | 79 | 78 | +1 % |
| test-design | 162 | 27 | 131 | 120 | +9 % |
| bug-reporter | 167 | 26 | 137 | 122 | +12 % |
| script-gen-playwright | 168 | 27 | 137 | 132 | +4 % |
| executor-playwright | 203 | 27 | 173 | 148 | +17 % |
| qa-reviewer | 302 | 27 | 270 | 241 | +12 % |
| qa-orchestrator | 233 | 10 | 217 | 188 | +15 % |

Ý kiến PM:

- Không cắt. Phần "vượt" gần như toàn bộ là khối đầu bắt buộc của chuẩn agent (`core/doc-standard-core.md` mục 10), giúp agent tự biết đọc gì, ghi gì, tra mã ở đâu; thân bài nằm trong ngân sách +20 %.
- Cắt thân bài lúc này là bỏ câu nguyên văn P hoặc nội dung Khuyến nghị đã nhận, trái quyết định 1 (giữ đủ ý, không cắt nội dung đã chạy thật) và 2.
- Đổi cách đo: K11 so thân bài với thân bài P (bỏ frontmatter của cả hai), ngưỡng +20 %; khối đầu kiểm riêng, tối đa khoảng 30 dòng. Sửa câu ở `core/doc-standard-core.md:227` cho khớp; BL-14 ghi "Đã nhận ở v0.1.0: đổi cách đo".
- Theo dõi: qa-reviewer dài nhất (302 dòng); khi có topic thứ hai thì tách checklist riêng topic ra khỏi agent (phát hiện 17).

## Mở đầu đề xuất

`core/rules-core.md` (khoảng 72 từ, gộp nhãn "Quy tắc riêng topic" vào "Khi trái nhau"):

```markdown
Quy tắc làm việc đúng với mọi kiểu test, hợp nhất từ đồ án đã chạy thật và nguồn ngoài đã kiểm, mỗi quy tắc một mã `C-nn`.

- **Áp dụng cho**: orchestrator, mọi agent, người làm cùng
- **Mã**: `C-01` → `C-46`; lời dặn giữ số gốc 1–12 (mục 2)
- **Hiệu lực**: Bắt buộc hoặc Khuyến nghị (mục 1)
- **Khi trái nhau**: nguồn P → L → O; `rules-<topic>.md` thắng, lý do ghi ở quy tắc topic
```

`core/kickoff-checklist-core.md` (khoảng 62 từ): bỏ nhãn **Nguồn** ở dòng 8; nguồn đã có đủ ở mục `## Nguồn` cuối file (dòng 224–231).

## Xử lý cảnh báo của check-kit

| Cảnh báo | Xử lý | Lý do |
|---|---|---|
| K1: `rules-core.md` 90 từ, `kickoff-checklist-core.md` 87 từ | Sửa | Phát hiện 12 |
| K10: `agents/healer-playwright.md:48`, ô 319 ký tự | Giữ; thêm vào danh sách ô dài được phép của K10 | Ô nguyên văn bảng lỗi của healer bản P, cùng diện hai ô đã được phép |
| K11: 8 agent và lệnh vượt 24–60 % | Giữ; đổi cách đo | Thân bài +1 % đến +17 % (mục "Ngân sách độ dài agent") |
| K14: `classDiagram` ở guide dòng 125 | Giữ; sửa chuẩn | Phát hiện 13 |
| K13: 11 file P, 215/702 dòng | Giữ; không thấy mất chữ | Mẫu soát tay khoảng 30 dòng, xếp 4 nhóm ở bảng dưới |

| Nhóm K13 | Ví dụ đã đối chiếu (P → kit) |
|---|---|
| Có nguyên văn, chỉ thêm tiền tố nhãn khối hoặc mã CK | P `CLAUDE.md:72-78` → PW-01 đến PW-07 (`rules-web-api-playwright.md:22`, `:64`); P `CLAUDE.md:82`, `:112`, `:113`, `:124` → `core/rules-core.md:301`, `:388`, `:395`, `:427`; checklist P `qa-reviewer.md:127-180` → `agents/qa-reviewer.md:188`, `:192` |
| Đổi có chủ đích: tên agent mới, đường dẫn viết chung, "Ví dụ (đồ án mẫu)" | Bảng vai P `ai-agent-workflow.md:72-77` → `pipeline-web-api-playwright.md:166-173`; luật 4, 5 → `core/pipeline-principles-core.md:107-108`; vòng healer P orchestrator → `commands/qa-orchestrator.md:161` |
| Bỏ có chủ đích, lý do đã ghi | Bảng L1–L21 → LC, LPW (`core/lessons-learned-core.md:28`, `:30`, `:32`); "Cấu trúc", "Đọc trước" riêng đồ án mẫu → `core/sources-core.md` mục 4; tác giả cố định → C-37 |
| Ký hiệu thành chữ (quyết định 8, 13) | Báo tiến độ P `CLAUDE.md:91-94` → `core/rules-core.md:316-319`; mức review của P orchestrator → `core/pipeline-principles-core.md` mục 4.2 |

Sáu dòng còn lại của phát hiện 14 (cảnh báo của máy kiểm đồ án trên bản copy): `guide-automation-web-api-playwright.md:1035`, `:1036`; `mcp-web-api-playwright.md:119`; `pipeline-web-api-playwright.md:687`, `:689`; `setup-env-web-api-playwright.md:96`.

## Đã kiểm chứng, đạt (không cần sửa)

- Số mục, dải mã ở nhãn đầu, README thư mục và `CHANGELOG.md` khớp số đếm (K8 0 lỗi); không mã trùng, không mã treo (K6 0 lỗi).
- Mục được trích chéo mở đúng chỗ: `tooling-web-api-playwright.md` mục 5, 6; pipeline mục 3, 5.1, 6.1, 8.2, 9, 10, 11; `setup-env-web-api-playwright.md` mục 4–7; `mcp-web-api-playwright.md` mục 3, 5; kickoff mục 2, 4, 5, 7.
- Mỗi thư mục có README với mục tiêu, bảng file khớp file thật (K16), liên hệ, sơ đồ khi cần; người mới mở `agents/`, `core/`, `topics/web-api-playwright/` hiểu được file nào dẫn tới file nào.
- Bảng resume của pipeline mục 8.2 và của lệnh điều phối cùng thứ tự, cùng mốc hoàn tất sau cổng commit.
- Sơ đồ khớp chữ ở các điểm đã soát (trừ phát hiện 9): luật trước lần chạy chính thức là lục giác, đường bác bug theo nguyên nhân, vòng healer tối đa 2, vòng bài học chỉ vẽ một lần ở `lessons-learned-core.md` mục 3.
- Bản copy giả lập: link trong `docs/qa-kit/` mở được, không có đường dẫn máy hay email (máy kiểm đồ án kiểm số 1, 2, 8 đạt).

## Việc cần làm trước khi đi tiếp

1. Lớn, phát hiện 1: thêm `sources-core.md` mục 6 (quyết định 1–22, 15 mã `F-nn`); lưu bản đã quét của hướng dẫn PM, QA vào `reviews/`. Người làm: agent giữ file chung; người dùng duyệt bản lưu.
2. Lớn, phát hiện 4: sửa khung "Đọc trước" và "Cấu trúc", đồng bộ `AGENTS.md:28`, đóng BL-22. Người làm: agent giữ file chung.
3. Lớn, phát hiện 2: chạy thử copy và 10 câu kiểm hiểu, ghi biên bản vào `reviews/`. Người làm: orchestrator giao một agent mới, chưa đọc kit, chỉ đọc bản copy. Câu hỏi:
   1. Sau HITL #2 bước nào chạy, và trước lần chạy chính thức phải qua luật nào?
   2. Ai được chạy lần chính thức (`--official`); reviewer chạy thử ghi kết quả ra đâu?
   3. Bug mới hay biến thể đánh số thế nào; số BUG chung repo hay riêng feature?
   4. Không tái hiện được một phát hiện của qa-reviewer thì làm gì, báo người dùng mấy ý?
   5. Khi nào chạy review lượt 2; chỉ còn Nhỏ thì ai kiểm, ghi vào đâu?
   6. Bug bị bác ở HITL #3 vì expected sai đi đường nào; healer-playwright có được sửa expected không?
   7. Test bug đã biết có phần đang đúng viết thế nào?
   8. Hệ thống dùng chung: ngân sách request đặt ở đâu, hết ngân sách thì làm gì?
   9. Phiên đứt giữa chừng: chạy tiếp từ bước nào, dựa vào file nào?
   10. Một quy tắc mới nảy ra giữa đồ án: ghi vào đâu, có sửa `docs/qa-kit/` không?
4. Nhỏ, phát hiện 3, 5–18: sửa cùng một đợt (phần lớn một hai dòng mỗi chỗ); chạy `node tools/check-kit.mjs` và `--mermaid`; ghi bảng xử lý cảnh báo. Người làm: agent giữ file chung.
5. Nghi ngờ, phát hiện 19: kiểm theo cách đã ghi, xếp lại mức. Người làm: agent giữ file chung hoặc qa-reviewer.
6. qa-reviewer kiểm lại lượt 2 phần đã sửa (còn Lớn nên phải có lượt 2); PM đọc lại phát hiện 1, 2, 4.
7. `CHANGELOG.md` thêm dòng trỏ hai biên bản soát; người dùng duyệt commit, rồi tag `kit-v0.1.0`.

## Cần người dùng quyết

| Việc | Vì sao | Đề xuất |
|---|---|---|
| Lưu danh sách quyết định và hướng dẫn PM, QA vào kit ở đâu | Kit trích chúng hơn 130 lần; thư mục nháp có thể mất (phát hiện 1) | Tóm tắt một dòng mỗi mục ở `sources-core.md` mục 6 (đi theo bản copy); bản đầy đủ đã quét riêng tư ở `reviews/` (chỉ ở kit) |
| Tên tài khoản trong ví dụ kế hoạch test | Ví dụ được copy vào repo của công ty (phát hiện 18) | Thay bằng vai "QA lead (chủ đồ án mẫu)" |
| Ngân sách độ dài agent (BL-14) | K11 đang báo 8 cảnh báo do cách đo | Không cắt; đổi cách đo sang thân bài |
| Nơi lưu báo cáo và review hoàn tất của đợt | Bước 9 chưa có đường dẫn rõ (phát hiện 11) | `reviews/` cấp repo của đồ án, tên theo đợt (ý (c)) |

## Kết luận

- **Kết luận soát**: Cần sửa. Không có điểm Nghiêm trọng, không phần nào phải làm lại; ba điểm Lớn đều là thiếu ở quản trị, điều hướng và bằng chứng, sửa được trong một đợt nhỏ.
- **Quyết định PM**: chưa đi tiếp. Không tag `kit-v0.1.0` và chưa mở hướng dẫn cho topic v0.2, vì quyết định 19 lấy topic `web-api-playwright` "đã soát xong" làm khuôn. Đi tiếp khi việc 1–3 xong, qa-reviewer kiểm lại lượt 2 đạt và DoD mục 4, 5 đạt.

## Nguồn

- Hướng dẫn hợp nhất v0.1 của PM: mục 1.1–1.4 (file, thứ tự đọc), 2.3 (mã), 4.1 (chuẩn agent, ngân sách độ dài), 5.2 (quy ước sơ đồ), 6.3 (máy kiểm), 6.4 (định nghĩa xong).
- Quyết định chủ kit 1–22 (đặc biệt 1, 2, 7, 12, 19, 20, 22); bàn giao giữa các cụm viết v0.1 (câu hỏi mở của cụm 4).
- PMBOK Guide bản 8, miền Governance, Scope, Risk: https://www.pmi.org/standards/pmbok
