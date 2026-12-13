# Review: qa-agent-kit v0.1, góc nhìn quy trình kiểm thử

Biên bản soát toàn bộ kit v0.1 (core và topic web-api-playwright) từ phía quy trình kiểm thử, đối chiếu hướng dẫn QA và quyết định chủ kit.

- **Ngày · Reviewer**: 2026-12-13 · qa-reviewer
- **Phiên bản soát**: 96feb05
- **Kết luận**: Cần sửa
- **Số phát hiện**: Nghiêm trọng 2, Lớn 18, Nhỏ 12, Nghi ngờ 0
- **Phạm vi · Nguồn đối chiếu**: `core/`, `topics/web-api-playwright/`, `agents/`, `commands/`; hướng dẫn QA, quyết định 1–22, bàn giao cụm, CTFL v4.0.1, OWASP API Top 10 2023

## Phạm vi và cách kiểm

- Đọc hết `core/` (10 file), `topics/web-api-playwright/` (pipeline, rules, tooling, mcp, agent liên quan), 7 agent, `commands/qa-orchestrator.md`, code mẫu `starter/` (cấu hình, 6 script, fixture, `known-bug.ts`); đọc `CHANGELOG.md`, `BACKLOG.md` để không báo lại việc đã hoãn có chủ đích.
- Đi một feature từ đầu tới cuối: requirement → [1] → HITL #1 → [2] → HITL #2 → [3] → luật trước lần chạy chính thức → [4] → [5] → HITL #3 (duyệt, bác 3 nhánh) → [6] → [7] → [8] → cổng commit → [9]; thêm luồng test lại / hồi quy (pipeline mục 9) và chạy tiếp (mục 8.2). Ở mỗi bước đối chiếu thẻ bước, sơ đồ Mermaid, orchestrator, agent, quy tắc và script.
- Máy kiểm: `node tools/check-kit.mjs` báo Lỗi 0, Cảnh báo 12 (K1, K10, K11, K14); biên bản này chỉ soát phần máy không bắt được.
- Tự đếm lại: checklist qa-reviewer có 74 mục, 12 họ (REQ 3, TD 10, HITL 3, TI 8, SG 14, EXEC 8, HEAL 4, DEF 7, API 9, FINAL 4, CR 3, CI 1), khớp `CHANGELOG.md`.
- Nguồn chuẩn đã tự đọc lại trong đợt này: ISTQB CTFL v4.0.1 (PDF trên istqb.org) mục 1.4.1 (trang 19), 2.2.3 (trang 30–31), 5.1.3 (trang 49), 5.5 (trang 56–57); OWASP API Security Top 10 2023 (api-security.owasp.org); tài liệu luật `no-skipped-test` của eslint-plugin-playwright.

## Quy ước

Viết tắt đường dẫn trong cột Bằng chứng:

- `pipeline`, `rules-pw`, `tooling`, `mcp`, `guide`: file `*-web-api-playwright.md` tương ứng trong `topics/web-api-playwright/`; `starter/` là `topics/web-api-playwright/starter/`.
- `principles` = `core/pipeline-principles-core.md`; `rules-core`, `kickoff`, `plan-tpl`, `report-tpl`, `lessons-core` = file core tương ứng.
- `orch` = `commands/qa-orchestrator.md`; `executor`, `healer`, `script-gen`, `test-design`, `test-impl`, `bug-reporter`, `qa-reviewer` = file trong `agents/`.

## Checklist

Dùng mục 1–4 của hướng dẫn QA làm danh sách "phải đúng"; kết quả chi tiết ở mục "Đối chiếu hướng dẫn QA" bên dưới.

| Điểm phải đúng | Kết quả | Bằng chứng |
|---|---|---|
| Quyết định 9 (luật lượt 2) nhất quán | Đạt | `principles:110`, `principles:202`, `orch:100`, `pipeline:449` cùng một luật |
| Quyết định 10 (luật trước lần chạy chính thức) nguyên văn | Đạt | `principles:209`, `pipeline:412`, `orch:142`; cùng câu "coi như Lớn" ở `principles:211`, `pipeline:414`, `orch:143` |
| Quyết định 11 (bác vì expected sai) nhất quán | Đạt về đường đi; thiếu review (E-03) | `principles:136`, `pipeline:135`, `pipeline:425`, `orch:173`, `test-impl:91`, `script-gen:162`, `healer:63` |
| Khuôn CSV duy nhất | Đạt về chữ; chưa có máy kiểm tên cột (B-05) | `tooling:172`, `tooling:185` trùng `test-design:106`, `test-impl:54` |
| Không có chế độ bỏ qua HITL | Đạt | `principles:116`, `principles:126`, `pipeline:374` |
| Nhãn env-issue / spec-gap khớp glossary | Đạt | `executor:108-113`, `pipeline:437-438`, `core/glossary-core.md:78` |
| Flaky không chặn bước sau, chặn "xong" | Đạt về câu chữ; thiếu người làm và đường ra (E-01, D-02) | `pipeline:154`, `pipeline:436`, `pipeline:613`, `rules-pw:185` |
| Định nghĩa xong hai nhóm | Một phần (B-01, C-07) | `pipeline:604-627` |
| Code mẫu khớp tài liệu | Một phần (A-01, A-03, A-06, D-03, D-04) | `starter/scripts/*.mjs`, `starter/playwright.config.ts` |

## A. Phát hiện mới (đã kiểm chứng bằng cách đi luồng và đọc script)

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| A-01 | RTM chỉ đọc file `run-*.json` mới nhất. Sau vòng healer, luồng test lại hay bước 6, lần chạy mới nhất là tập con `-g`, nên mọi TC khác hiện "Not run", % AC đạt sai; lần chạy bị lỗi môi trường cũng thành "Failed". Bước 7 vẫn cho xong khi "cảnh báo đã giải thích" | `starter/scripts/build-rtm.mjs:29`, `:55`, `:236-242`; `starter/scripts/run-tests.mjs:48`; `pipeline:307`, `:347`, `:553`; `orch:161`, `:197` | Nghiêm trọng | Bước 7 thêm điều kiện vào: lần chạy mới nhất là chính thức, `scope: full`, khớp commit, không Blocked; không đạt thì executor chạy lại cả feature trước RTM. Hoặc sửa `build-rtm.mjs` gộp kết quả mới nhất của từng TC kể từ lần full gần nhất, và báo lỗi (exit 1) thay vì cảnh báo |
| A-02 | Bug đã biết từ `known-issues.md` (fail đúng assertion) không có nhãn real-bug nên không qua HITL #3; khi không có bug mới, pipeline đi thẳng bước 7, bỏ bước 6: bug không có report, severity chỉ là "mức dự kiến". RTM chỉ cảnh báo khi đã có `defects.md` | `pipeline:78`, `:280`, `:521-523`; `orch:154` ("Bước 6/7") với `orch:221`; `executor:156-157`; `starter/scripts/build-rtm.mjs:62`; `bug-reporter:137`; DoD `pipeline:615` | Lớn | Thêm nhánh: bug đã biết chưa có trong `defects.md` → phiếu HITL #3 (chốt severity) → bước 6. Sửa dòng rẽ nhánh bước 4, sơ đồ 2.1, 2.2, bảng chạy tiếp (cả `orch`). RTM cảnh báo cả khi chưa có `defects.md` |
| A-03 | `test:evidence` là một lần chạy chính thức thứ hai nhưng không ghi `run-results/*.json`: kết quả trong `evidence/README.md` có thể khác kết quả RTM dùng mà không ai so | `starter/scripts/run-evidence.mjs:50-57`, `:128`; `starter/tests/utils/evidence.ts:129-133`; `executor:195-199`; `pipeline:276`; `tooling:126` | Lớn | Cho `run-evidence.mjs` ghi `run-results/evidence-*.json` cùng schema; hoặc web cũng bật `EVIDENCE=1` ngay trong `test:run` như API (`run-tests.mjs:63`). Thêm mục CK-EXEC: kết quả evidence khớp lần chạy RTM dùng |
| A-04 | Code test đổi sau lần chạy, không có lần `test:run` chính thức sau đó, không ai soát: (1) bước 6 script-gen thêm `test.fail()` / cổng, chỉ chạy lại `test:evidence`; (2) luồng test lại gỡ `test.fail()` rồi đi thẳng RTM. Cảnh báo PW-18, PW-19 của script chỉ có ở `test:run`; CK-DEF không có mục cho code | `orch:180`; `pipeline:321`, `:336`, `:542`, `:569-570`; `script-gen:161`, `:163`; `starter/scripts/run-tests.mjs:140-154`; `qa-reviewer:216-223` | Lớn | Sau mỗi lần đánh dấu / gỡ bug: typecheck, lint → executor `test:run --official -g <TC>` → qa-reviewer soát phần code đổi bằng CK-SG-06, CK-SG-11 trong `review-defects.md`. Thêm một mục CK-DEF mới cho code đánh dấu / gỡ bug |
| A-05 | RTM coi bug trạng thái `Fixed` là đã đóng, trong khi vòng đời của kit là `Fixed` → `Retest` → `Closed`; CTFL 5.5 tách "awaiting confirmation testing" với "closed". Bug dev báo sửa nhưng chưa test xác nhận biến mất khỏi "Bug đang mở" và khỏi nhóm 2 của DoD | `starter/scripts/build-rtm.mjs:99`; `bug-reporter:121`; `pipeline:536`, `:625`; CTFL v4.0.1 mục 5.5 trang 57 | Lớn | Chỉ `Closed`, `Rejected`, `Duplicate` là không mở; `Fixed` / `Retest` hiện "chờ test xác nhận". DoD nhóm 2 định nghĩa "đang Open" = mọi trạng thái trừ ba trạng thái trên (`Deferred` ghi riêng, cần quyết định) |
| A-06 | RTM không thấy nhãn flaky: script chỉ ra "Flaky" khi Playwright báo `outcome: flaky` (cần retry), lần chạy chính thức chạy ở máy với `retries: 0`; nhãn flaky nằm trong `triage.md`. TC flaky hiện "Failed", AC hiện "Chưa đạt (có bug)" dù không có bug. Agent lại ghi "RTM nhận ra flaky" | `starter/scripts/build-rtm.mjs:116`, `:237`; `starter/playwright.config.ts:31`; `executor:80`; `pipeline:350` | Lớn | RTM đọc nhãn của mục mới nhất trong `triage.md` (hoặc file nhãn JSON do executor ghi) để hiện Flaky, Blocked (env-issue), needs-manual-fix; tới khi sửa script thì bỏ câu ở `executor:80` và ghi rõ reviewer đếm flaky từ `triage.md` |

## B. Thiếu sót

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| B-01 | DoD và tiêu chí ra không nói gì về TC `manual-only` / `semi-auto`: chỉ yêu cầu TC `automatable` có kết quả. CTFL 5.1.3 nêu "planned tests have been executed" là tiêu chí ra điển hình | `pipeline:612`; `plan-tpl:129`; `executor:174-193`; CTFL v4.0.1 mục 5.1.3 trang 49 | Lớn | Thêm dòng nhóm 1 ở `pipeline` mục 11 và `plan-tpl` mục 7: "Mọi TC `manual-only` / `semi-auto` có kết quả trong `manual-*.json`: Passed, Failed kèm bug đã duyệt, hoặc Blocked có quyết định của người duyệt" |
| B-02 | 74 mục CK chưa phủ: kế hoạch test (qa-reviewer được giao soát ở họp khởi động), luồng test lại và hồi quy (chỉ dùng lại CK-EXEC), Phase 0 và test tay M1–M7 của executor, sửa code sau HITL #3 (A-04), sửa expected theo quyết định 11 (E-03) | `kickoff:195-197`; `pipeline:532-587`; `executor:39-42`, `:171-193`; `qa-reviewer:150-248` | Lớn | Thêm CK-PLAN (mục tiêu, rủi ro → kỹ thuật, tiêu chí vào / ra / tạm dừng đo được, người duyệt), CK-RT (phạm vi hồi quy có phân tích ảnh hưởng, đủ biến thể, TC bug pass thật, người quyết Closed / Reopened), hai mục CK-EXEC mới (test tay, Phase 0), mục CK-DEF mới của A-04; đếm lại bằng `--stats` |
| B-03 | Khuôn `triage.md` "duy nhất" thiếu các mục mà file khác bắt ghi vào đó: "Chạy tay", danh sách `needs-manual-fix`, lý do bác ở HITL #3, "Lỗi code test đã sửa"; bảng Summary chỉ có `passed`, không tách "N Passed + M Failed (bug đã biết)" theo C-13 | `executor:117-159` so với `executor:192`; `orch:162`; `pipeline:309`, `:380`, `:420`, `:284` | Lớn | Thêm vào khuôn: mục `## Chạy tay`, `## needs-manual-fix (chờ người duyệt)`, `## Quyết định HITL #3` (duyệt / bác, nguyên nhân, đường đi), dòng Summary "Passed theo TC / Failed (bug đã biết) / Failed mới" |
| B-04 | Khuôn tối thiểu của `defects.md` thiếu trường CTFL 5.5 liệt kê: ngày thấy lỗi, người báo và vai, định danh đối tượng test (bản build / phiên bản); bảng mục 2 của agent có "bản build" nhưng khuôn mẫu chỉ ghi `<baseURL>, Chromium, ngày` | `bug-reporter:128-135`, `:69`; CTFL v4.0.1 mục 5.5 trang 56–57 | Nhỏ | Thêm dòng `- **Ngày · Người báo (vai)**`, và "bản build / phiên bản hệ thống" vào dòng Môi trường của khuôn |
| B-05 | "Khuôn CSV duy nhất" chưa có máy kiểm tên cột: `check-docs` chỉ so số cột với dòng tiêu đề; `check-kit` không so khung trong agent với `tooling` mục 5. Đổi tên một cột thì RTM đọc ra rỗng mà không báo | `starter/scripts/check-docs.mjs:192-197`; `tooling:167`; `tools/check-kit.mjs:30-47` | Nhỏ | `check-docs` so dòng tiêu đề với khuôn 8 / 16 cột; `check-kit` thêm mục so `test-design:106`, `test-impl:54` với `tooling:172`, `:185` |

## C. Không nhất quán

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| C-01 | Ba bộ tiêu chí severity / priority: C-16 (Critical = sai tiền mọi người dùng ở luồng chính hoặc vượt bảo vệ không cần mật khẩu; P1–P3), bug-reporter mục 3 (Critical rộng hơn: "mất / sai dữ liệu quan trọng, lỗ hổng bảo mật"; P1–P4), khung kế hoạch (P1–P3). Agent sẽ chấm theo bảng của chính nó | `rules-core:218-226`; `bug-reporter:107-117`; `plan-tpl:93-100`; `report-tpl:57` | Lớn | bug-reporter mục 3 trỏ bảng của kế hoạch test (C-16), bảng hiện có đổi thành "Ví dụ"; chọn một thang priority (bỏ P4 hoặc thêm P4 vào C-16, khung kế hoạch, khung báo cáo) |
| C-02 | Việc giao vượt công cụ: test-design không có Bash nhưng phải chạy "script khám phá", thử hết 63 kiểu giỏ bằng script, khám phá API bằng request; executor không có công cụ trình duyệt nhưng phải làm test tay trên "phiên trình duyệt mới" và chụp ảnh; M2, M7 cần "mắt người" mà do agent làm | `test-design:4`, `:15`, `:42`, `:44`; `rules-pw:209`; `mcp:55`, `:71`; `executor:4`, `:179`, `:184`, `:189` | Lớn | Hoặc cấp Bash cho test-design (chỉ chạy thử ra thư mục nháp) và MCP trình duyệt tối thiểu cho executor, sửa bảng `mcp` mục 3; hoặc giao script khám phá cho orchestrator. Kết quả M2, M7 do agent ghi là "đề xuất", người duyệt xác nhận trước khi tính |
| C-03 | Xác nhận flaky ghi "chạy lại 1 lần" nhưng lệnh `--repeat-each=2` chạy 2 lần; không nói 1/2 pass thì gắn nhãn gì | `executor:90`; `rules-pw:184` | Nhỏ | Viết "chạy lại 2 lần (`--repeat-each=2`)"; 2/2 pass mới gắn tạm flaky, 1/2 thì xử lý theo D-02 |
| C-04 | PW-01 (Bắt buộc) ghi "máy: lint `playwright/no-nth-methods`", nhưng luật đang ở mức `warn`, còn cổng của bước 3 là "lint 0 error" | `starter/eslint.config.mjs:28`; `rules-pw:22-24`; `pipeline:165` | Nhỏ | Đổi luật thành `error` (dùng `eslint-disable-next-line … -- <lý do>` cho ngoại lệ, PW-04), hoặc sửa dòng "Kiểm bằng" thành "lint cảnh báo, reviewer CK-SG-03" |
| C-05 | Quyền ghi lệch việc giao: test-impl chỉ được ghi `test-cases.csv`, `test-data.md` nhưng phải cập nhật O-xx, ma trận, `known-issues.md`, viewpoint; orchestrator tự ghi `notes` vào CSV đã duyệt ở HITL #2 | `test-impl:15`, `:21`, `:104`; `orch:180` | Nhỏ | Ghi đủ file được sửa vào "Quyền ghi" của test-impl và nêu chúng phải vào mục "Thay đổi" của review; phần orchestrator ghi `notes` đưa vào phạm vi soát của `review-defects.md` |
| C-06 | Tên file chạy lặp dùng giờ máy, lần chạy chính thức dùng giờ UTC | `starter/scripts/run-stability.mjs:70-72`; `starter/scripts/run-tests.mjs:52-53`; `tooling:75` | Nhỏ | Dùng `getUTC*` trong `run-stability.mjs`, ghi giây như `run-*` |
| C-07 | DoD nhóm 1 đòi "mọi `BUG-xx` có TC bắt và fail đúng assertion", trái với luồng test lại: bug đã `Closed` thì gỡ `test.fail()` và TC pass | `pipeline:611`, `:542` | Nhỏ | Viết "mọi `BUG-xx` chưa đóng có TC bắt và fail đúng assertion; bug đã đóng có TC pass ở lần chạy sau khi gỡ đánh dấu" |
| C-08 | Bài học LC-04 còn mã cũ "L1:", "L7:" trong cột "Lần sau soi chỗ nào", trong khi kit đã bỏ hệ L1–L21 (trùng số với ai-log) | `lessons-core:27`; `qa-reviewer:296` | Nhỏ | Thay bằng mã quy tắc tương ứng (C-06, C-03 / C-05) |
| C-09 | PW-37 gọi API9 là "quản lý phiên bản"; OWASP API9:2023 là "Improper Inventory Management" (danh mục host, phiên bản, endpoint debug); BACKLOG gọi "quản lý tài sản API" | `rules-pw:362`; `BACKLOG.md:26`; OWASP API Top 10 2023 | Nhỏ | Thống nhất "quản lý danh mục API (host, phiên bản, endpoint cũ)" ở cả hai chỗ |

## D. Sai kỹ thuật, sai chuẩn

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| D-01 | Luồng test lại chọn bộ hồi quy theo `git diff --stat` của repo test (spec, Page Object, fixture, config). Bản sửa nằm ở code sản phẩm của dev, không nằm trong repo test: diff thường rỗng, bộ hồi quy bỏ sót đúng chỗ bị ảnh hưởng. CTFL 2.2.3 yêu cầu phân tích ảnh hưởng của thay đổi trên phần mềm | `pipeline:538-541`; `orch:197`; CTFL v4.0.1 mục 2.2.3 trang 30–31 | Nghiêm trọng | Chọn hồi quy theo phân tích ảnh hưởng của bản sửa: phần dev báo đổi (ghi ở `defects.md` hoặc hỏi qua `q-and-a.md`) → TC cùng AC, màn hình / endpoint, TC đi qua phần đó, cộng `@smoke`; không rõ phạm vi thì chạy cả feature. Bảng theo `git diff` chỉ cho khi code test đổi |
| D-02 | Tiêu chí flaky "chạy lại thấy pass" không tách được lỗi chập chờn của sản phẩm (race, tranh chấp dữ liệu) với lỗi của test: nhãn flaky đi thẳng RTM, không qua HITL #3, trái câu "không chắc thì chọn real-bug" và nguyên tắc lỗi xảy ra x/N lần vẫn là failure | `executor:88-91`, `:106`; `rules-pw:184`; `pipeline:132`, `:436` | Lớn | Gắn flaky chỉ khi có bằng chứng nguyên nhân ở phía test (chờ thiếu, dữ liệu dùng chung, thứ tự); chưa loại trừ được nguyên nhân sản phẩm thì gắn real-bug kèm tần suất x/N, đưa HITL #3. Danh sách flaky luôn có mặt trong phiếu HITL #3 để người duyệt thấy |
| D-03 | Lần chạy chính thức không có trace: cấu hình đặt `trace: 'on-first-retry'` và ở máy `retries: 0`, script không truyền `--trace`. Trong khi triage đòi trace làm bằng chứng và PW-21 đòi "so trace lần fail với lần pass" | `starter/playwright.config.ts:31`, `:46`; `starter/scripts/run-tests.mjs:60`; `rules-pw:185`; `executor:103`, `:138` | Lớn | Lần chạy chính thức và lần xác nhận flaky dùng `--trace=retain-on-failure` (hoặc đặt trong cấu hình); triage ghi đường dẫn trace; trace coi là dữ liệu nhạy cảm theo C-42 |
| D-04 | Máy không chặn `test.fixme()`: luật `playwright/no-skipped-test` chỉ chặn `.fixme()` khi đặt `disallowFixme: true` (đã đọc tài liệu luật), cấu hình không đặt. PW-07 (Bắt buộc) lại ghi máy kiểm bằng luật này | `starter/eslint.config.mjs:30`; `rules-pw:64-66` | Lớn | Đặt `['error', { allowConditional: true, disallowFixme: true }]` (kiểm lại với bản plugin đang khóa), chạy thử lint trên một file có `test.fixme` |
| D-05 | Cấu hình web trên CI có `retries: 2`: test chập chờn pass ở lần retry, job xanh; DoD chỉ đòi "CI xanh", không yêu cầu đọc số flaky của CI | `starter/playwright.config.ts:31`; `pipeline:618`; `guide:721` | Nhỏ | DoD ghi "CI xanh và 0 test flaky trong báo cáo CI"; CK-EXEC-05 đọc số flaky của lần chạy CI gần nhất |
| D-06 | RTM cảnh báo "số test trong lần chạy khác số TC" bất cứ khi nào feature có TC làm tay, vì so với mọi TC của CSV: cảnh báo thường trực dễ bị "giải thích" cho qua, che cảnh báo thật | `starter/scripts/build-rtm.mjs:56`; `pipeline:347` | Nhỏ | So `summary.total` với số TC `automatable`; TC làm tay so với `manual-*.json` |

## E. Quy trình

| # | Vấn đề | Bằng chứng | Mức | Đề xuất sửa |
|---|---|---|---|---|
| E-01 | Flaky chặn "xong" nhưng không bước nào làm việc chốt flaky: orchestrator không gọi lại executor để chạy `test:stability`, không nói kết quả đi đâu (script → healer, sản phẩm → HITL #3, chưa rõ → cách ly theo PW-31), bảng chạy tiếp không có dòng. Feature có flaky kẹt ở DoD | `pipeline:132`, `:154`, `:280`, `:613`; `orch:50`, `:154`; `executor:91`; `rules-pw:185` | Lớn | Thêm thẻ "Chốt flaky" trước bước 8: executor chạy `test:stability --official -g <TC> N≥10` (web thêm `--cpu 4`), có trace; ra đúng một trong: bỏ nhãn kèm nguyên nhân gốc / script-issue → bước 5 / real-bug x/N → HITL #3 / người duyệt quyết cách ly (PW-31). Thêm vào sơ đồ 2.2, `orch`, bảng chạy tiếp |
| E-02 | Không có tiêu chí cho kết luận Đạt / Cần sửa / Phải làm lại, trong khi kết luận này quyết vòng làm lại (tối đa 1 lần) và việc dừng pipeline. Hai lượt review cùng phát hiện có thể ra kết luận khác nhau | `qa-reviewer:22`, `:277`; `principles:186-188`; `doc-standard-core.md:265` | Lớn | Thêm bảng vào `principles` mục 4.2: Phải làm lại khi đầu ra sai phạm vi / sai test basis hoặc Nghiêm trọng lan ra phần lớn đầu ra; Cần sửa khi còn Nghiêm trọng hoặc Lớn sửa được cục bộ; Đạt khi chỉ còn Nhỏ, Nghi ngờ đã có cách kiểm |
| E-03 | Đường quyết định 11: test-impl sửa expected rồi đưa thẳng người duyệt (HITL #2 thu nhỏ), không qua máy kiểm và qa-reviewer, trái luật "sau mỗi bước có sinh testware gọi qa-reviewer"; cũng không nói đặt `hitl_pending`. Đây đúng là chỗ expected đã sai một lần | `pipeline:425`; `orch:173`; `test-impl:91`; `principles:184` | Lớn | Chèn bước: máy kiểm → qa-reviewer soát riêng TC đó (CK-TI-03, so Q&A nguyên văn) vào mục "Sửa expected sau HITL #3" của `review-test-impl.md` → đặt `hitl_pending = "HITL #2"` → người duyệt |
| E-04 | Bảng chạy tiếp thiếu trạng thái: tạm dừng vì env-issue, chờ quyết định `needs-manual-fix`, chờ chốt flaky, chờ đánh dấu bug sau bước 6. HITL #1 suy từ "không còn câu blocking Open": file trạng thái không commit, mất file thì feature chỉ có câu non-blocking (hoặc "Không có câu hỏi") nhảy qua HITL #1 | `pipeline:510-528`; `orch:209-226`; `principles:250`; `test-design:157` | Lớn | Ghi mốc cổng vào file có commit (`q-and-a.md`: "Chốt: HITL #1, ngày"; `triage.md`: mục quyết định HITL #3) và cho bảng chạy tiếp đọc mốc đó; thêm 4 dòng trạng thái còn thiếu ở cả `pipeline` và `orch` |
| E-05 | HITL #3 cho "duyệt một số TC" (`approved: TC-001, TC-003`) nhưng không nói TC còn lại là gì: không duyệt, không bác, không lý do, không đường đi; real-bug có thể rơi khỏi luồng | `pipeline:380`, `:405`; `orch:169-174` | Lớn | Duyệt một phần thì orchestrator phải hỏi lại từng TC còn lại (bác kèm nguyên nhân theo mục 5.3, hoặc hoãn kèm lý do ghi `triage.md`); không đóng HITL #3 khi còn TC real-bug chưa có quyết định |
| E-06 | Họ CK-REQ gắn "Khuyến nghị" trong khi dạng AC `- **AC-n**:` là điều kiện vào Bắt buộc của bước 1 và CK-KICKOFF-16 | `qa-reviewer:152`; `pipeline:201`; `kickoff:194` | Nhỏ | Bỏ nhãn Khuyến nghị ở CK-REQ-01 (giữ cho 02, 03 nếu muốn) |

## Đối chiếu hướng dẫn QA mục 6 (phát hiện trên bản gom)

| Mã | Trạng thái | Bằng chứng ở 96feb05 |
|---|---|---|
| F-01 | Đã sửa | Hệ mã C / PW / LC / LPW / CK, mã gốc ở dòng Nguồn; còn sót mã L ở C-08 |
| F-02 | Đã sửa (thiếu máy kiểm, B-05) | `tooling:167-197`; khung agent trùng chữ |
| F-03 | Đã sửa | `tooling:75`; PW-20 `rules-pw:172-180` |
| F-04 | Đã sửa | Chi tiết Playwright ở core chỉ còn dạng "ví dụ" (`principles:13`, `rules-core:81`) |
| F-05 | Đã sửa | `healer:25`; `pipeline:172-177` |
| F-06 | Đã sửa (thiếu review ở nhánh 2, E-03) | `principles:131-137`; `pipeline:418-426` |
| F-07 | Đã sửa | `pipeline:298`; `orch:160`; CK-HEAL |
| F-08 | Đã sửa | `pipeline:528-530`; `principles:259` |
| F-09 | Đã sửa | `plan-tpl`; `kickoff:192-197` có cổng người duyệt |
| F-10 | Đã sửa | `pipeline:589-602`; `report-tpl` |
| F-11 | Đã sửa (B-01) | `pipeline:604-629`, `plan-tpl:125-139` cùng 2 nhóm |
| F-12 | Một phần | Câu chữ đúng (`pipeline:436`, PW-21); chưa có người làm, đường ra (E-01, D-02) |
| F-13 | Đã sửa | `pipeline:612` |
| F-14 | Đã sửa | `principles:116`, `:126`, `:302` |
| F-15 | Đã sửa (lệch nhỏ "Bước 6/7" ở `orch:154`, A-02) | `pipeline:14` |
| F-16 | Một phần | Bảng chạy tiếp chép ở `pipeline:508-528` và `orch:207-226`; luật quyết định 10 chép 3 nơi; có ghi "sửa cả hai cùng commit" |
| F-17 | Đã sửa | C-24 `rules-core:283-291` |
| F-18 | Đã sửa | `principles:187`; `pipeline:448` |
| F-19 | Đã sửa | `pipeline:225`; CK-TI-08 |
| F-20 | Đã sửa | `check-kit` K4 Lỗi 0 |
| F-21 | Đã sửa | 3 agent `*-playwright` |
| F-22 | Đã sửa | CK-EXEC-06, CK-EXEC-07 |
| F-23 | Đã sửa (B-02 cho phần còn thiếu) | CK-REQ, CK-HITL, CK-HEAL, CK-FINAL |
| F-24 | Một phần | C-16 có ở core; bảng khác ở bug-reporter (C-01) |
| F-25 | Đã giải | Quyết định 10 |
| F-26 | Đã sửa (C-03) | PW-21 |
| F-27 | Đã sửa | C-37, C-38 viết dạng chung |
| F-28 | Đã sửa | `pipeline` mục 13 tự đứng được |
| F-29 | Đã sửa | `CHANGELOG.md:7` đếm bằng `--stats` |
| F-30 | Đã giải | Quyết định 17; `doc-standard-core.md:137-143` |
| F-31 | Đã sửa | `principles:191-200` |
| F-32 | Đã sửa | `doc-standard-core.md:180-228`; 7 agent |
| F-33 | Đã sửa | `orch:84` |
| F-34 | Đã sửa | `core/glossary-core.md:58-59` |
| F-35 | Đã sửa | `qa-reviewer:86` |
| F-36 | Đã sửa | `CHANGELOG.md:64` |
| F-37 | Đã sửa | `doc-standard-core.md:1-8` |
| F-38 | Đã sửa | `rules-core:82`; PW-01 |
| F-39 | Đã sửa | `healer:67` |
| F-40 | Đã sửa | `principles:245` |
| F-41 | Đã sửa | C-28 (Khuyến nghị) |
| F-42 | Đã sửa | `tooling:232-237` |

Tổng: 39 đã sửa hoặc đã giải, 3 một phần (F-12, F-16, F-24), không mục nào bị bỏ. Phần còn lại của hướng dẫn QA:

- Mục 3.2 (checklist theo bước): có đủ các họ đề xuất; còn thiếu phần ở B-02.
- Mục 4.1 (sơ đồ): ý 1, 4, 5, 8 đạt; ý 2 một phần (máy kiểm gộp chung nút với qa-reviewer ở sơ đồ 2.1, tách ở sơ đồ tuần tự của `principles` mục 4); ý 3 một phần (bước 9 không có nút review `review-completion.md`); ý 6 một phần (vòng hỏi lại ở luồng test lại không có giới hạn); ý 7 một phần (định nghĩa xong không có trên sơ đồ). D-1 đến D-7 đã sửa.
- Mục 4.3 (máy kiểm sơ đồ khớp bảng bước): chưa làm, `check-kit` K14 chỉ kiểm `classDef` và loại sơ đồ, cũng chưa có trong `BACKLOG.md`. Đề xuất thêm BL mới.
- Mục 5 (mẫu testware): theo quyết định 15, đạt.

## Đối chiếu hướng dẫn QA mục 7 (41 đề xuất bổ sung)

| Mã | Trạng thái | Nơi trong kit |
|---|---|---|
| ADD-01 | Hoãn (BL-01) | Chấp nhận: đổi hợp đồng script RTM / máy kiểm |
| ADD-02 → ADD-07 | Có | `doc-standard-core.md` mục 9; C-15; C-08; C-42; C-45, CK-CLOSE-03; `principles` mục 9, CK-CLOSE-01 → 06 |
| ADD-08, ADD-25 | Có (sai kỹ thuật ở D-01) | `pipeline` mục 9 |
| ADD-09 | Hoãn (BL-02) | Đúng theo kết luận "chuyển PM" |
| ADD-10, ADD-11 | Có | `principles` mục 7 |
| ADD-12, ADD-14 | Có | CK-CLOSE-04; C-46, CK-TI-06 |
| ADD-13 | Gộp | vào PW-34 |
| ADD-15 → ADD-23 | Có | PW-28 → PW-36 (ADD-17 một phần, phần RTM ở BL-04) |
| ADD-24 | Hoãn (BL-03) | Nên làm sớm ở v0.1.1 như đã ghi: A-01, A-04 cho thấy C-05 hiện chỉ có reviewer giữ |
| ADD-26 → ADD-28 | Có (ADD-28 thiếu người làm, E-01) | Phase 0 của executor; nhãn env-issue / spec-gap; PW-21 |
| ADD-29, ADD-30 | Có | `healer:57`, `:59` |
| ADD-31 → ADD-35 | Có | PW-37, CK-API-08; PW-38; CK-SG-13; mục charter của test-design, CK-TD-10; bug API ở bug-reporter |
| AGT-01 | Có (không thêm agent) | `report-tpl:17`; CK-CLOSE-05 |
| AGT-02 | Bác (BL-09) | Đúng kết luận |
| TPL-01 → TPL-03 | Có | `report-tpl`; charter ở test-design; CK-CI-01, `guide` mục 13.5 |
| TPL-04 | Hoãn (BL-08) | Chấp nhận; lưu ý PW-31 đòi "mục theo dõi" mà chưa có chỗ ghi |

Tổng: 36 mã có trong kit (ADD-13 gộp vào PW-34, ADD-17 một phần), 4 hoãn đúng lý do (ADD-01, ADD-09, ADD-24, TPL-04), 1 bác (AGT-02). Không có mã bị bỏ sót.

## Đã kiểm chứng, đạt (không cần sửa)

- Ba cổng HITL và cổng commit có người quyết, lựa chọn, nơi ghi (`pipeline:376-381`); phiếu HITL tóm tắt qua qa-reviewer (CK-HITL).
- Lần chạy chính thức bị script chặn khi thiếu `--official` ở cả 3 script (`run-tests.mjs:22`, `run-evidence.mjs:33`, `run-stability.mjs:24`).
- Cổng `gateThenFail` và cảnh báo lỗi giống lỗi code test trong test bug đã biết khớp PW-18, PW-19 (`known-bug.ts:18-25`, `run-tests.mjs:140-154`); RTM ghi test `test.fail()` là Failed và "Passed (bug có vẻ đã sửa)" khi pass bất ngờ (`build-rtm.mjs:236-242`), đúng C-13.
- Healer không được sửa expected, skip, đụng `test.fail()`; có `reclassify` và `needs-manual-fix` (`healer:61-73`).
- Tiêu chí tạm dừng / chạy lại có ở `principles` mục 8 và khung kế hoạch mục 7, khớp CTFL 5.1.3.

## Việc cần làm trước khi gắn tag (xếp theo mức)

1. Nghiêm trọng: A-01 (RTM từ lần chạy đủ và khớp code), D-01 (chọn hồi quy theo phân tích ảnh hưởng của bản sửa).
2. Lớn, ảnh hưởng kết quả đo: D-02, E-01 (flaky), A-02 (bug đã biết không có report), A-04, A-05, A-06, A-03, D-03, D-04.
3. Lớn, quy trình và tài liệu: E-02, E-03, E-04, E-05, B-01, B-02, B-03, C-01, C-02.
4. Nhỏ: ghi bảng "Xử lý sau review", sửa được ở v0.1.1 nếu người dùng duyệt Backlog.

## Kết luận

**Cần sửa.** Khung quy trình đúng hướng ISTQB và các quyết định 9, 10, 11 đã hiện nhất quán ở mọi nơi. Nhưng nối giữa tài liệu và code mẫu còn hở ở đúng chỗ đo: RTM lấy lần chạy tập con, bộ hồi quy chọn theo repo test, flaky không có đường ra, bug đã biết có thể không qua HITL #3. Sửa 2 phát hiện Nghiêm trọng và nhóm Lớn ở mục 2 trên rồi qa-reviewer kiểm lại lượt 2 phần thay đổi; không cần làm lại kit.

## Xử lý sau review

| # | Cách xử lý | Trạng thái | File:dòng |
|---|---|---|---|
