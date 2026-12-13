# Hướng dẫn hợp nhất v0.1 của qa-reviewer (bản lưu)

Bản lưu hướng dẫn hợp nhất kit v0.1 từ góc nhìn quy trình kiểm thử, kèm phát hiện F-01 → F-42 trên bản gom.

- **Ngày**: 2026-12-11
- **Mã phát hiện**: `F-nn` (mục 6), `D-n` (mục 4.2); mã được kit trích định nghĩa ở `core/sources-core.md` mục 7
- **Đổi khi lưu**: tên file, tên đồ án riêng thành mô tả, ký hiệu mức thành chữ
- **Chỉ ở kit**: không copy sang đồ án

## Bản gốc: Hướng dẫn hợp nhất qa-agent-kit từ góc nhìn QA (quy trình kiểm thử)

File này hướng dẫn cách viết lại các file và sơ đồ của qa-agent-kit thành một bản hợp nhất, xét từ góc nhìn quy trình kiểm thử, và liệt kê chỗ thiếu, chỗ mâu thuẫn trong bản gom hiện tại.

- **Phạm vi soát**: `qa-agent-kit/` (28 file md/html, chưa có commit), đối chiếu `playwright-ai-qa-portfolio`, `learn-ai-automation-test`, repo tham khảo anhdang28, `additions-v0.1.md`
- **Vai soát**: qa-reviewer (QC Lead, ISTQB CTFL), chỉ đọc, chỉ ghi file này
- **Nguồn chuẩn đã tự đọc**: ISTQB CTFL v4.0.1 (PDF tải từ istqb.org, trang 17–20, 30, 35–36, 44, 49, 54–57); playwright.dev/docs/test-agents
- **Số phát hiện**: Nghiêm trọng 3 · Lớn 22 · Nhỏ 14 · Nghi ngờ 3 (mục 6); soát 41 mục đề xuất (mục 7)
- **Ngày**: 2026-12-11

## Quy ước

- `file:dòng` không có tiền tố là đường dẫn trong `qa-agent-kit/`. `portfolio/…`, `learn/…` là hai repo nguồn trong thư mục làm việc của chủ kit.
- "A" = playwright-ai-qa-portfolio (ưu tiên 1), "B" = learn-ai-automation-test (ưu tiên 2), "C" = anhdang28 (ưu tiên 3), "D" = nguồn uy tín (ưu tiên 4).
- Mức: Nghiêm trọng agent mới đọc kit sẽ làm sai phép đo hoặc không truy được quy tắc; Lớn sai sự thật, thiếu bước, hoặc mâu thuẫn bước sau phải đoán; Nhỏ trình bày, quy ước; Nghi ngờ nghi ngờ, cần chủ kit quyết.
- Câu ISTQB trong file này đều đã đọc trực tiếp trong PDF CTFL v4.0.1; không có câu ISTQB nào lấy từ trí nhớ. ISO/IEC/IEEE 29119-3: chưa đọc bản chuẩn, chỉ dùng câu CTFL 5.3.2 và 5.5 nhắc tới chuẩn này.

## 1. Bản đồ phủ quy trình kiểm thử ISTQB

Căn cứ: CTFL v4.0.1 mục 1.4.1 (trang 18–19) liệt kê 7 nhóm hoạt động; mục 1.4.3 (trang 20) liệt kê testware của từng nhóm; mục 1.4.4 (trang 20) về truy vết; 3.2.2 (trang 35–36) về quy trình review; 5.1.3 (trang 49) tiêu chí vào / ra; 5.3.2 (trang 54–55) báo cáo; 5.5 (trang 56–57) quản lý lỗi.

### 1.1 Hoạt động và testware

| Hoạt động (CTFL 1.4.1) | Testware theo CTFL 1.4.3 | Kit đang có (file:dòng) | Thiếu | Đề xuất |
|---|---|---|---|---|
| Lập kế hoạch | test plan, lịch, sổ rủi ro, tiêu chí vào và ra | Chỉ có ví dụ `example-test-plan-…md` (mục 3 rủi ro, mục 7 tiêu chí: dòng 142–177); `setup-env-…md`; bước 0 trong `pipeline-…md:185–186` chỉ là dựng dự án | Không có mẫu test plan trống, không có bước lập kế hoạch trong pipeline, không có người duyệt kế hoạch | Thêm `template-test-plan-core.md` (rút khung từ ví dụ, bỏ số liệu đồ án cũ) và bước 0b "Kế hoạch" có gate người duyệt (ví dụ RACI dòng 197–225 đã ghi người duyệt là A) |
| Giám sát và điều khiển | báo cáo tiến độ, chỉ thị điều khiển, thông tin rủi ro | Báo tiến độ 4 phần `rules-core.md:82–91` và R30 `:148`; `.qa-state.json` `pipeline-principles-core.md:69–77`; tiêu chí tạm dừng ở ví dụ kế hoạch dòng 170–177 | Không có danh mục chỉ số theo CTFL 5.3.1; chỉ thị điều khiển (quyết định của người) rải ở `q-and-a.md`, `ai-log.md`; tiêu chí tạm dừng chỉ nằm trong ví dụ | Đưa tiêu chí tạm dừng / chạy lại vào `pipeline-principles-core.md`; nêu rõ nơi ghi chỉ thị điều khiển (quyết định cấp feature: `q-and-a.md`; cấp dự án: `ai-log.md`, như ví dụ kế hoạch dòng 238) |
| Phân tích | điều kiện test có ưu tiên (vd AC), báo cáo lỗi của test basis | test-design: `spec-review.md`, `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `improvements.md` (`pipeline-…md:191–197`) | Ưu tiên viewpoint chưa gắn mức rủi ro; khám phá không có charter | Cột `priority` của viewpoint giải thích bằng rủi ro (qa-reviewer 3.6 `agents/qa-reviewer.md:100–103` đã yêu cầu cho TC); thêm charter (ADD-34, TPL-02) |
| Thiết kế | test case có ưu tiên, charter, coverage item, yêu cầu dữ liệu test, yêu cầu môi trường | test-impl: `test-cases.csv`, `test-data.md`; kỹ thuật `agents/test-impl.md:31–37` | Coverage item không được đếm thành số (qa-reviewer `:88` nói "đo độ phủ theo kỹ thuật" nhưng không file nào ghi) | Thêm mục "Độ phủ theo kỹ thuật" trong `test-data.md` hoặc cuối `test-cases.csv`: số phân vùng / biên / tổ hợp / chuyển trạng thái có TC trên tổng số |
| Hiện thực | thủ tục test, script, suite, dữ liệu, lịch chạy, phần tử môi trường (stub…) | script-gen: Page Object, spec, `tests/data`, fixture; `starter/`; tag `@smoke`, `@full` | Lịch chạy chỉ ngầm qua tag; xác nhận môi trường chỉ có ở bước 0 | Ghi "lịch chạy" (thứ tự nhóm tag, ngân sách request) trong test plan; executor kiểm điều kiện vào trước mỗi lần chạy chính thức (ADD-26) |
| Thực thi | log test, báo cáo lỗi | executor (`run-results/*.json`, `triage.md`, `evidence/`), healer, bug-reporter (`defects.md`) | Không có nhãn cho lỗi môi trường; lần chạy không ghi commit SHA | ADD-24, ADD-27 |
| Hoàn tất | báo cáo hoàn tất, việc cải tiến, bài học, yêu cầu thay đổi | RTM `orchestrator:177–184`, review cuối, gate commit; bài học về kit `AGENTS.md:48–53` | Không có bước hoàn tất, không có báo cáo hoàn tất, không có danh sách bug chưa sửa thành backlog, không có việc đưa môi trường về trạng thái thỏa thuận | Thêm bước "[8] Hoàn tất" (ADD-07) và mẫu báo cáo (TPL-01); `test-summary-report.md` của A là bản mẫu đã dùng thật (`portfolio/docs/test-summary-report.md`, 8 mục) |

### 1.2 Hoạt động xuyên suốt

| Chủ đề | CTFL | Kit đang có | Đánh giá |
|---|---|---|---|
| Truy vết | 1.4.4: truy vết giữa test basis, testware, kết quả, lỗi | RTM `AC → TVP → TC → kết quả → bug` (`commands/qa-orchestrator.md:178`) | Tốt; thiếu chiều Requirement (B có `linked_req`, `learn/.claude/agents/test-impl.md:45`), chấp nhận được vì mỗi feature một requirement |
| Review (kiểm thử tĩnh) | 3.2.2: lập kế hoạch, khởi động, review cá nhân, trao đổi và phân tích, sửa và báo cáo | `agents/qa-reviewer.md:44–54` (6 bước), mục 6b trao đổi `:191–198`, lượt 2 | Đủ ý; bước "trao đổi và phân tích" của ISTQB yêu cầu mỗi bất thường có trạng thái, chủ, hành động: kit có bảng "Xử lý sau review" nhưng chưa có cột chủ và trạng thái chuẩn |
| Quản lý lỗi | 5.5: luồng từ phát hiện tới đóng, quy tắc phân loại, trường của báo cáo lỗi | bug-reporter; tiêu chí severity / priority chỉ ở ví dụ kế hoạch §5.1 (dòng 104–125) | Tiêu chí phân loại phải lên core (phát hiện F-38) |
| Tiêu chí vào / ra | 5.1.3: tiêu chí vào (tài nguyên, testware, chất lượng ban đầu như smoke pass), tiêu chí ra (độ đo kỹ lưỡng và tiêu chí có / không); hết thời gian hay ngân sách cũng là tiêu chí ra hợp lệ nếu người liên quan chấp nhận rủi ro | Ví dụ kế hoạch §7; DoD `pipeline-…md:245–253` | Hai chỗ lệch nhau (F-12, F-13); mỗi bước pipeline chưa có tiêu chí vào riêng |
| Báo cáo | 5.3.2: báo cáo tiến độ (kỳ, tiến độ, trở ngại, chỉ số, rủi ro mới, việc kỳ sau) và báo cáo hoàn tất (tóm tắt, đánh giá theo mục tiêu và tiêu chí ra, sai lệch kế hoạch, trở ngại, chỉ số, rủi ro và lỗi chưa xử lý, bài học) | Báo tiến độ 4 phần trong chat; báo cáo hoàn tất không có | Báo tiến độ 4 phần thiếu "trở ngại" và "rủi ro mới": thêm vào mục "Cần người dùng quyết" hoặc thành dòng riêng |

## 2. Cách viết bản hợp nhất cho từng file quy tắc, pipeline, bài học

### 2.1 Nguyên tắc chung

1. Bỏ cấu trúc "Nguồn A1 / A2 / B1 / Nguồn bổ sung". Thân file nhóm theo chủ đề; nguồn ghi ở từng quy tắc.
2. Mỗi ý chỉ xuất hiện một lần trong toàn kit. Chỗ khác chỉ trích mã (`xem C-12`), không chép lại câu.
3. Khi hai nguồn trùng ý: giữ câu của nguồn ưu tiên cao hơn, bổ sung chi tiết của nguồn thấp hơn nếu không trái; ghi cả hai vào dòng Nguồn.
4. Khi trái nhau: nguồn ưu tiên cao thắng; ghi phần bị loại vào mục cuối file `## Quyết định hợp nhất` (mã, hai bên kèm file:dòng, bên thắng, lý do). Mục này cho người sau biết đã cân nhắc.
5. Chi tiết riêng của đồ án cũ (SauceDemo, RB-101, BUG-61, `data-test`, `RB_*`, tên người) chỉ còn trong dòng "Vì sao" làm ví dụ, không nằm trong câu quy tắc.
6. Mỗi quy tắc có trạng thái kiểm chứng: `đã dùng thật` (A hoặc B) hoặc `chưa dùng thật` (C, D). Lý do: `README.md:44` đặt nguyên tắc "chỉ đưa vào kit thứ đã dùng thật"; bổ sung từ C, D phải được đánh dấu để không làm sai nguyên tắc đó (F-30).

### 2.2 Hệ mã

`AGENTS.md:12` và `CHANGELOG.md:10–11` đã công bố `C-xx`, `LC-xx`, `PW-xx`, `LPW-xx`, nhưng chưa file nào dùng (F-01). Đề xuất dùng đúng hệ mã đã công bố, thêm mã cho checklist:

| Loại | Mã | Ví dụ |
|---|---|---|
| Quy tắc core | `C-nn` | `C-07` |
| Quy tắc topic | `PW-nn` (tiền tố theo topic) | `PW-03` |
| Bài học core / topic | `LC-nn` / `LPW-nn` | `LC-05` |
| Mục checklist của qa-reviewer | `CK-<bước>-nn` | `CK-EXEC-04` |
| Phát hiện review | giữ quy ước của A | `review-executor.md` mục A, dòng 3 |

- Không đổi số khi sửa (đúng `CLAUDE.md:11` của kit).
- Mỗi quy tắc có dòng "Mã cũ" (R7, lời dặn 4, ai-log #14, qa-reviewer L15) để đồ án cũ còn tra được.
- Bỏ hệ `L1–L21` trong `agents/qa-reviewer.md:225–250`: các dòng này là bài học, chuyển về `lessons-learned-*.md`; checklist trích mã `LC` / `LPW`. Lý do: hiện "L18" (cổng `gateThenFail`) và "#18" của ai-log (mong đợi hẹp hơn Q&A) là hai chuyện khác nhau nhưng cùng số.

### 2.3 Khung một quy tắc

```markdown
### C-07: Mỗi test phải fail được
- **Quy tắc**: trước khi giao, cố tình làm sai một lần (đổi URL, đổi expected, chặn request) và thấy test đỏ đúng assertion.
- **Vì sao**: test seed rỗng vẫn pass, CI xanh giả (LPW-03); lớp CSS luôn có sẵn làm bước kiểm luôn đúng (LPW-08).
- **Kiểm bằng**: reviewer `CK-CODE-09`; máy: chưa có.
- **Áp dụng**: script-gen, healer, qa-reviewer.
- **Nguồn**: A `docs/learning/00-loi-dan…` lời dặn 4; B `yeu-cau-build-he-thong-qa.md` R3. Mã cũ: lời dặn 4, R3. Trạng thái: đã dùng thật.
```

- "Kiểm bằng" bắt buộc có một trong ba: máy (lệnh, script), reviewer (mã checklist), người (gate nào). Quy tắc không kiểm được thì ghi "chưa có cách kiểm" để thành backlog.
- "Vì sao" trỏ mã bài học khi quy tắc sinh ra từ sự cố.

### 2.4 `core/rules-core.md`

Nhóm đề xuất (mỗi nhóm một mục `##`):

1. Tư duy và phạm vi test: lời dặn 1–3 (`rules-core.md:17–26`), 11.
2. Kiểm chứng và bằng chứng: R1, R3, R4, R5, R8, R9, R11, R12; ADD-04.
3. Oracle và kết quả mong đợi: lời dặn 4, mong đợi lấy từ AC / Q&A nguyên văn (bài học #18), oracle có đối chứng (L15).
4. Kết quả và số liệu: R10, ADD-03, "thống kê bằng script" (`rules-e2e…md:101`).
5. Quản lý lỗi: lời dặn 9, 10; bảng tiêu chí severity / priority chuyển từ ví dụ kế hoạch §5.1 (F-38).
6. Review và xử lý phát hiện: R11, R12, R16, R29 (gộp với `rules-core.md:73–80`).
7. Giao tiếp và HITL: R13, R14, R15, R17, R30 (gộp với `:82–91`).
8. Tài liệu: R31 (gộp `:93–102`), chuyển chi tiết sang `doc-standard-core.md`.
9. Git, bảo mật, riêng tư: R24–R28 (gộp `:104–117`), ADD-05.
10. Làm việc với AI agent: lời dặn 11, 12; ADD-09 (nếu PM nhận).

Chuyển sang `rules-e2e-api-playwright.md`: lời dặn 5, 6 (`rules-core.md:33–40`), R2, R6 (`:127`, `:131`), phần lệnh Playwright của R5.

Mâu thuẫn và trùng trong file hiện tại:

| # | Bên 1 | Bên 2 | Thắng | Lý do |
|---|---|---|---|---|
| R-1 | Thứ tự locator "role → label → test id → CSS, không XPath **dài**" `rules-core.md:39` | "role → label/placeholder → test id (`data-test`) → CSS, **không** XPath, không `.nth()` cố định" `rules-e2e…md:73`, R18 `:88` | Bản topic (A `CLAUDE.md`, khớp B R18) | Chặt hơn và đã dùng thật; bỏ `data-test` (riêng SauceDemo) khỏi câu quy tắc |
| R-2 | Hỏi trước **mỗi** commit và push `rules-core.md:105`, R24 `:154` | "Commit theo nhóm việc, hỏi một lần cho cả nhóm" `rules-e2e…md:104` | Không trái nếu viết rõ: một lần hỏi liệt kê đủ mọi commit của nhóm | Gộp thành một câu |
| R-3 | Review: "chỉ ghi ✅ khi mọi chỗ liên quan đã sửa" `rules-core.md:74`, vòng lượt 2 "tới khi ✅" `pipeline-principles-core.md:47` | R16 "sửa cái chặn việc và sai sự thật, còn lại backlog" `rules-core.md:145`, `pipeline-…md:241` | Cả hai, khi thêm trạng thái thứ ba | Bảng "Xử lý sau review" có 3 trạng thái: Đã sửa ✅ / Một phần / Backlog (người dùng duyệt, có mục theo dõi); Backlog không tính là ✅ (F-17) |
| R-4 | Trùng nội dung: `:73–80` ≈ R29 `:147`; `:82–91` ≈ R30 `:148`; `:93–102` ≈ R31 `:149`; `:104–117` ≈ R24–R26 `:154–156` | | Giữ một bản, câu của A | Trùng là lỗi bảo trì: sửa một chỗ quên chỗ kia |

### 2.5 `core/pipeline-principles-core.md`

Nhóm đề xuất:

1. Vai và quyền (RACI): rút từ ví dụ kế hoạch §9 (dòng 197–225), thay tên người bằng "người duyệt".
2. Cổng HITL: bảng `Gate | Sau bước | Người nhận gì | Người quyết | Lựa chọn | Ghi vào đâu | Không được làm` (khung từ `pipeline-principles-core.md:15–20` và ví dụ kế hoạch §10 dòng 228–232).
3. Cổng máy: `check:docs`, typecheck, lint chạy trước review (`:27–29`).
4. Vòng review: lượt 1, làm lại (tối đa 1), lượt 2 (chỉ khi còn Nghiêm trọng / Lớn), tự kiểm của orchestrator, giới hạn và lối thoát khi vượt (F-18).
5. Lần chạy chính thức và chạy thử: `:30`, `:50`.
6. Tuần tự, song song, thư mục nháp: `:35`, `:48–49`.
7. Trạng thái và chạy tiếp (state, resume).
8. Tiêu chí tạm dừng và chạy lại (từ ví dụ kế hoạch dòng 170–177).
9. Hoàn tất và đưa bài học về kit (ADD-07, `AGENTS.md:48–53`).

Phần riêng Playwright (`npm run …`, `test.fail()`, `gateThenFail()`, đường dẫn spec trong Resume `:86`) chuyển về file pipeline của topic; core chỉ nói "lệnh máy kiểm của topic".

Mâu thuẫn:

| # | Bên 1 (A) | Bên 2 (B) | Thắng |
|---|---|---|---|
| P-1 | 3 HITL bắt buộc, không có chế độ bỏ qua (`pipeline-principles-core.md:15–20`, orchestrator không có cờ bỏ qua) | "HITL #2 có thể skip với approve-all mode" `pipeline-principles-core.md:98` | A: HITL #2 là chỗ duy nhất người duyệt phạm vi trước khi đầu tư automation (B tự ghi lý do này ở `learn/.claude/commands/qa-orchestrator.md:122`) |
| P-2 | Nội dung §5 luật vận hành `:26–36` | Trùng gần hết A2 `:42–65` | Gộp một bản |
| P-3 | HITL #3 từ chối → healer (`:19`, orchestrator `:159`) | B: từ chối = "loại bỏ false positive" (`learn/.claude/commands/qa-orchestrator.md:192`) | Không bên nào đủ: xem F-06, cần tách theo nguyên nhân |

### 2.6 `topics/e2e-api-playwright/pipeline-e2e-api-playwright.md`

Viết mỗi bước thành một "thẻ bước" cùng khung, để bảng, sơ đồ và orchestrator đối chiếu được từng ô:

| Trường | Nội dung |
|---|---|
| Bước / mã | số thống nhất toàn kit (F-15) |
| Hoạt động ISTQB | theo CTFL 1.4.1 |
| Agent | tên trong `agents/` |
| Điều kiện vào | file phải có, gate trước đã đóng |
| Đầu vào | file |
| Đầu ra (testware) | file, kèm khung mẫu nếu có |
| Máy kiểm | lệnh, phải 0 lỗi |
| Review | checklist `CK-…` |
| Gate | HITL nào, người quyết |
| Vòng lặp | về đâu, tối đa bao nhiêu lần, vượt thì làm gì |
| Điều kiện xong | đo được |

Sau các thẻ bước: "Điều kiện xong của feature" chia 2 nhóm như ví dụ kế hoạch §7 (hoàn tất quy trình / sẵn sàng phát hành), thay cho checklist B `pipeline-…md:245–253`.

Mâu thuẫn trong file hiện tại (A thắng ở mọi dòng):

| # | A | B | Ghi chú |
|---|---|---|---|
| PW-a | Lần chạy chính thức `test:run -- <feature> --official` (`commands/qa-orchestrator.md:139`); script từ chối khi thiếu cờ (`pipeline-principles-core.md:30`) | `npm run test:run -- <feature>` không cờ, và `npx playwright test … --repeat-each=2` (`pipeline-…md:221–222`) | Lệnh B sẽ bị script từ chối; đo ổn định dùng `test:stability` (`rules-e2e…md:25`) |
| PW-b | Tái hiện độc lập do bug-reporter làm **sau** HITL #3 (`pipeline-…md:48`, orchestrator `:162–173`) | Tái hiện bằng tay **trước** HITL #3 trong bước executor (`pipeline-…md:227`) | Bỏ dòng B |
| PW-c | Thứ tự [6] bug-reporter, [7] RTM (`pipeline-…md:48–51`) | Bước 5 bug report, 6 RTM, 7 review cuối (`:231`, `:237`, `:240`) | Xem F-15 |
| PW-d | `test-cases.csv` 16 cột có `screen` (`agents/test-impl.md:41`) | "15 cột", không `screen` (`pipeline-…md:203`) | Xem F-02 |
| PW-e | Báo cáo kết quả: bug đã biết là Failed (R10 `rules-core.md:135`; báo cáo tổng kết của A ghi "Passed 142 · known-bug fail 89") | DoD "Toàn bộ test chạy pass (bug đã biết dùng `test.fail()`)" `pipeline-…md:248` | Viết lại: "mọi TC automatable có kết quả Passed, hoặc Failed kèm bug đã duyệt" (đúng câu ví dụ kế hoạch dòng 152) |
| PW-f | Bài học đưa về kit cuối đồ án, không sửa kit khi đang làm (`AGENTS.md:50–58`) | "Quy tắc mới thì bổ sung vào mục 3 của file này" `pipeline-…md:253` | Bỏ câu B |
| PW-g | Tuần tự, script-gen chỉ chạy sau HITL #2 (`commands/qa-orchestrator.md:131`) | "Trong lúc chờ HITL, chuẩn bị Page Object" `rules-e2e…md:102` | Cho phép chuẩn bị ở thư mục nháp, không ghi vào `tests/` trước HITL #2 |

`build-spec-e2e-api-playwright.md` chép lại nguyên `rules-core` B1, pipeline B1, `setup-env`, `tooling` (mục 3, 5, 0–2, 4–7 của file gốc). Sau khi hợp nhất, file này không còn nội dung riêng: bỏ, hoặc giữ làm "lịch sử nguồn" ngoài thư mục copy sang đồ án.

### 2.7 `rules-e2e-api-playwright.md`

Nhóm đề xuất: lệnh và loại lần chạy; đặt tên feature và đánh số; bug đã biết (`test.fail()`, cổng `CORRECT`); locator và chờ; dữ liệu và bí mật; API và hệ thống dùng chung (ngân sách request, khớp chủ, teardown); CI.

- Tách "giá trị của đồ án cũ" khỏi quy tắc: `BUG-61` là số trống tiếp theo (`:57`), email trong lệnh gộp PR (`:46`), `RB_BAD_LOGIN_RESET` (`:41`): đưa vào `setup-env` thành ô người dùng điền.
- Mục "Tối ưu thời gian" của B (`:95–104`) trỏ "mục 2", "mục 5" của file gốc: viết lại thành câu tự đứng được.

### 2.8 `lessons-learned-core.md` và `lessons-learned-<topic>.md`

Khung một bài học:

```markdown
### LC-05: Mong đợi hẹp hơn câu trả lời đã duyệt
- **Chuyện xảy ra**: …
- **Phát hiện bởi**: qa-reviewer (review-defects D1) / máy / người dùng
- **Xử lý**: …
- **Bài học**: …
- **Thành quy tắc**: C-11, CK-DEF-03
- **Nguồn**: A ai-log #18; qa-reviewer L20. Loại: sự cố thật
```

- Mỗi bài học trỏ tới quy tắc hoặc mục checklist đã sinh ra từ nó; bài học chưa thành quy tắc thì ghi "chưa".
- Gộp các cặp trùng giữa ai-log và `agents/qa-reviewer.md` mục 8: #8 ≈ L1, L7; #9 ≈ L2, L3; #10 ≈ L4, L5; #13 ≈ L12; #14 ≈ L15; #16 ≈ L19; #18 và #19 ≈ L20; #22 ≈ L21. Các dòng L chỉ có ở qa-reviewer (L6, L8–L11, L13, L14, L16–L18) thành bài học mới.
- Chuyển về topic: ai-log #12 (`pageerror` của Playwright, `lessons-learned-core.md:19`, `:48`), #23 (phiên bản ESLint, `:26`, `:112`). Phần chung của #23 ("quy tắc an toàn chuỗi cung ứng có thể xung đột, ghi lý do ngoại lệ") giữ ở core dưới dạng một câu.
- Đề xuất từ nguồn ngoài (ADD-12, 13, 14) không phải sự cố: đưa vào quy tắc hoặc checklist, không đưa vào bài học (xem mục 7).

### 2.9 `glossary-core.md` và `doc-standard-core.md`

- Glossary: core giữ nhóm Quy trình QA, Kỹ thuật thiết kế, Bug, AI agent; nhóm "Automation và Playwright", "API", "Git và CI" chuyển về topic. Định nghĩa phải khớp ISTQB (F-34).
- Doc-standard: tiêu đề và nhãn mở đầu còn của đồ án (`doc-standard-core.md:1`, `:5–7`); bảng mẫu theo loại file (`:59–71`) là nguồn tốt cho mục 5 (mẫu testware), nên tách thành các file mẫu.

## 3. Agent

### 3.1 Nội dung bản B hoặc ý tưởng C mà bản A chưa có

Bản trong kit là bản A thêm 9 dòng "Phạm vi sử dụng" (đã so `diff`: chỉ khác khối dòng 6–14). B không có `qa-reviewer`, `bug-reporter`.

| Agent | Có ở B / C, A chưa có | Bằng chứng | Gộp? |
|---|---|---|---|
| healer | Ví dụ code trước / sau theo thứ tự ưu tiên locator → chờ → assertion → logic | `learn/.claude/agents/healer.md:33–71` | Gộp dạng gọn, đổi ví dụ sang không dùng tăng timeout |
| healer | Mục "Recommendation" cho TC `needs-manual-fix` (vd nhờ dev thêm `data-testid`) và trả danh sách để "escalate ra ngoài pipeline" | `learn/…/healer.md:105`, `:116` | Gộp: A dừng ở `needs-manual-fix` mà không nói ai nhận |
| healer | "Tăng timeout", "tăng actionTimeout lên 10s" | `learn/…/healer.md:30`, `:103` | **Không gộp**: trái lời dặn 5 (`rules-core.md:33–36`) và quy tắc A không che lỗi |
| healer | "Không thay đổi expected (trừ khi rõ ràng là test viết sai logic)" | `learn/…/healer.md:124` | Không gộp: A chặt hơn, đối chiếu `test-cases.csv` (`agents/healer.md:44`) |
| healer | Soát assertion lân cận sau khi sửa; phần tử biến mất là nghi bug | C `testing-with-ai/agents/qa-reviewer-debugger.md`; ADD-29, ADD-30 | Gộp |
| executor | Dấu hiệu real-bug theo loại (dữ liệu sai, tính toán sai, quyền sai) | `learn/.claude/agents/executor.md:86–91` | Gộp 1 dòng vào mục real-bug của A |
| executor | Nhãn môi trường, xác nhận flaky bằng nhiều lần chạy, kiểm điều kiện vào | C; ADD-26, ADD-27, ADD-28 | Gộp (đã sửa ở mục 7) |
| test-design | Mục "Dependencies" trong `spec-review` | `learn/…/test-design.md:50` | A đã có (`portfolio/.claude/agents/test-design.md:61`) |
| test-design | Charter khám phá theo phiên | CTFL 4.4.2; ADD-34 | Gộp |
| test-impl | Cột `linked_req` | `learn/…/test-impl.md:45` | Không gộp vào CSV (RTM của A không đọc); nêu trong test plan nếu đồ án có nhiều requirement |
| test-impl | Expected Source, hậu điều kiện / oracle độc lập, dọn dẹp cho từng TC | C `qa-testing-templates/02-test-design/test-case.md` (bảng mẫu) | Gộp ý "nguồn của expected" vào cột `notes` hoặc thêm cột; cần sửa `build-rtm.mjs`, `check-docs.mjs` cùng lúc |
| script-gen | "Kiểm tra Page Object có sẵn để dùng lại trước khi tạo mới" | `learn/…/script-gen.md:128` | Gộp một dòng (A chỉ có "chỉ thêm method mới") |
| mọi agent | Trường `model:` theo vai (sonnet cho phân tích, opus cho sinh code, sửa) | `learn/.claude/agents/*.md:4` | Gộp dạng bí danh (`sonnet`, `opus`), không ghim mã phiên bản model; A đã ghi "sửa máy móc dùng Sonnet" (`commands/qa-orchestrator.md:93`) |
| orchestrator | Lý do của từng gate: HITL #2 "kiểm phạm vi trước khi đầu tư automation", HITL #3 "ghi ra hệ thống ngoài" | `learn/.claude/commands/qa-orchestrator.md:122`, `:182` | Gộp vào cột "Vì sao" của bảng gate |
| orchestrator | `pipeline_version` trong state | `learn/…/qa-orchestrator.md:48` | Gộp, ghi phiên bản kit (đồ án cũ dùng kit bản nào) |
| qa-reviewer | Dấu hiệu "xanh giả" (assertion rỗng, mock chính thứ đang test, `?? 0`, nuốt lỗi), không dọn dữ liệu trước khi lưu bằng chứng | C `testing-with-ai/agents/qa-verifier.md` §3; ADD-33 | Gộp vào checklist code test |

### 3.2 Checklist của qa-reviewer theo từng bước

| Bước | Checklist hiện có | Thiếu | Đề xuất |
|---|---|---|---|
| Requirement (điều kiện vào) | Không có | AC đúng dạng `- **AC-n**:` (RTM đọc), AC kiểm được, có nguồn | Thêm `CK-REQ` 3–4 dòng, chạy ở đầu review test-design |
| test-design | `agents/qa-reviewer.md:135–143` | Ưu tiên viewpoint theo rủi ro; charter / ghi chép phiên khám phá; nhãn điều đã xác nhận / suy ra (ADD-01) | Bổ sung 3 dòng |
| Phiếu HITL do orchestrator tóm tắt | Không có, dù `pipeline-principles-core.md:22` yêu cầu qa-reviewer soát | Đủ câu và ý con so `q-and-a.md`; đề xuất khớp bản gốc; ý orchestrator tự thêm được đánh dấu | Thêm `CK-HITL` (3 ý trên đã có trong `commands/qa-orchestrator.md:87`, chỉ cần chuyển thành checklist) |
| test-impl | `:145–150` | Đếm coverage item theo kỹ thuật; `test-data.md` (TD, MSG nguyên văn, không mật khẩu); TC đi qua trang feature khác (L16) | Bổ sung |
| script-gen | `:152–164` | Dấu hiệu xanh giả (ADD-33); kiểm thành công bằng nguồn độc lập (ADD-20) | Bổ sung |
| executor | `:166–171` | Số test đã chạy bằng số dự kiến (R5, `rules-core.md:130`; sự cố ai-log #7); lần chạy là chính thức và khớp code hiện tại (R9); lỗi môi trường tách khỏi flaky | Thêm 3 dòng (F-22) |
| healer | Không có; orchestrator chỉ gọi review sau 4 bước (`commands/qa-orchestrator.md:80`) | `healing-log.md` có nguyên nhân gốc; không đổi expected, không đụng `test.fail()`; `reclassify` có bằng chứng | Thêm `CK-HEAL` và gọi review sau vòng healer (F-07) |
| defects + RTM | `:173–180` | Priority không chép từ severity (ai-log #24) | Thêm 1 dòng trỏ tiêu chí core |
| API (bổ sung) | `:182–189` | OWASP API3, API4, API5 (ADD-31); gửi đồng thời ở môi trường riêng (ADD-32) | Bổ sung, có điều kiện phạm vi |
| Review cuối | Không có checklist riêng | Điều kiện xong của feature (2 nhóm), số liệu giữa các file, link mở được, quét riêng tư | Thêm `CK-FINAL` = điều kiện xong của feature |
| Báo cáo hoàn tất | Không có (chưa có bước) | Theo CTFL 5.3.2 | Thêm khi có bước [8] |
| Thay đổi CI | Không có | TPL-03 | Tùy chọn |

Ngoài checklist:

- Mục 3.2 liệt kê hoạt động test thiếu "giám sát và điều khiển" (`agents/qa-reviewer.md:70`; CTFL 1.4.1 có 7 nhóm).
- Mục 6b đứng trước mục 6 (`:191`, `:200`); mục 8 chứa bài học của đồ án cũ: chuyển ra file bài học như mục 2.2.
- Link chuẩn mở đầu trỏ ra ngoài kit (`:206` `../../docs/chuan-mo-dau-tai-lieu.md`); spec mẫu "SD-101, RB-101" (`:162`) là của đồ án cũ: đổi thành "spec mẫu tốt nhất đang có trong đồ án".

### 3.3 Khối "Phạm vi sử dụng"

Năm trường hiện có (Dùng khi / Loại test / Pipeline / Không dùng khi / Nguồn) chưa đủ để orchestrator và reviewer đối chiếu, và đặt trước `# tiêu đề` (`agents/*.md:7`) kèm chú thích HTML sẽ bị copy sang đồ án (F-32). Đề xuất: ngay sau `# Agent <tên>` là câu mô tả + các nhãn sau, mỗi nhãn một dòng:

| Nhãn | Nội dung | Vì sao cần |
|---|---|---|
| **Hoạt động ISTQB** | phân tích / thiết kế / hiện thực / thực thi / soát tĩnh | Bản đồ phủ mục 1 |
| **Bước pipeline** | mã bước trong `pipeline-<topic>.md` | Thống nhất số bước (F-15) |
| **Điều kiện vào** | file phải có, gate đã đóng | Hiện "Dùng khi" trộn điều kiện vào với tình huống |
| **Đầu vào → Đầu ra** | file vào, file ra (testware) | Sơ đồ và resume đọc theo |
| **Xong khi** | máy kiểm 0 lỗi + điều kiện đo được | Tiêu chí ra của bước |
| **Quyền** | công cụ, thư mục được ghi, có / không trình duyệt | Quyền tối thiểu |
| **Không được** | việc cấm (vd sửa expected, `test.skip`) | Thay "Không dùng khi" |
| **Người soát** | checklist `CK-…`, gate HITL kế tiếp, người quyết | Chỗ review và người chịu trách nhiệm |
| **Nguồn** | repo, file, trạng thái kiểm chứng đúng sự thật | Healer chưa chạy lần nào (F-05) |

Nhãn quá 6 dòng của chuẩn mở đầu: đưa 3–6 nhãn đầu vào phần mở đầu, phần còn lại thành mục `## Phạm vi sử dụng` ngay sau đó.

## 4. Sơ đồ pipeline

### 4.1 Mỗi sơ đồ phải thể hiện

1. Từng bước: agent, đầu vào, đầu ra (khối file).
2. Cổng máy (`check:docs`, typecheck, lint) là khối riêng trước mỗi review; còn lỗi thì có mũi tên trả về agent của bước.
3. Điểm review sau **mọi** bước có sinh testware, kể cả healer và bước hoàn tất.
4. Cổng HITL: hình riêng, ghi người quyết (người duyệt / QA lead / PO với priority), các lựa chọn (duyệt / góp ý / từ chối) và chỗ ghi kết quả.
5. Điểm rẽ do agent hay script quyết (phân loại triage) dùng hình khác cổng của người. Hiện mermaid xếp nút "Phân loại" vào lớp `human` (`pipeline-…md:64`), chú giải "hình thoi = người duyệt / rẽ nhánh" (`:22`) gộp hai loại.
6. Vòng lặp có nhãn giới hạn: làm lại sau review Nghiêm trọng tối đa 1 lần (`commands/qa-orchestrator.md:81`); lượt 2 chỉ khi còn Nghiêm trọng / Lớn (`:92`); healer tối đa 2 vòng mỗi TC (`:147`); HITL #2 góp ý → test-impl (không giới hạn, người quyết). Vòng nào chưa có giới hạn thì sơ đồ ghi "chưa có giới hạn" để lộ ra.
7. Điều kiện xong của feature (2 nhóm) và bước hoàn tất ở cuối.
8. Một chú giải dùng chung cho bản mermaid và bản HTML: cùng màu, cùng hình cho agent / review / người / máy / file.

### 4.2 Lệch giữa sơ đồ và chữ hôm nay

| # | Sơ đồ | Chữ | Lệch |
|---|---|---|---|
| D-1 | Mermaid: lớp `review` màu `#E8E6FA` (`pipeline-…md:59`) | HTML: `#E8E6FA` là màu "công cụ", review màu xanh (CSS biến `--tool-bg`, `--rev-bg` trong file html) | Cùng màu, hai nghĩa |
| D-2 | Không có vòng "Nghiêm trọng làm lại" ở cả hai sơ đồ | `commands/qa-orchestrator.md:81` | Thiếu |
| D-3 | HTML: review chỉ nối 6 khối đầu ra (a1, a2, a3, triage, rtm, final; mảng `E` cuối file) | Healer ghi `healing-log.md` và sửa code | Healer không qua review (F-07) |
| D-4 | HITL #3 "từ chối" → healer (mermaid `:47`, HTML) | Healer không được sửa expected (`agents/healer.md:44`) | Lối đi bế tắc (F-06) |
| D-5 | HTML ghi nguồn chuẩn `ai-agent-workflow.md` (dòng 95 file html) | Trong kit nguồn chuẩn là `pipeline-e2e-api-playwright.md` | Link hỏng sau khi copy |
| D-6 | Không có điều kiện xong, không có bước hoàn tất | Ví dụ kế hoạch §7; DoD `pipeline-…md:245` | Thiếu |
| D-7 | HITL #1 → test-impl thẳng | Orchestrator tự sửa viewpoint, known-issues sau HITL #1 (`commands/qa-orchestrator.md:113`) | Bước có ghi file mà không có khối (F-19) |

### 4.3 Cách giữ sơ đồ khớp chữ

- Nguồn chuẩn là bảng thẻ bước (mục 2.6). Mỗi khối trong sơ đồ mang đúng mã bước, mã gate, mã checklist.
- Thêm vào `check-docs.mjs` (hoặc script riêng) một kiểm: mọi mã bước / gate trong bảng có mặt ở mermaid và ở mảng `N` của HTML, và ngược lại; mọi vòng lặp có nhãn số lần.
- Quy tắc A "đổi orchestrator hay agent thì cập nhật sơ đồ trong cùng commit" (`rules-core.md:99`) đổi đích thành `pipeline-<topic>.md` + `diagram-…-<topic>.html`.

## 5. Mẫu testware kit nên kèm

Chỉ những mẫu có căn cứ trong nguồn. Đặt tên `template-<loại>-core.md` hoặc `template-<loại>-<topic>.md`; khung lấy từ đầu ra thật của A, bỏ số liệu đồ án.

| Mẫu | Căn cứ | Ghi chú |
|---|---|---|
| `requirement.md` | A `doc-standard-core.md:61`; điều kiện vào ví dụ kế hoạch dòng 144 | Bắt buộc dạng `- **AC-n**:`; đã nằm trong "Để sau" của `CHANGELOG.md:17` |
| `q-and-a.md` | `agents/test-design.md` mục Format q-and-a; R14 | Có cột blocking, đề xuất, ảnh hưởng, trạng thái, gate chốt |
| `known-issues.md` | A `doc-standard-core.md:64`; `pipeline-…md:196` | Có cột "TC phải bắt", số BUG trống tiếp theo |
| `viewpoint.csv`, `test-cases.csv` (chỉ dòng tiêu đề) | `agents/test-design.md:92`, `agents/test-impl.md:41` | Một bản duy nhất, khớp `build-rtm.mjs`, `check-docs.mjs` (F-02) |
| `test-data.md` | `agents/test-impl.md` mục create-td | TD và MSG nguyên văn |
| `triage.md` | `agents/executor.md` mục Output | Thêm nhãn môi trường nếu nhận ADD-27 |
| `healing-log.md` | `agents/healer.md` mục Output | Đã có khung trong agent, tách ra file mẫu |
| `defects.md` | `commands/qa-orchestrator.md:163–172`; CTFL 5.5 (trường của báo cáo lỗi, trang 56–57) | Thêm trạng thái theo CTFL 5.5 (open, deferred, duplicate, chờ kiểm xác nhận, reopened, closed, rejected) |
| `review-<bước>.md` | `agents/qa-reviewer.md:208–223` | Thêm bảng "Xử lý sau review" có cột chủ, trạng thái (CTFL 3.2.2 "status, ownership and required actions") |
| `test-plan.md` | Ví dụ kế hoạch (A, đã dùng thật); C `qa-testing-templates/01-planning-and-strategy/test-plan.md` | Khung theo ví dụ A; thêm tiêu chí tạm dừng / chạy lại |
| `test-completion-report.md` | A `docs/test-summary-report.md` (8 mục, đã dùng thật); CTFL 5.3.2; C mẫu báo cáo hoàn tất | Bảng đánh giá tiêu chí ra "mục tiêu / thực tế / đạt" (ý C); độ phủ không trộn mẫu số |
| `ai-log.md` (nhật ký AI) | `doc-standard-core.md:84`; `AGENTS.md:45` | Là nguồn bài học đưa về kit |
| `exploration-charter.md` | CTFL 4.4.2 (trang 44); TPL-02 | Chưa dùng thật, đánh dấu |

Không đề xuất: mẫu Go / No-Go, ROI automation, post-mortem của C (ngoài phạm vi topic, chưa dùng thật).

## 6. Phát hiện trên bản gom hiện tại

| # | Vấn đề | Bằng chứng (file:dòng) | Mức | Đề xuất |
|---|---|---|---|---|
| F-01 | Hệ mã quy tắc và bài học đã công bố không tồn tại; 4 hệ số chồng nhau (lời dặn 1–12, R1–R31, ai-log #1–#24, qa-reviewer L1–L21); "L18" và "#18" là hai chuyện khác nhau | `AGENTS.md:12`; `CHANGELOG.md:10–11`; `core/rules-core.md:14–149`; `agents/qa-reviewer.md:247` vs `core/lessons-learned-core.md:80` | Nghiêm trọng | Áp hệ mã mục 2.2, bảng "Mã cũ" |
| F-02 | Ba khung `test-cases.csv` khác nhau (16 cột có `technique`, `screen` / 15 cột có `technique` / 15 cột có `linked_req`); `viewpoint.csv` 8 cột vs 7 cột; RTM đọc cột `screen` | `agents/test-impl.md:41`; `topics/…/pipeline-…md:203`; `build-spec-…md:144`; `learn/.claude/agents/test-impl.md:45`; `agents/test-design.md:92` vs `pipeline-…md:194`; `starter/scripts/build-rtm.mjs:65–74` | Nghiêm trọng | Một mẫu CSV duy nhất (mục 5), xóa khung trong pipeline |
| F-03 | Lệnh chạy trong pipeline B không có `--official` nên bị script từ chối; đo ổn định bằng `--repeat-each=2` thay vì `test:stability` | `pipeline-…md:221–222`; `core/pipeline-principles-core.md:30`; `commands/qa-orchestrator.md:139` | Nghiêm trọng | Dùng lệnh của A; bỏ khối B |
| F-04 | Core chứa chi tiết Playwright và đồ án cũ (chờ cứng, locator, `test.fail()`, `gateThenFail()`, đường dẫn spec, `pageerror`, ESLint) | `core/rules-core.md:33–40`, `:127–131`; `core/pipeline-principles-core.md:28–32`, `:86`; `core/lessons-learned-core.md:19`, `:26`; `core/glossary-core.md:4` | Lớn | Chuyển về topic (mục 2.4, 2.8, 2.9) |
| F-05 | Khối phạm vi của healer ghi "đã dùng thật ở 5 feature" trong khi pipeline ghi healer chưa chạy lần nào | `agents/healer.md:13`; `pipeline-…md:83–86`; ví dụ kế hoạch RACI (dòng 206) | Lớn | Sửa nguồn thành "thiết kế sẵn, chưa chạy thật" |
| F-06 | HITL #3 từ chối (báo nhầm) chuyển về healer, nhưng healer không được sửa expected; báo nhầm do oracle / TC sai thì không ai xử lý, healer bị đẩy về phía sửa expected | `commands/qa-orchestrator.md:159`; `core/pipeline-principles-core.md:19`; `agents/healer.md:44` | Lớn | Tách theo nguyên nhân: code test sai → healer; expected / TC sai → test-impl + HITL #2 lại; hành vi chưa có trong requirement → `q-and-a.md` |
| F-07 | Đầu ra của healer (code sửa, `healing-log.md`) không qua review; khối phạm vi của qa-reviewer không liệt kê bước 5 | `commands/qa-orchestrator.md:80`; `agents/qa-reviewer.md:11` | Lớn | Review sau mỗi vòng healer bằng `CK-HEAL` |
| F-08 | Resume coi "có `rtm-report.html`" là hoàn tất, trong khi sau đó còn review-defects, review cuối, gate commit | `commands/qa-orchestrator.md:196`, `:182`, `:53` | Lớn | Thêm mốc `review-defects.md`, `review-final.md`, rồi mới hoàn tất |
| F-09 | Không có mẫu test plan và bước lập kế hoạch; ví dụ kế hoạch mang tên người và số liệu đồ án cũ | `pipeline-…md:185–186`; `example-test-plan-…md:6`, `:148–160` | Lớn | Mẫu `test-plan.md` + bước kế hoạch có gate (mục 1, 5) |
| F-10 | Không có bước hoàn tất và báo cáo hoàn tất (CTFL 1.4.1, 5.3.2) dù chuẩn mở đầu đã có mẫu `test-summary-report.md` | `doc-standard-core.md:82`; `commands/qa-orchestrator.md:184` | Lớn | ADD-07, TPL-01 |
| F-11 | Tiêu chí ra chỉ có trong ví dụ và DoD của B; hai nơi viết khác nhau | `example-test-plan-…md:148–165`; `pipeline-…md:245–253` | Lớn | Một "điều kiện xong của feature" 2 nhóm trong pipeline topic |
| F-12 | Flaky "ghi nhận, không chặn" trái tiêu chí ra "không còn test chập chờn chưa rõ nguyên nhân" và DoD "chạy lặp không flaky"; flaky xác nhận bằng một lần chạy lại | `pipeline-…md:45`; `example-test-plan-…md:153`; `pipeline-…md:248`; `agents/executor.md:70` | Lớn | Flaky không chặn bước kế nhưng chặn điều kiện xong; xác nhận bằng `test:stability` (ADD-28 đã sửa) |
| F-13 | DoD "Toàn bộ test chạy pass (bug đã biết dùng `test.fail()`)" trái R10 "test bug đã biết là Failed" | `pipeline-…md:248`; `core/rules-core.md:135` | Lớn | Viết lại như PW-e |
| F-14 | Có chế độ bỏ qua HITL #2 (B) trong core | `core/pipeline-principles-core.md:98` | Lớn | Bỏ (P-1) |
| F-15 | Số bước lệch nhau giữa mermaid, orchestrator, khối B, mô tả agent ("bước 6/6" trong khi pipeline có [7]) | `pipeline-…md:48–51` vs `:231`, `:237`, `:240`; `agents/bug-reporter.md:3`; `agents/healer.md:3` | Lớn | Một bảng số bước; mô tả agent trích mã bước |
| F-16 | Trùng lặp lớn: core A2 ≈ R29–R31, R24–R26; pipeline-principles A1 ≈ A2; orchestrator chép lại pipeline A2; `build-spec` chép rules, pipeline, setup-env, tooling | `core/rules-core.md:73–117` vs `:147–156`; `core/pipeline-principles-core.md:26–36` vs `:42–65`; `pipeline-…md:138–174` vs `commands/qa-orchestrator.md:22–58`; `build-spec-…md:45–258` | Lớn | Mục 2.1 nguyên tắc 2 |
| F-17 | Hai luật xử lý review chưa ghép: "chỉ ✅ khi sửa hết", "lượt 2 tới khi ✅" với "còn lại backlog" | `core/rules-core.md:74`; `core/pipeline-principles-core.md:47`; `core/rules-core.md:145`; `pipeline-…md:241` | Lớn | Trạng thái thứ ba "Backlog (người duyệt)" (R-3) |
| F-18 | Vòng review không có giới hạn và lối thoát: "lượt 2 tới khi ✅"; làm lại tối đa 1 lần nhưng không nói nếu vẫn Nghiêm trọng thì sao | `core/pipeline-principles-core.md:47`; `commands/qa-orchestrator.md:81` | Lớn | Giới hạn số lượt (vd 2) rồi dừng, báo người dùng 3 ý như mục "Khi không tái hiện được" |
| F-19 | Sau HITL #1 orchestrator tự sửa viewpoint và known-issues, không agent nào soát phần đã sửa trước test-impl | `commands/qa-orchestrator.md:113` | Lớn | Giao test-design cập nhật, hoặc review gộp vào lượt review test-impl có mục "thay đổi sau HITL #1" |
| F-20 | 63 link trỏ đường dẫn của repo nguồn (`learning/…`, `../qa-runs/…`, `ke-hoach-kiem-thu.md`, `ai-agent-workflow.md`) ở 9 file; sẽ hỏng khi copy phẳng vào `docs/qa-kit/` | vd `core/pipeline-principles-core.md:28`; `core/lessons-learned-core.md:112`; `agents/qa-reviewer.md:206`; `doc-standard-core.md:7`; html dòng 95 | Lớn | Bỏ link ngoài kit hoặc thay bằng tên file trong `docs/qa-kit/`; thêm kiểm link vào máy kiểm của kit |
| F-21 | Tên agent gắn công cụ không theo quy tắc kit tự đặt ("agent gắn với công cụ có tên công cụ, vd `script-gen-playwright`") | `README.md:41`; `agents/script-gen.md:2`; `agents/healer.md:2`; `agents/executor.md:2` | Lớn | Đổi tên (`script-gen-playwright`, `healer-playwright`, `executor-playwright`) hoặc sửa quy tắc; việc của PM |
| F-22 | Checklist executor thiếu R5 (số test đã chạy bằng số dự kiến) và R9 (lần chạy khớp code); sự cố ai-log #7 đúng loại này | `agents/qa-reviewer.md:166–171`; `core/rules-core.md:130`, `:134`; `lessons-learned-e2e-…md:18` | Lớn | Thêm `CK-EXEC` (mục 3.2) |
| F-23 | Không có checklist cho phiếu HITL tóm tắt, healer, review cuối, requirement đầu vào | `core/pipeline-principles-core.md:22`; `agents/qa-reviewer.md:133–189` | Lớn | Mục 3.2 |
| F-24 | Tiêu chí severity / priority (một bộ P1 / P2 / P3 chung, sinh ra từ sự cố #24) chỉ nằm trong ví dụ kế hoạch, không có trong core hay bug-reporter | `example-test-plan-…md:104–125`; `core/lessons-learned-core.md:117–134` | Lớn | Thành quy tắc core nhóm "Quản lý lỗi" |
| F-25 | Kết luận ⚠️ của review script-gen chỉ đưa vào "HITL kế tiếp", tức HITL #3 sau lần chạy chính thức: code còn phát hiện Lớn vẫn chạy chính thức và chụp evidence | `commands/qa-orchestrator.md:82`, `:131–140` | Nghi ngờ | Chủ kit quyết: Lớn của script-gen phải sửa trước executor, hoặc ghi rõ chấp nhận |
| F-26 | Kit nêu 3 cách đo ổn định khác nhau: B `--repeat-each=2`, A `test:stability`, executor chạy lại 1 lần | `pipeline-…md:222`; `rules-e2e-…md:25`; `agents/executor.md:70` | Nhỏ | Một quy tắc đo ổn định ở topic |
| F-27 | Danh tính cá nhân và giá trị riêng đồ án nằm trong quy tắc sẽ copy sang đồ án mới (email trong lệnh gộp PR, "tác giả đã cấu hình trong repo", BUG-61, `RB_*`) | `core/rules-core.md:116`; `rules-e2e-…md:46`, `:57`, `:41` | Nhỏ | Chuyển thành ô của `setup-env` |
| F-28 | Câu trỏ tới mục của file gốc không còn tồn tại | `core/rules-core.md:154` ("[Ngôn ngữ tài liệu]"), `:155` ("mục 0"); `rules-e2e-…md:96`, `:99`; `pipeline-…md:186`, `:253` | Nhỏ | Viết lại tự đứng được |
| F-29 | Số bài học trong CHANGELOG lệch file (16 vs 13 core; 10 vs 11 topic) | `CHANGELOG.md:10–11`; `core/lessons-learned-core.md:6`; `lessons-learned-e2e-…md:6` | Nhỏ | Đếm bằng script khi cập nhật CHANGELOG |
| F-30 | Nguyên tắc "chỉ đưa vào kit thứ đã dùng thật" trái hướng hợp nhất có nguồn C, D | `README.md:44` | Lớn | Sửa nguyên tắc: được thêm thứ chưa dùng thật nếu gắn nhãn trạng thái (mục 2.1 ý 6) |
| F-31 | Thang mức phát hiện review dùng chữ "Critical" trùng thang severity của bug; pipeline gọi "nghiêm trọng / lớn / góp ý nhỏ"; executor viết thường "critical / high…" | `doc-standard-core.md:73`; `agents/qa-reviewer.md:223`; `core/pipeline-principles-core.md:56`; `agents/executor.md:116` | Nhỏ | Một bảng thang mức trong core; tên mức review khác tên severity |
| F-32 | Khối phạm vi đặt trước `# tiêu đề` (H2 trước H1) và có chú thích HTML sẽ bị copy | `agents/healer.md:6–7` (cùng vị trí ở 7 agent) | Nhỏ | Mục 3.3 |
| F-33 | `hitl_pending = "HITL #1"` đặt sau mục review, xa bước 1 | `commands/qa-orchestrator.md:103` | Nhỏ | Đưa lên cuối mục Bước 1 |
| F-34 | Glossary định nghĩa "Bug / Defect: hệ thống hoạt động khác với yêu cầu" là định nghĩa của failure; CTFL 1.2.3 (trang 17): defect có thể nằm trong tài liệu, script test; failure là khi hệ thống không làm điều phải làm | `core/glossary-core.md:49–50` | Nhỏ | Viết lại theo CTFL 1.2.3; khớp `agents/qa-reviewer.md:106` |
| F-35 | Mục 3.2 của qa-reviewer liệt kê hoạt động test thiếu giám sát và điều khiển | `agents/qa-reviewer.md:70`; CTFL 1.4.1 trang 18–19 | Nhỏ | Thêm |
| F-36 | `build-spec` mở đầu bằng khối `>`, trái chuẩn mở đầu | `build-spec-…md:3–5`; `core/doc-standard-core.md:29` | Nhỏ | Bỏ file (F-16) hoặc sửa mở đầu |
| F-37 | Chuẩn tài liệu còn tiêu đề và phạm vi của đồ án (`qa-runs/`, `docs/learning/`, khung bài học có emoji) | `core/doc-standard-core.md:1`, `:5–7`; `core/rules-core.md:100` | Nhỏ | Tách phần chung và phần của đồ án học |
| F-38 | Locator: core "không XPath dài" trái topic "không XPath", topic còn ghim `data-test` của SauceDemo | `core/rules-core.md:39`; `rules-e2e-…md:73`, `:88` | Nhỏ | R-1 |
| F-39 | Bản B gợi ý healer tăng timeout; nếu gộp máy móc sẽ mâu thuẫn quy tắc không che flaky | `learn/.claude/agents/healer.md:30`, `:103`; `core/rules-core.md:33–36` | Nhỏ | Không gộp phần này (mục 3.1) |
| F-40 | Song song chuẩn bị Page Object trong lúc chờ HITL trái thứ tự gate | `rules-e2e-…md:102`; `commands/qa-orchestrator.md:131` | Nhỏ | PW-g |
| F-41 | Báo tiến độ 4 phần thiếu "trở ngại" và "rủi ro mới" so với nội dung báo cáo tiến độ CTFL 5.3.2 | `core/rules-core.md:83–87`; CTFL 5.3.2 trang 54–55 | Nghi ngờ | Chủ kit quyết có thêm không (giữ ngắn theo R17) |
| F-42 | Mô tả healer của Playwright trong pipeline đúng nguồn (đã kiểm trên playwright.dev: "A passing test, or a skipped test if the healer believes that functionality is broken"); nhưng câu "Playwright khuyên tạo lại định nghĩa agent mỗi khi nâng cấp" nên ghi kèm hành động cho đồ án | `pipeline-…md:114`, `:119` | Nghi ngờ | Thêm vào `tooling`: khi nâng Playwright, đối chiếu dòng `tools:` của agent |

Đếm bằng script: 42 phát hiện; Nghiêm trọng 3 (F-01, F-02, F-03), Lớn 22, Nhỏ 14, Nghi ngờ 3 (F-25, F-41, F-42).

## 7. Soát `additions-v0.1.md` (41 mục)

Câu ISTQB do tôi tự đọc lại trong PDF: 1.4.1, 1.4.3 (ADD-06, ADD-07), 2.2.3 (ADD-08), 5.1.3 (ADD-26), 4.4.2 (ADD-34, TPL-02), 5.3.2 (TPL-01, AGT-01): khớp. Trang Playwright, OWASP, GitHub Docs: tôi chưa tự đọc lại (trừ trang Test Agents), giữ nguyên đánh giá của người viết.

| Mã | Kết luận | Lý do / điều chỉnh |
|---|---|---|
| ADD-01 | Sửa | Nhận nhãn `CONFIRMED / INFERRED / OPEN` cho business rule trong `spec-review` (thực thi dòng checklist có sẵn "business rule không chứa hành vi chưa xác nhận", `agents/qa-reviewer.md:142`). `[PENDING Qn]` chỉ cho câu non-blocking (câu blocking đã chặn ở HITL #1). RTM tính TC `PENDING` là "Cần xem lại" như skip; phải sửa `build-rtm.mjs`, `check-docs.mjs` cùng lúc |
| ADD-02 | Sửa | Trái chuẩn bằng chứng file:dòng của A (`agents/qa-reviewer.md:31`). Giữ file:dòng; thêm "Phiên bản soát: `<sha7>`" ở đầu file review; mốc bền (TC id, tên hàm) dùng thêm khi trỏ code |
| ADD-03 | Nhận | Khớp R10, RTM không tính skip; đưa vào core nhóm "Kết quả và số liệu" |
| ADD-04 | Nhận | Khớp R30 và sự cố stub #16; ưu tiên Cao |
| ADD-05 | Nhận | Gộp vào nhóm riêng tư cùng R26–R28; trỏ bài học #11 (đường dẫn máy trong annotation) |
| ADD-06 | Nhận, Thấp | Đã kiểm CTFL 1.4.1 ("environment is shut down to an agreed state"); phần 5 bước đánh dấu chưa dùng thật |
| ADD-07 | Nhận, Cao | Đã kiểm 1.4.1, 1.4.3; thêm: người duyệt báo cáo hoàn tất và gate commit cuối |
| ADD-08 | Nhận, sửa | Đã kiểm 2.2.3. Đặt là luồng riêng có tên trong `pipeline-<topic>.md` với điều kiện vào "bug ở trạng thái đã sửa", không phải nhánh if/else trong pipeline chính; đổi trạng thái bug `closed / re-opened` là quyết định của người (gate) |
| ADD-09 | Chuyển PM | Là quản trị thay đổi kit; ý đúng về QA (thay đổi agent cần kiểm hồi quy) nhưng tốn token; PM quyết cách làm và tần suất |
| ADD-10 | Sửa | Nhận việc tách "quyết định đã chốt" với "hành vi quan sát có ngày kiểm"; bỏ hạn dùng cố định 30–90 ngày (số tự đặt), để đồ án đặt |
| ADD-11 | Nhận, Thấp | Đặt trong `pipeline-principles-core.md` mục trạng thái và chạy tiếp |
| ADD-12 | Sửa | Không phải sự cố, không vào file bài học; thành một dòng của bước hoàn tất: chọn vài test xanh lâu ngày, cố tình làm hỏng một lần (theo C-07) |
| ADD-13 | Sửa | Gộp vào ADD-21; không vào file bài học |
| ADD-14 | Sửa | Thành quy tắc của test-impl / checklist `CK-TI` ("mỗi TC nêu phân vùng hoặc rủi ro mới"), không vào bài học |
| ADD-15 | Nhận, Trung bình | Có điều kiện (web cần đăng nhập, không áp cho test chính màn hình đăng nhập); A chưa dùng `storageState` nên đánh dấu chưa dùng thật; hạ từ Cao |
| ADD-16 | Nhận, sửa lý do | Câu "kit chưa có" sai một phần: glossary đã có `timezoneId` (`core/glossary-core.md:77`); vẫn nhận phần cấu hình và `page.clock` |
| ADD-17 | Nhận | Khớp luật stub của A; RTM không tính `@mock` cần sửa script |
| ADD-18 | Sửa | Chỉ cách ly khi người duyệt quyết (gate), test cách ly vẫn chặn điều kiện xong của feature (ví dụ kế hoạch dòng 153); không thay lời dặn 5 |
| ADD-19 | Nhận, Thấp | Có điều kiện có AC tiếp cận |
| ADD-20 | Nhận, Cao | Mở rộng đúng hướng checklist API của A (`agents/qa-reviewer.md:184`); tính vào ngân sách request |
| ADD-21 | Nhận | Gộp ADD-13; khớp bài học #16 (mất evidence) và L17 |
| ADD-22 | Sửa | Starter đã đặt project API `workers: 1`, `fullyParallel: false` (`starter/playwright.config.ts:77–78`) vì server dùng chung; luật chỉ áp cho project web |
| ADD-23 | Nhận, Trung bình | Đặt ở `tooling` / `guide`, không ở pipeline; riêng `if: !cancelled()` cho báo cáo là ý QA, giữ |
| ADD-24 | Nhận, Cao | Biến R9 thành máy kiểm; trị đúng sự cố "RTM dùng lần chạy cũ" (L7) |
| ADD-25 | Nhận | Đặt trong luồng xác nhận sau sửa (ADD-08) |
| ADD-26 | Nhận, sửa lý do | Đã kiểm 5.1.3. Tiêu chí vào và tạm dừng đã có trong ví dụ kế hoạch (dòng 143–146, 170–177); việc cần làm là nối vào executor |
| ADD-27 | Nhận, sửa | Nhận `env-issue` (khớp tiêu chí tạm dừng "503 không tính là bug"); `spec-gap` đi `q-and-a.md` + HITL; giữ "không chắc thì real-bug"; cập nhật `triage` mẫu, RTM, `check-docs` cùng lúc; nối với F-06 |
| ADD-28 | Sửa | A xác nhận bằng một lần chạy lại (`agents/executor.md:70`); giữ bước đó để sàng lọc nhanh, nhưng nhãn flaky chỉ chốt sau `test:stability` và trước điều kiện xong (F-12) |
| ADD-29 | Nhận, Trung bình | |
| ADD-30 | Nhận, Cao | Khớp `reclassify: real-bug` của A (`agents/healer.md:44`) |
| ADD-31 | Nhận, sửa | Giữ API3, API5 (rủi ro quyền) ở topic này; API4, API6, API9 chuyển topic `security` dự kiến (`CHANGELOG.md:19`) vì cần ngân sách request lớn |
| ADD-32 | Nhận | Chỉ môi trường riêng (Docker); trùng ràng buộc ngân sách `rules-e2e-…md:41` |
| ADD-33 | Nhận | Gộp cạnh dòng "assertion drift" (`agents/qa-reviewer.md:163`) |
| ADD-34 | Nhận | Đã kiểm 4.4.2 |
| ADD-35 | Nhận, Trung bình | Thời gian UTC khớp cách đặt tên lần chạy của A (`rules-e2e-…md:20`) |
| AGT-01 | Sửa | Ý đúng (CTFL 5.3.2) nhưng chưa cần agent mới: số liệu sinh bằng script (quy tắc thống kê bằng script), orchestrator điền khung, qa-reviewer soát; tác giả báo cáo không trùng người soát. Tạo agent khi đồ án thứ hai cho thấy tốn ngữ cảnh |
| AGT-02 | Bác (để backlog) | Ngoài pipeline của topic, chưa nguồn nào dùng thật, ưu tiên Thấp |
| TPL-01 | Nhận, Cao | Đã kiểm 5.3.2; khung lấy từ `test-summary-report.md` của A (8 mục, đã dùng thật) cộng bảng đánh giá tiêu chí ra; tiếng Anh hay Việt là thiết lập của đồ án |
| TPL-02 | Nhận | Đã kiểm 4.4.2 |
| TPL-03 | Nhận, Thấp | Checklist tùy chọn của qa-reviewer khi PR sửa workflow |
| TPL-04 | Sửa | Chỉ thêm khi ADD-18, ADD-10 được nhận theo bản sửa; cột hạn dùng để trống cho đồ án đặt |

Tổng (đếm bằng script): **41** mục; Nhận **28** (trong đó 5 kèm sửa nhỏ hoặc sửa phần "vì sao chưa có"), Sửa **11**, Chuyển PM **1**, Bác **1**. ADD-13 gộp vào ADD-21.

## Câu hỏi liên quan

1. Hệ mã `C / PW / LC / LPW / CK` (mục 2.2) có được giữ như CHANGELOG đã công bố không, hay PM chọn hệ khác?
2. Báo nhầm ở HITL #3 do expected sai: chấp nhận đường đi "test-impl + HITL #2 lại" (F-06)?
3. Phát hiện Lớn của review script-gen có phải sửa trước lần chạy chính thức không (F-25)?
4. Tên agent gắn công cụ: đổi tên theo `README.md:41` hay sửa quy tắc (F-21)?
