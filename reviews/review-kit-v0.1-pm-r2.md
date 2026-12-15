# Review lượt 2: qa-agent-kit v0.1, góc nhìn quản lý dự án

Biên bản soát lượt 2 cấp dự án: kiểm các bản sửa theo soát PM và lần thử copy, cùng phần cấu trúc mới mà chúng chạm.

- **Ngày · Reviewer**: 2026-12-13 · project-manager
- **Phiên bản soát**: fa0adb6
- **Kết luận**: Cần sửa; PM: đi tiếp sau khi sửa
- **Số phát hiện**: Nghiêm trọng 0, Lớn 1, Nhỏ 6, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: diff `9345509..fa0adb6`; SP-01 → SP-19, ST-01 → ST-20; hướng dẫn PM mục 6.4

## Tóm tắt

- Đợt sửa làm tốt phần lớn: 34/39 điểm đã sửa đúng ý, có bằng chứng ở file; ba điểm Lớn của lượt 1 (SP-01, SP-02, SP-04) đều có chỗ ở trong kit; máy kiểm 0 Lỗi; số liệu `CHANGELOG.md` khớp `--stats`.
- Kết quả: Đã sửa 34, Sửa chưa đủ 4 (SP-02, SP-16, ST-07, ST-13), Chưa sửa 1 (SP-19, hoãn ở BL-17, chấp nhận).
- Một phát hiện Lớn mới (phát hiện 20): luật "khi hai file nói khác nhau" mới thêm ở đợt này nói hai cách về việc sửa file thua; ở đồ án, agent phải đoán giữa "sửa cùng commit" và "không sửa `docs/qa-kit/`".
- Sáu phát hiện Nhỏ, phần lớn một hai dòng: hai lỗ của cờ mới ở check-kit, cách đo K11, tên PW-21, bảng "Tra nhanh", hai câu của CHANGELOG.
- DoD 6.4: mục 1, 2, 6 đạt; mục 3 đạt một phần (chấp nhận hoãn); mục 4, 5, 7 chưa đạt. Chưa tag.

## Phạm vi và cách kiểm

- Đọc `git diff 9345509 fa0adb6` của các file mà SP, ST chạm; `reviews/response-kit-v0.1.md`, `CHANGELOG.md`, `BACKLOG.md`; mở đúng dòng được trích cho từng điểm. Không soát lại cả kit.
- `node tools/check-kit.mjs --verbose`: Lỗi 0, Cảnh báo 2 (K11 ×2).
- `node tools/check-kit.mjs --source-p=<repo P>`: Lỗi 0, Cảnh báo 13 (K11 ×2, K13 ×11: 202 trên 693 dòng của 11 file P "không thấy nguyên văn").
- `node tools/check-kit.mjs --stats`: đếm lại, so với `CHANGELOG.md` (mục "Đã kiểm").
- `--help`, cờ lạ, cờ thiếu giá trị: chạy thử từng cờ.
- Bản copy thật: copy kit theo bảng `core/kickoff-checklist-core.md` mục 2 vào một thư mục nháp ngoài repo (49 file), chạy `--project=<thư mục đó>` và `node scripts/check-docs.mjs` của code mẫu: cả hai 0 Lỗi 0 Cảnh báo. Thử hỏng có chủ đích (xoá một file core, thêm agent lạ, thêm đường dẫn máy, sửa một file kit, để link ra ngoài đồ án) để xem K21 bắt được gì.
- K13: chạy thêm một bản sao của check-kit trong thư mục nháp, chỉ đổi hàm chuẩn hoá (bỏ `[ ]` ở cả hai phía), để đo phần báo nhầm (SP-16).
- Quét riêng tư thư mục `reviews/`: đường dẫn máy, thư mục nháp, email, tên đồ án riêng khác của chủ kit.

## Kết quả kiểm lại: phát hiện của soát PM

| Mã | Mức lượt 1 | Bằng chứng sửa | Kết luận | Ghi chú |
|---|---|---|---|---|
| SP-01 | Lớn | `core/sources-core.md:250` (mục 6, 22 dòng), `:279` (mục 7, 7.1 → 7.3); `tools/check-kit.mjs:668-699` (K19: 22 quyết định, 144 mã); `reviews/decisions-v0.1.md`, `guide-merge-v0.1-pm.md`, `guide-merge-v0.1-qa.md`, `additions-v0.1.md` | Đã sửa | Mục 6 tóm đúng bản lưu ở các số đã đối chiếu (1, 7, 10, 11, 14, 21, 22) |
| SP-02 | Lớn | `reviews/trial-kickoff-v0.1.md:1-8`, `:190-209` (ST-01 → ST-20) | Sửa chưa đủ | Lần thử chạy trên `9345509` và dùng bộ 10 câu riêng: 3 câu của PM không được hỏi (test bug đã biết có phần đúng; ngân sách request của hệ thống dùng chung; quy tắc mới giữa đồ án). Chưa hỏi lại trên bản sửa, trong khi DoD mục 4 ghi "câu sai nào thì sửa tài liệu rồi hỏi lại". Đã tự tra 3 câu thiếu: câu 1 trả lời được ở PW-18 (`rules-web-api-playwright.md:152`); câu 2 có ý nhưng rải ba nơi, bảng "Tra nhanh" không trỏ (phát hiện 25); câu 3 vướng phát hiện 20 |
| SP-03 | Nhỏ | `reviews/response-kit-v0.1.md:121-128` | Đã sửa | K13 chưa có bảng vì bên sửa không chạy `--source-p`; biên bản này bổ sung (mục "Xử lý cảnh báo") |
| SP-04 | Lớn | `core/kickoff-checklist-core.md:132`, `:137`; `AGENTS.md:28`; `BACKLOG.md:58`; bảng "Tra nhanh" `core/template-qa-kit-map-core.md:85-103` | Đã sửa | Câu ý 6 giống hệt ở hai nơi; bản đồ có đường vào từ "Đọc trước" và "Cấu trúc" |
| SP-05 | Nhỏ | `AGENTS.md:42`; `core/kickoff-checklist-core.md:76`; `tools/check-kit.mjs:628-637` | Đã sửa | Hai bảng giống từng dòng (K17 0 Lỗi). Hàm `copyDest` vẫn là nơi thứ ba không so với bảng; K21 trên bản copy thật bắt được khi lệch, chấp nhận |
| SP-06 | Nhỏ | `reviews/README.md:8`, `:19-30` | Đã sửa | Bảng file phải thêm dòng cho biên bản này (mục "Việc cần làm") |
| SP-07 | Nhỏ | `core/sources-core.md:133-135`, `:152` | Đã sửa | |
| SP-08 | Nhỏ | `core/lessons-learned-core.md:18`; `topics/web-api-playwright/lessons-learned-web-api-playwright.md:13`, `:180` | Đã sửa | |
| SP-09 | Nhỏ | `topics/web-api-playwright/pipeline-web-api-playwright.md:78`, `:135` | Đã sửa | |
| SP-10 | Nhỏ | `core/kickoff-checklist-core.md:108`; `pipeline-web-api-playwright.md:205` | Đã sửa | |
| SP-11 | Nhỏ | `agents/qa-reviewer.md:287`; `pipeline-web-api-playwright.md:543`, `:660`; `commands/qa-orchestrator.md:201`; `core/kickoff-checklist-core.md:221`; `core/template-test-completion-report-core.md:12`; `core/template-qa-kit-map-core.md:50`; `core/pipeline-principles-core.md:300` | Đã sửa | Đủ 6 chỗ PM nêu, thêm principles |
| SP-12 | Nhỏ | `core/rules-core.md:3-8`; `core/kickoff-checklist-core.md:3-7`; `core/doc-standard-core.md:28`; `tools/README.md:42` | Đã sửa | K1 0 cảnh báo |
| SP-13 | Nhỏ | `core/doc-standard-core.md:249`; `tools/check-kit.mjs:540-541`; `guide-automation-web-api-playwright.md:125`, `:286`, `:309` | Đã sửa | |
| SP-14 | Nhỏ | `tools/check-kit.mjs:701-719` (K20); bản copy thật: máy kiểm tài liệu của đồ án 0 cảnh báo (lượt 1: 10) | Đã sửa | |
| SP-15 | Nhỏ | `tools/check-kit.mjs:478-495`; `core/doc-standard-core.md:227-229`; `BACKLOG.md:39` | Đã sửa | Thân bài vẫn so với cả file P, không với thân bài P (phát hiện 23) |
| SP-16 | Nhỏ | `tools/check-kit.mjs:512-514` | Sửa chưa đủ | Hàm `pre` bỏ `- [ ] **CK-…**` ở phía kit nhưng không bỏ `[ ]` ở phía P, nên mọi dòng checklist của P bị báo thiếu. Đo lại: chỉ bỏ `[ ]` ở cả hai phía thì P `qa-reviewer.md` từ 72 xuống 34 dòng; tổng cả 11 file mới giảm từ 215 (lượt 1) xuống 202. Sửa: thêm `.replace(/^(\s*[-*]\s+)\[ \]\s+/, '$1')` đầu hàm `pre` |
| SP-17 | Nhỏ | `BACKLOG.md:59` (BL-23) | Đã sửa | Đúng đề xuất (mục BACKLOG) |
| SP-18 | Nhỏ | `topics/web-api-playwright/example-test-plan-web-api-playwright.md` (27 chỗ "QA lead"); tên tài khoản chỉ còn ở `core/sources-core.md:15-16` | Đã sửa | Câu hỏi URL ở mục "Câu hỏi mở của bên sửa" |
| SP-19 | Nghi ngờ | `BACKLOG.md:47` (BL-17) | Chưa sửa | Hoãn có cách kiểm ghi sẵn; Nghi ngờ không chặn tag theo luật lượt 2. Chấp nhận hoãn |

## Kết quả kiểm lại: điểm của lần thử copy

| Mã | Bằng chứng sửa | Kết luận | Ghi chú |
|---|---|---|---|
| ST-01 | `topics/web-api-playwright/starter/scripts/check-docs.mjs:27-28` | Đã sửa | Chạy trên bản copy chưa có `qa-runs/`: in dòng nhắc, exit 0 |
| ST-02 | `tools/check-kit.mjs:4-13`, `:33-40`, `:721-762` | Đã sửa | `--help` in đủ cờ; cờ lạ exit 2; K21 bắt file thiếu, agent thừa, link gãy, đường dẫn máy, file kit bị sửa. Hai lỗ nhỏ: phát hiện 21, 22 |
| ST-03 | `core/sources-core.md:215` | Đã sửa | |
| ST-04 | `topics/web-api-playwright/rules-web-api-playwright.md:193`, `:201` | Đã sửa | Tên PW-21 còn lệch số lần chạy lại (phát hiện 24) |
| ST-05 | `pipeline-web-api-playwright.md:102`, `:454` | Đã sửa | |
| ST-06 | `core/pipeline-principles-core.md:266`; `commands/qa-orchestrator.md:230` | Đã sửa | |
| ST-07 | `pipeline-web-api-playwright.md:512`; `agents/bug-reporter.md:104` | Sửa chưa đủ | "Ai quyết" đã có. Ví dụ ở bug-reporter "biến thể ở trang khác: gộp vào ticket cũ" vẫn kéo ngược câu "khác điểm kiểm → số mới" của pipeline mục 7, đúng chỗ lần thử đã chỉ. Sửa: ví dụ ghi "(cùng chỗ sửa)" hoặc bỏ ví dụ |
| ST-08 | `core/kickoff-checklist-core.md:80`, `:82` | Đã sửa | |
| ST-09 | `core/README.md:82`; `agents/README.md:102`; `commands/README.md:23`; `topics/web-api-playwright/README.md:87`; `starter/README.md:39` | Đã sửa | |
| ST-10 | grep chú thích trỏ file đồ án mẫu trong `starter/`: 0 kết quả | Đã sửa | Phần chạm giá trị cấu hình hoãn ở `BACKLOG.md:46` (BL-16), chấp nhận |
| ST-11 | `core/kickoff-checklist-core.md:86`; `core/template-qa-kit-map-core.md:12` | Đã sửa | |
| ST-12 | `core/kickoff-checklist-core.md:90`, `:108` | Đã sửa | |
| ST-13 | `core/template-qa-kit-map-core.md:85-107`; `core/rules-core.md:20-25` | Sửa chưa đủ | Chỉ mục theo chủ đề đạt; phần "file nào thắng" đạt, nhưng việc phải làm với file thua nói hai cách (phát hiện 20) |
| ST-14 | `core/pipeline-principles-core.md:260`; `commands/qa-orchestrator.md:71` | Đã sửa | Hai khuôn JSON giống từng chữ |
| ST-15 | `core/pipeline-principles-core.md:270`; `pipeline-web-api-playwright.md:542`; `commands/qa-orchestrator.md:207` | Đã sửa | |
| ST-16 | `pipeline-web-api-playwright.md:410` | Đã sửa | |
| ST-17 | `pipeline-web-api-playwright.md:494`; `commands/qa-orchestrator.md:176` | Đã sửa | |
| ST-18 | `agents/bug-reporter.md:62` | Đã sửa | |
| ST-19 | `agents/healer-playwright.md:73` | Đã sửa | |
| ST-20 | `commands/qa-orchestrator.md:155` | Đã sửa | |

## Phát hiện mới

Số nối tiếp lượt 1 (kit trích là `SP-nn`).

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| 20 | Luật "khi hai file nói khác nhau" (ST-13) nói hai cách về file thua. `AGENTS.md:30` và `commands/qa-orchestrator.md:8`: sửa file thua cùng commit, "ở kit và ở đồ án". Bản đồ `core/template-qa-kit-map-core.md:107`: ghi `docs/ai-log.md`, cuối đồ án mới sửa ở kit. `core/rules-core.md:25` ghi cả hai vế mà không nói vế nào ở đâu. `AGENTS.md:128`, `core/lessons-learned-core.md:290`: không sửa `docs/qa-kit/` khi đang làm đồ án. Khi hai file trong `docs/qa-kit/` lệch nhau (vd `rules-core.md` và `pipeline-principles-core.md`), orchestrator theo câu của chính nó sẽ sửa tài liệu kit trong đồ án; K21 sẽ báo "khác bản của kit". C-31 được dẫn làm căn cứ nhưng nói về việc khác (đổi agent thì sửa tài liệu pipeline). Phụ: `tooling-<topic>.md` mục 5 là nơi chốt khuôn CSV (sổ xung đột dòng 30) mà `rules-core.md:25` lại nói `tooling-*` "không đặt luật riêng" | các dòng nêu ở cột trước | Lớn | Một câu ở `rules-core.md` mục 1, chép nguyên vào 3 nơi kia: "Ở repo kit: sửa file thua cùng commit. Ở đồ án: làm theo file thắng, không sửa `docs/qa-kit/`, ghi chỗ lệch vào `docs/ai-log.md`, cuối đồ án đưa về kit; file trong `.claude/` của đồ án sửa theo C-31 và cũng ghi vào ai-log." Bỏ "(C-31)" ở vế sửa file thua. Thêm: "`tooling-<topic>.md` mục khuôn CSV, hợp đồng script đứng cùng nhóm pipeline" |
| 21 | K21 (và máy kiểm tài liệu của code mẫu) không bắt link tương đối ra ngoài đồ án: link được coi là tốt khi file đích có trên máy. Thử: thêm vào bản đồ một link `../../../<thư mục bên cạnh>/README.md`, cả hai máy kiểm 0 Lỗi. Khi kit nằm cạnh đồ án trong cùng thư mục làm việc, link về kit lọt; CK-KICKOFF-10 vẫn phải grep tay | `tools/check-kit.mjs:755-756`; `core/kickoff-checklist-core.md` CK-KICKOFF-10 | Nhỏ | K21 báo Lỗi khi đường dẫn đã chuẩn hoá bắt đầu bằng `../` (ra ngoài gốc đồ án); làm cùng ở kiểm link của `check-docs.mjs` |
| 22 | Cờ thiếu giá trị: `--source-p` không kèm `=<thư mục>` làm script dừng với stack trace; `--project` không kèm giá trị bị bỏ qua im lặng, chạy kiểm cả kit, exit 0 | `tools/check-kit.mjs:31-32`, `:512-523` | Nhỏ | Cờ cần giá trị mà thiếu thì in một dòng lỗi kèm gợi ý `--help`, exit 2 như cờ lạ |
| 23 | K11 so thân bài kit với cả file P (gồm frontmatter), trái đề xuất lượt 1 "so thân bài với thân bài P"; câu ở chuẩn cũng chỉ ghi "bản P". Đo thân với thân: executor-playwright +36 % (máy báo +29 %), qa-orchestrator +25 % (máy báo +22 %). Không đổi kết luận nhận cảnh báo, nhưng con số trong biên bản và BACKLOG đang thấp hơn thật | `tools/check-kit.mjs:479-480`; `core/doc-standard-core.md:228` | Nhỏ | `P_LINES` ghi số dòng thân bài P (từ `##` đầu tiên); câu chuẩn ghi "thân bài bản P". Thêm trần đã duyệt ở v0.1.0 cho hai file (191, 230 dòng) như danh sách ô dài của K10: vượt trần mới cảnh báo |
| 24 | Tên PW-21 và dòng Hiệu lực ghi "lọc nhanh bằng một lần chạy lại", thân quy tắc (sau SQ-C03) ghi chạy lại 2 lần, 2/2 pass mới xét flaky; đúng kiểu lệch mà SQ-C03 bắt | `topics/web-api-playwright/rules-web-api-playwright.md:187`, `:189`, `:201` | Nhỏ | Đổi thành "lọc nhanh bằng chạy lại 2 lần" ở tên và dòng Hiệu lực; tìm cùng cụm ở executor-playwright, pipeline mục 6.1 |
| 25 | Bảng "Tra nhanh" thiếu ba chủ đề nằm trong 10 câu kiểm hiểu của PM: hệ thống dùng chung (ngân sách request, hết ngân sách thì dừng: `core/pipeline-principles-core.md` mục 8, CK-KICKOFF-06, khung kế hoạch test); không tái hiện được phát hiện của qa-reviewer (`pipeline-principles-core.md` mục 5); quy tắc, bài học mới giữa đồ án (`lessons-learned-core.md` mục 3) | `core/template-qa-kit-map-core.md:89-103` | Nhỏ | Thêm ba dòng vào bảng, trỏ đúng các mục trên |
| 26 | `CHANGELOG.md` lệch hai chỗ: danh sách "Đề xuất bổ sung đã nhận" không có ADD-24 (đã nhận ở mục "Sửa sau soát"); dòng DoD ghi "mục 4 đạt sau đợt sửa" trong khi chưa hỏi lại 10 câu trên bản sửa | `CHANGELOG.md:53`, `:70`, `:77` | Nhỏ | Thêm ADD-24 vào dòng 53; dòng 77 ghi trạng thái DoD theo biên bản này, cập nhật lần cuối trước tag |

## Cấu trúc mới đã kiểm

- **`sources-core.md` mục 6**: 22 dòng, mỗi dòng có nội dung, tác động, file chịu ảnh hưởng; đối chiếu 7 dòng với bản lưu `reviews/decisions-v0.1.md`, đúng ý. Mục này đi theo bản copy nên đồ án tra được lý do gốc (câu 10 của lần thử).
- **`sources-core.md` mục 7**: 7.1 (16 mã F, D-1 → D-7, PM-11, PM-13), 7.2 (41 đề xuất), 7.3 (SQ, SP, ST, 71 mã) đều có trạng thái; K19 bắt mã hay số quyết định được trích mà không định nghĩa (0 Lỗi). SP-17 ghi "hoãn (BL-23)" ở 7.3 và "Đã sửa" ở bảng xử lý: không trái, vì đề xuất lượt 1 chính là mở mục BACKLOG.
- **Riêng tư của `reviews/`**: 0 đường dẫn máy, 0 tên thư mục nháp, 0 email; đồ án riêng khác của chủ kit chỉ được nhắc bằng mô tả ("đồ án chatbot đang làm của chủ kit"), không có tên repo. Các đường dẫn `../` trong hai bản lưu hướng dẫn là đường dẫn của bản gom, nằm trong code span, K4 0 Lỗi. Đạt.
- **"Tra nhanh" và thứ tự hiệu lực**: 13 dòng của bảng mở đúng mục (đã mở từng mục của pipeline, principles, tooling, rules). Thứ tự "rules → pipeline → orchestrator → agent, trong nhóm topic thắng core" viết cùng ý ở `AGENTS.md:30`, bản đồ `:29`, `:107`, `rules-core.md:20-25`, khung `CLAUDE.md` `kickoff-checklist-core.md:134`, `pipeline-principles-core.md:6`, `qa-orchestrator.md:8`. Lệch ở vế "làm gì với file thua": phát hiện 20.
- **Bảng copy**: `AGENTS.md` mục 3 và kickoff mục 2 giống từng dòng; ghi rõ 7 agent, orchestrator là lệnh, chỉ lấy phần trong khung bản đồ, code mẫu chỉnh ở bước 0. Bản copy làm theo bảng ra 49 file, đúng số K17 giả lập (48 của lần thử cộng `scripts/lib/run-summary.mjs` mới).
- **K19, K20, K21, `--help`, `--project`**: chạy được, đúng việc mô tả; K21 thử hỏng bắt đủ 5 loại lỗi đã cài. Hai lỗ: phát hiện 21, 22.

### Số liệu `CHANGELOG.md` so với `--stats`

| Mục | `CHANGELOG.md` | `--stats` | Khớp |
|---|---|---|---|
| Quy tắc core / topic | 46 / 38 | 46 / 38 | Có |
| Bài học core / topic | 19 / 15 | 19 / 15 | Có |
| Checklist mở, đóng đồ án | 25 (17 + 8) | 25 (CK-KICKOFF 17, CK-CLOSE 8) | Có |
| Checklist qa-reviewer, số họ | 87, 14 | 87, 14 | Có |
| Từng họ CK (PLAN, REQ, TD, HITL, TI, SG, EXEC, HEAL, DEF, API, RT, FINAL, CR, CI) | 4, 3, 10, 3, 9, 14, 11, 4, 8, 9, 4, 4, 3, 1 | như cột trước | Có |
| Dòng sổ xung đột | 36 | 36 | Có |
| Agent, lệnh điều phối, sơ đồ Mermaid | 7, 1, 18 | 7, 1, 18 | Có |
| Checklist trước đợt sửa | 74 | 87 − 13 mục mới (PLAN 4, RT 4, EXEC-09 → 11, DEF-08, TI-09) | Có |

## Xử lý cảnh báo của check-kit

| Cảnh báo | Xử lý | Lý do |
|---|---|---|
| K11: `agents/executor-playwright.md` thân bài 191 dòng, P 148 (+29 %; thân với thân +36 %) | Nhận ở v0.1.0 | Phần thêm do phát hiện Lớn, Nghiêm trọng đòi và phải nằm trong agent: khuôn `triage.md` duy nhất (quyết định chủ kit 15; SQ-B03), nhãn `labels.json` cho RTM (SQ-A06), tiêu chí flaky (SQ-D02), Phase 0, test tay có công cụ (SQ-C02). Dời khuôn ra file khác trái quyết định 15; cắt câu P trái quyết định 1. Kèm điều kiện: ghi trần đã duyệt (phát hiện 23), xem lại khi tách checklist theo topic (BL-23) |
| K11: `commands/qa-orchestrator.md` thân bài 230 dòng, P 188 (+22 %; thân với thân +25 %) | Nhận ở v0.1.0 | Bảng Resume chép đủ dòng của pipeline mục 8.2 theo luật sửa cùng commit (F-16 nhận một phần, SQ-E04); "Chốt flaky", duyệt một phần HITL #3 do phát hiện Lớn đòi. Hướng giảm ở v0.2: lệnh trỏ bảng của pipeline thay vì chép, đưa vào BL-23 |
| K13: 11 file P, 202/693 dòng | Nhận; không thấy mất chữ | Soát tay khoảng 30 dòng, xếp 6 nhóm ở bảng dưới; nhóm 1 là báo nhầm của máy (SP-16), sửa máy thì còn khoảng 165 dòng |

| Nhóm K13 | Ví dụ đã đối chiếu (P → kit) |
|---|---|
| 1. Báo nhầm: ô `[ ]` của checklist P không được bỏ khi so | P `qa-reviewer.md:146` → `agents/qa-reviewer.md:195` (CK-SG-03); P `:151` → `:200`; P `:160` → `:211`; P `:137` → `:182` |
| 2. Có nguyên văn, thêm "Ví dụ (đồ án mẫu)" hoặc viết chung | P `docs/ai-agent-workflow.md:102` → `core/pipeline-principles-core.md:107`; P `CLAUDE.md:56` → `pipeline-web-api-playwright.md:510`; P `CLAUDE.md:83` → `core/rules-core.md:312` |
| 3. Bỏ có chủ đích, riêng đồ án mẫu | P `CLAUDE.md:36-45` (job CI, biến `RB_*`, tác giả commit) → `core/sources-core.md` mục 4; tên feature của hệ thống mẫu ở P `CLAUDE.md:49-50` |
| 4. Chuyển chỗ, đổi số theo hệ mã mới | P `docs/ai-log.md:13` → `lessons-learned-web-api-playwright.md:19` (LPW-01); bảng L1–L21 P `qa-reviewer.md:219-241` → LC, LPW (`sources-core.md` mục 2.3) |
| 5. Ký hiệu thành chữ (quyết định 8, 13) | Kết luận review P `qa-reviewer.md:203`; báo tiến độ P `CLAUDE.md:91-94` → `core/rules-core.md` C-27 |
| 6. Đổi do soát v0.1, lý do ở mục Nguồn của file | P `healer.md:45` → `agents/healer-playwright.md:73` (ST-19); P `executor.md:61` → PW-21 (SQ-C03); P `bug-reporter.md:86` → C-16 (SQ-C01); P orchestrator `:182-188` → `commands/qa-orchestrator.md` mục Resume `:211` (SQ-E04); P `qa-reviewer.md:171` → CK-DEF-07 (SQ-A01) |

## Định nghĩa xong (hướng dẫn PM mục 6.4)

| # | Mục DoD | Trạng thái | Bằng chứng |
|---|---|---|---|
| 1 | File theo quyết định; không còn `build-spec`, HTML, tiêu đề chia theo nguồn kiểu "Nguồn X1" | Đạt | `git ls-files`: 0 file `build-spec`, 0 file `.html`; tiêu đề kiểu "Nguồn X1" chỉ còn trong câu cấm hay câu lịch sử; K7, K18 0 Lỗi |
| 2 | check-kit không còn Lỗi; mọi cảnh báo K13 soát tay, có lý do | Đạt khi người dùng nhận bảng "Xử lý cảnh báo" của biên bản này | 0 Lỗi; K11, K13 có lý do ở trên |
| 3 | Phủ nguồn K12 100 % | Đạt một phần (chấp nhận hoãn) | Mã gốc đủ (K12 0 Lỗi); phủ tiêu đề mục và nguồn ngoài 11 file ở BL-17 (SP-19) |
| 4 | Chạy thử copy; K4 trên bản copy; agent mới trả lời đúng 10 câu | Chưa đạt | Copy và máy kiểm đạt (K21 0/0, máy kiểm tài liệu của đồ án 0/0 trên bản `fa0adb6`). 10 câu: hỏi trên `9345509`, 7 câu có lệch, đã sửa, chưa hỏi lại; 3 câu của PM chưa hỏi (SP-02) |
| 5 | qa-reviewer Đạt mọi cụm; PM "Đi tiếp" | Chưa đạt | Biên bản lượt 2 của qa-reviewer (`reviews/review-kit-v0.1-qa-r2.md`, chưa commit; chỉ đọc nhãn kết luận để ý kiến PM không bị dẫn): Cần sửa, còn Lớn 4. PM lượt 2: đi tiếp sau khi sửa |
| 6 | CHANGELOG đủ, số bằng script | Đạt, cần chỉnh hai câu | Mọi số khớp `--stats` (bảng trên); phát hiện 26 |
| 7 | Người dùng duyệt commit, tag `kit-v0.1.0` | Chưa | Làm sau cùng |

## Câu hỏi mở của bên sửa

### URL repo P, L có tên tài khoản GitHub của chủ kit

Đề xuất: giữ URL đầy đủ ở file chỉ ở kit; bản đi theo copy ghi tên repo không kèm tài khoản.

- `core/sources-core.md` được copy vào mọi đồ án, kể cả repo của công ty; lý do của SP-18 (vai thay tên tài khoản) áp đúng cho file này, giữ lại thì hai file copy cùng đợt xử lý khác nhau.
- Truy vết không mất: mục 1 ghi "playwright-ai-qa-portfolio, repo công khai của chủ kit, commit `867d71c`; URL ở `CHANGELOG.md` mục Nguồn bài học (chỉ ở kit)". Người cần mở repo vẫn tìm được bằng tên repo và commit.
- Việc phải sửa cùng: K5 hoặc K21 thêm kiểm "tên tài khoản của chủ kit không có trong file đi theo copy" để không tái phát.
- Cần chủ kit biết thêm: tên một thư mục của repo L (thư mục bổ sung, tên có chứa tên chủ kit) được trích khoảng 50 lần trong các file đi theo copy (rules, pipeline, tooling, sources, agent). Đổi chỗ này tốn hơn (cần một bí danh định nghĩa ở mục 1); PM đề xuất giữ ở v0.1.0, ghi vào BACKLOG, trừ khi chủ kit muốn đồ án công ty không có tên này.
- Nếu người dùng chỉ dùng kit cho đồ án cá nhân công khai, giữ nguyên URL cũng chấp nhận được; khi đó ghi lý do vào `sources-core.md` mục 5.

### Hai cảnh báo K11

Nhận ở v0.1.0, không chuyển thân bài ở v0.1.1 (lý do ở mục "Xử lý cảnh báo"). Chuyển một phần sang pipeline, tooling chỉ đáng làm khi có topic thứ hai và lệnh điều phối tách theo topic (BL-23).

### Hỏi lại 10 câu bằng một agent mới

Có, trước tag. DoD mục 4 đòi hỏi lại sau khi sửa; lần thử cũ thấy lệch ở 7/10 câu và đợt sửa chạm đúng các chỗ đó, chỉ một người đọc độc lập mới xác nhận được chúng đã dễ hiểu. Bộ câu: 10 câu của PM ở biên bản lượt 1 mục "Việc cần làm" ý 3 (gồm 3 câu chưa hỏi), chạy sau khi sửa phát hiện 20. Cỡ việc: một lượt agent cỡ lần thử cũ; người dùng duyệt chi phí trước khi chạy.

## Việc cần làm trước khi đi tiếp

1. Lớn, phát hiện 20: một câu về file thua ở `rules-core.md` mục 1, chép vào `AGENTS.md:30`, `commands/qa-orchestrator.md:8`, bản đồ `:107`. Người làm: agent giữ file chung. PM kiểm lại riêng điểm này (luật lượt 2: còn Lớn).
2. Nhỏ, sửa cùng đợt (mỗi chỗ một hai dòng): SP-16 (một regex), ST-07 (ví dụ của bug-reporter), phát hiện 21 → 26. Chạy lại `node tools/check-kit.mjs`, `--source-p`, `--mermaid`. Người làm: agent giữ file chung.
3. `reviews/README.md`: thêm dòng cho biên bản này và biên bản lượt 2 của qa-reviewer (K16 đang báo 2 Lỗi tới khi có dòng). Người làm: agent giữ file chung.
4. Hỏi lại 10 câu kiểm hiểu bằng agent mới trên bản copy của bản sửa; câu sai thì sửa rồi hỏi lại. Người làm: orchestrator, sau khi người dùng duyệt chi phí.
5. Sửa theo biên bản lượt 2 của qa-reviewer (còn Lớn), kiểm lại phần sửa tới khi Đạt.
6. `CHANGELOG.md` ghi trạng thái DoD cuối; người dùng duyệt commit, rồi tag `kit-v0.1.0`.

## Cần người dùng quyết

| Việc | Vì sao | Đề xuất |
|---|---|---|
| Tên tài khoản trong URL repo P, L | File đi theo copy vào repo công ty (mục "Câu hỏi mở") | Bản copy ghi tên repo, URL đầy đủ chỉ ở kit; tên thư mục của repo L giữ ở v0.1.0 |
| Hỏi lại 10 câu trước tag | DoD mục 4 đòi; tốn một lượt agent | Có, sau khi sửa phát hiện 20 |
| Nhận hai cảnh báo K11 | Thân bài vượt +20 % do phát hiện đòi | Nhận, kèm trần đã duyệt trong K11 |

## Kết luận

- **Kết luận soát**: Cần sửa. Đợt sửa đạt 34/39 điểm, không điểm nào phải làm lại; một điểm Lớn mới ở luật hiệu lực vừa thêm, sửa bằng một câu chép vào 4 nơi.
- **Quyết định PM**: đi tiếp sau khi sửa; chưa "Đi tiếp". Chưa tag `kit-v0.1.0`. Đi tiếp khi: phát hiện 20 đã sửa và PM kiểm lại đạt; 10 câu kiểm hiểu hỏi lại đạt (hoặc người dùng chọn bỏ qua, ghi lý do ở `CHANGELOG.md`); các điểm Lớn của qa-reviewer lượt 2 đã sửa, kiểm lại Đạt; người dùng duyệt commit. Các điểm Nhỏ nên sửa cùng đợt nhưng không chặn tag.

## Nguồn

- Soát PM lượt 1: `reviews/review-kit-v0.1-pm.md`; bảng xử lý: `reviews/response-kit-v0.1.md`; lần thử: `reviews/trial-kickoff-v0.1.md`.
- Hướng dẫn hợp nhất v0.1 của PM mục 6.4 (bản lưu `reviews/guide-merge-v0.1-pm.md`); quyết định chủ kit 1, 7, 8, 13, 15 (`core/sources-core.md` mục 6).
- PMBOK Guide bản 8, miền Governance, Stakeholders, Risk: https://www.pmi.org/standards/pmbok
