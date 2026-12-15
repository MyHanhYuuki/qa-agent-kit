# Thử copy kit và 10 câu kiểm hiểu, v0.1 (bản lưu)

Lần thử copy kit vào đồ án nháp theo `AGENTS.md`; agent mới chỉ đọc bản copy trả lời 10 câu kiểm hiểu.

- **Ngày · Phiên bản**: 2026-12-13 · `9345509`, trước đợt sửa
- **Kết quả**: 48 file; 10/10 câu trả lời được, 7 câu có chỗ lệch giữa các file
- **Mã phát hiện**: ST-01 đến ST-20 (`core/sources-core.md` mục 7.3)
- **Chỉ ở kit**: không copy sang đồ án; đường dẫn máy đổi thành "thư mục đồ án nháp"

## Bản gốc: Thử độ tự giải thích của qa-agent-kit: topic web-api-playwright

Đồ án thử: thư mục đồ án nháp. Kit chỉ đọc `AGENTS.md`, bảng copy ở `core/kickoff-checklist-core.md` mục 2 và (bắt buộc để biết agent nào phải copy) mục 3 của `topics/web-api-playwright/pipeline-web-api-playwright.md`. Từ bước 3 chỉ đọc file trong đồ án thử.

## Bước 1: copy

Kết quả: 48 file (8 trong `.claude/`, 25 trong `docs/qa-kit/`, 15 code mẫu ở gốc repo). Khớp con số "48 file sang đồ án" mà `check-kit.mjs` K17 giả lập.

- 7 agent: test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter, qa-reviewer → `.claude/agents/`.
- `commands/qa-orchestrator.md` → `.claude/commands/`.
- 9 file core (trừ README và khung bản đồ), 10 file md của topic → `docs/qa-kit/` giữ tên.
- 5 README đổi tên: `readme-agents.md`, `readme-commands.md`, `readme-core.md`, `readme-web-api-playwright.md`, `readme-starter-web-api-playwright.md`.
- `core/template-qa-kit-map-core.md` → `docs/qa-kit/README.md`: đã lấy phần trong khung ````markdown và thay `<vX.Y.Z>` = v0.1.0, `<topic>`, `<số agent>` = 7.
- `starter/` (trừ README) → gốc repo, giữ cây `scripts/`, `tests/`.

Chỗ mơ hồ / khó làm theo:

1. Đề bài chỉ cho đọc `AGENTS.md` + bảng copy, nhưng dòng đầu của bảng ("chỉ agent có trong bảng Agent tham gia của pipeline topic") buộc phải mở `pipeline-web-api-playwright.md` mục 3 ở kit. Bảng copy không tự đủ; nên liệt kê luôn 7 agent của topic ngay trong bảng (hoặc trong `readme-web-api-playwright.md` của kit).
2. Trong bảng vai có dòng "7 | orchestrator" nhưng không có file `agents/orchestrator.md`; người đọc phải tự hiểu orchestrator là lệnh trong `commands/`. Nên ghi chú "orchestrator = lệnh, không phải file agent".
3. "Điền khung thành bản đồ": khung nằm trong file mẫu có phần "Cách dùng" và "Nguồn" bên ngoài; bảng copy không nói rõ phải bỏ phần ngoài khung. Tôi chỉ giữ phần trong khung.
4. "Chỉnh theo `tooling-<topic>.md`" ở bước copy code mẫu: việc chỉnh phụ thuộc hệ thống test thật (baseURL, Page Object, `tests/data/bugs.ts`…) nên không làm được lúc copy; tôi copy nguyên, để việc chỉnh cho bước 0 (CK-KICKOFF-11).
5. `AGENTS.md` mục 3 và kickoff mục 2 ghi khác chữ một chút ở dòng code mẫu ("mục Code mẫu: việc cần chỉnh" so với "hướng dẫn trong tooling"), không mâu thuẫn.
6. Thư mục đồ án thử chưa tồn tại (đề bài nói "empty folder"); đã tạo mới.

## Bước 2: máy kiểm

- `node tools/check-kit.mjs --help`: **không có `--help`**; lệnh bỏ qua cờ lạ và chạy kiểm cả kit. Kết quả: Lỗi 0, Cảnh báo 12 (K1 ×2 mở đầu > 85 từ ở `kickoff-checklist-core.md`, `rules-core.md`; K10 ô 319 ký tự ở healer; K11 ×8 agent dài hơn bản P 24–60 %; K14 `classDiagram` ở guide-automation). K13 bỏ qua vì thiếu `--source-p`.
- Cờ có thật (đọc phần phân tích tham số): `--verbose`, `--stats`, `--mermaid[=dir]`, `--source-p=dir`. `ROOT` cố định là thư mục kit; **không có cờ nào để kiểm một đồ án đã copy**. K4 kiểm link trên "bản copy giả lập" trong bộ nhớ, K17 chỉ báo "topic web-api-playwright: 48 file sang đồ án". Vì vậy không chạy được K4/K17 lên thư mục thử.
- Thay vào đó chạy máy kiểm tài liệu của đồ án (`scripts/check-docs.mjs`, đúng cái CK-KICKOFF-09 nhắc):
  - `node scripts/check-docs.mjs` (mặc định) **crash** `ENOENT ... scandir 'qa-runs'` trên đồ án mới (chưa có `qa-runs/`). Đồ án mới chạy theo `CLAUDE.md` sẽ gặp lỗi này ngay.
  - `node scripts/check-docs.mjs --repo`: 0 ERROR, 10 WARN (chỉ kiểm 11 "trình bày thân bài": dòng văn xuôi > 400 ký tự, danh sách viết liền). Link tương đối trong `docs/qa-kit/` đều mở được (✅ kiểm 2).

## Bước 3: trả lời 10 câu hỏi

### 1. Sau HITL #2, bước tiếp theo là gì và agent nào làm?

- **Duyệt** ("HITL #2 approved"): orchestrator đổi `status` mọi TC thành `approved`, đặt `hitl_pending = null`, rồi sang **Bước 3: script-gen-playwright** viết Page Object và `tests/specs/<feature>.spec.ts`; tự kiểm `--list`, `typecheck`, `lint` 0 error, không chạy test. Sau đó qa-reviewer soát (`review-script-gen.md`) và áp "Luật trước lần chạy chính thức" (không có HITL).
- **Góp ý** ("HITL #2 feedback: …"): gọi lại `test-impl` kèm góp ý; không giới hạn số vòng, người duyệt quyết khi nào dừng.
- Nguồn: `.claude/commands/qa-orchestrator.md` mục "HITL #2: duyệt test design" và "Bước 3"; `docs/qa-kit/pipeline-web-api-playwright.md` mục 3 (bảng vai), mục 6.2 (góp ý HITL #2), mục 8.2 (dòng "Mọi TC dùng được ở trạng thái approved … → Bước 3"); `.claude/agents/test-impl.md` ("Orchestrator gọi script-gen-playwright sau HITL #2").
- Lệch nhỏ: pipeline mục 5.1 ghi người quyết HITL #2 là "QA lead", orchestrator ghi "người dùng duyệt". Không trái nhau nếu QA lead = người dùng, nhưng không nói rõ.

### 2. Ai được chạy lệnh có `--official`? Khi nào được chạy chính thức sau review script-gen?

- **Ai**: chỉ **executor-playwright** (PW-20, Bắt buộc). Gồm `npm run test:run`, `test:evidence`, `test:stability` với `--official` (hoặc `QA_OFFICIAL_RUN=1`). Chạy thử, chạy server giả, chạy của reviewer dùng `npx playwright test <spec> -g "<TC>"` ra thư mục nháp. Orchestrator "giao" executor-playwright chạy, kể cả lần chạy lại sau healer và chụp lại evidence ở bước 6.
  - Nguồn: `docs/qa-kit/rules-web-api-playwright.md` PW-20; `.claude/commands/qa-orchestrator.md` mục "Review sau mỗi bước" (gạch đầu dòng "Chạy thử không được ghi vào qa-runs/"); `.claude/agents/qa-reviewer.md` dòng 12; `docs/qa-kit/glossary-web-api-playwright.md` "Lần chạy chính thức"; `scripts/run-tests.mjs` (từ chối khi thiếu cờ).
  - Lưu ý: script chỉ chặn khi **thiếu cờ**, không biết ai gọi; "chỉ executor" là quy ước, kiểm sau bằng `triggered_by` ở review.
- **Khi nào được chạy chính thức sau review script-gen-playwright** (Luật trước lần chạy chính thức, quyết định chủ kit 10, không có HITL):
  - Còn **Nghiêm trọng** hoặc **Lớn**: sửa xong, qa-reviewer kiểm lại phần đã sửa, rồi mới chạy.
  - Còn **Nghi ngờ**: kiểm trước bằng lần chạy thử (`npx playwright test -g`, không ghi `qa-runs/`), xếp lại thành mức thật, áp luật theo mức đó. Nghi ngờ không kiểm nhanh được mà liên quan oracle, `test.fail()` hay số test đã chạy → coi như Lớn (chặn); các trường hợp khác được chạy tiếp nhưng ghi "chưa kiểm" và báo người dùng.
  - Chỉ còn **Nhỏ**: được chạy chính thức, ghi vào bảng "Xử lý sau review" để sửa sau.
  - Kết luận review là "Phải làm lại": làm lại tối đa 1 lần trước.
  - Nguồn: `docs/qa-kit/pipeline-web-api-playwright.md` mục 5.2; `docs/qa-kit/pipeline-principles-core.md` mục 4.3; `.claude/commands/qa-orchestrator.md` mục "Bước 3".
  - Không đầy đủ: câu "Các trường hợp khác được chạy tiếp, nhưng ghi 'chưa kiểm'…" có ở orchestrator và principles 4.3 nhưng **thiếu ở pipeline mục 5.2** (bản topic chỉ có nửa đầu).

### 3. Bug mới khác biến thể của bug đã biết thế nào; đánh số; ai thêm `test.fail()`?

- **Phân biệt**: cùng thành phần / cùng chỗ sửa → biến thể của bug cũ, **giữ số cũ**; khác form / khác điểm kiểm → **cấp số mới**; ghi lý do trong `known-issues.md`. Nguồn: `pipeline-web-api-playwright.md` mục 7 ý 4.
- **Đánh số**: `BUG-xx` chung cả repo, nối tiếp số lớn nhất trong mọi `qa-runs/*/known-issues.md`; số trống tiếp theo ghi ở `CLAUDE.md` của đồ án (khung có dòng "Số BUG-xx trống tiếp theo: BUG-01"). Nguồn: pipeline mục 7 ý 4, bảng "Mã của sản phẩm"; `.claude/agents/test-design.md` (known-issues); `kickoff-checklist-core.md` mục 4 (khung CLAUDE.md).
- **Biến thể trong test**: mở rộng TC đang bắt bug bằng `expect.soft`, không tạo TC mới, chụp lại evidence mọi biến thể. Nguồn: orchestrator "Bước 6"; pipeline bước 6; `script-gen-playwright.md`.
- **Ai thêm `test.fail()`**: **script-gen-playwright** (hoặc cổng `gateThenFail()` theo PW-18, tag `@BUG-xx`, `tests/data/bugs.ts`), do orchestrator giao sau HITL #3; câu đầu cột `notes` do **orchestrator** ghi. healer-playwright bị cấm thêm/dời/xoá `test.fail()`. Nguồn: orchestrator "Bước 6"; `.claude/agents/script-gen-playwright.md` mục "Sau HITL #3"; `.claude/agents/healer-playwright.md` "Ranh giới"; PW-17, PW-18.
- **Mâu thuẫn tiềm ẩn**: `.claude/agents/bug-reporter.md` mục "Một bug một report" ghi "bug đã có ticket ở tính năng khác (vd **biến thể ở trang khác**): gộp vào ticket cũ", trong khi pipeline mục 7 ghi "khác điểm kiểm → cấp số mới". Trang khác có phải "điểm kiểm khác" không? Hai chỗ có thể cho hai kết luận khác nhau. Ngoài ra `rules-core.md` C-06 chỉ nói "thử biến thể", không nói quy tắc đánh số.
- Thiếu: ai quyết "biến thể hay bug mới" (test-design? bug-reporter? người duyệt ở HITL #3?) không ghi rõ.

### 4. Gặp phát hiện không tái hiện được (flaky) thì làm gì; có chặn bước sau, có chặn "xong" không?

Câu hỏi gộp hai khái niệm mà tài liệu tách riêng:

- **Test flaky** (fail rồi pass khi chạy lại riêng):
  - Executor-playwright chạy lại riêng test đó ở lần chạy thử (`npx playwright test <spec> -g "TC-xxx" --repeat-each=2`); pass thì gắn nhãn tạm `flaky`.
  - **Không chặn bước sau** (đi tiếp bước 6/7).
  - **Chặn điều kiện xong** của feature: trước khi xong, chốt bằng chạy lặp không retry `npm run test:stability -- <feature> --official [N] [--cpu 4]`, so trace fail/pass, ghi ≥ 2 giả thuyết; không tăng `retries`. RTM không tính flaky là đạt.
  - Nguồn: `pipeline-web-api-playwright.md` mục 6.1 (nhãn `flaky`), mục 11 nhóm 1 ("Không còn test chập chờn chưa rõ nguyên nhân"); `rules-web-api-playwright.md` PW-21; `.claude/agents/executor-playwright.md` Phase 2 `flaky`; orchestrator sơ đồ Pipeline ("flaky → ghi nhận, không chặn bước sau (chặn điều kiện xong)").
  - **Xung đột hiệu lực**: pipeline 6.1 và mục 11 ghi "chặn điều kiện xong" không kèm nhãn, tức Bắt buộc; PW-21 và executor-playwright ghi phần "chốt flaky bằng chạy lặp trước điều kiện xong" là **Khuyến nghị**. Không rõ được bỏ qua (kèm lý do) hay không.
  - Lệch nhỏ: pipeline 6.1 ghi flaky "Đi tiếp: Bước 7", orchestrator ghi "Bước 6/7".
- **Phát hiện review không tái hiện được** (orchestrator/bên sửa không tái hiện được một phát hiện của qa-reviewer): không tự đóng; trao đổi lại với qa-reviewer, rồi báo người dùng 3 ý (không tái hiện ở điểm nào, chốt thế nào, phương án). Chặn việc làm tiếp tới khi báo người dùng. Nguồn: `pipeline-principles-core.md` mục 5; orchestrator mục "Khi không tái hiện được…"; `qa-reviewer.md` mục 6b; C-26.
- Bug không tái hiện được ở bước 6: bug-reporter không được tự bỏ (`bug-reporter.md` "Không được"); cần tái hiện ≥ 2 lần; không thấy hướng xử lý khi không tái hiện được.

### 5. HITL #3 bác bug vì expected viết sai: luồng; healer có được sửa expected; bác lần nữa?

- **Luồng** (Bắt buộc, quyết định chủ kit 11): orchestrator ghi lý do bác vào `triage.md` → **test-impl** chỉ sửa expected của TC đó theo câu trả lời đã duyệt, ghi lý do ở câu sau của `notes`, đặt `status = draft` → người duyệt duyệt lại riêng TC đó (**HITL #2 thu nhỏ**) → **script-gen-playwright** sửa code chỉ TC đó → soát phần sửa theo luật trước lần chạy chính thức → **executor-playwright** chạy lại.
- **Healer**: **không** được sửa expected. Nếu healer thấy expected có vẻ sai: không sửa, ghi vào `healing-log.md` để orchestrator chuyển test-impl.
- **Bác lần hai cho cùng TC vì expected sai**: dừng, báo người dùng (Khuyến nghị). Mỗi TC chỉ đi một lần qua vòng test-impl → HITL #2 thu nhỏ → script-gen.
- Nguồn: `pipeline-web-api-playwright.md` mục 5.3, mục 6.2 dòng "Bug bị bác vì expected sai"; orchestrator mục "HITL #3"; `.claude/agents/test-impl.md` (gọi lại vì expected sai); `.claude/agents/script-gen-playwright.md`; `.claude/agents/healer-playwright.md` "Ranh giới"; PW-07.
- Nhất quán giữa các file. Thiếu: "báo người dùng" rồi người dùng có những lựa chọn gì thì không ghi.

### 6. Khi nào cần chạy review lượt 2?

- Chỉ khi lượt 1 còn phát hiện **Nghiêm trọng** hoặc **Lớn** (sau khi đã sửa theo review). Lượt 2 chỉ soát phần đã sửa (`git diff`), thêm mục `## Kiểm lại lượt 2`. Chỉ còn Nhỏ hoặc Nghi ngờ: orchestrator **tự kiểm** từng dòng "Xử lý sau review", ghi `## Orchestrator tự kiểm`; vẫn trình người dùng trước khi push.
- Nguồn: `pipeline-principles-core.md` mục 4.2 (luật lượt 2), sơ đồ mục 4; orchestrator mục "Review sau mỗi bước"; `glossary-core.md` "Lượt 2"; `qa-reviewer.md` mục cuối; `pipeline-web-api-playwright.md` mục 6.2.
- Nhất quán. Điểm cần để ý: Nghi ngờ ở luật lượt 2 không kích hoạt lượt 2, còn ở luật trước lần chạy chính thức Nghi ngờ liên quan oracle / `test.fail()` bị coi như Lớn. Hai luật áp ở hai chỗ khác nhau (principles 4.3 có ghi "Luật này không thay luật lượt 2") nên không trái, nhưng dễ nhầm.

### 7. Healer sửa tối đa bao nhiêu vòng mỗi TC; hết vòng thì sao?

- Tối đa **2 vòng mỗi TC**. Orchestrator đếm ở `heal_counters` trong `.qa-state.json` (healer không tự cập nhật). `heal_counters[tc] >= 2` → `needs-manual-fix`: ghi riêng trong `triage.md`, không tính Passed, đưa vào "Cần người dùng quyết" kèm đề xuất của healer; chặn điều kiện xong tới khi người duyệt quyết. Bug bị bác vì "báo nhầm do code test sai" quay lại healer cũng tính vào `heal_counters`.
- Nguồn: `pipeline-web-api-playwright.md` bước 5, mục 6.1, 6.2; orchestrator "Vòng lặp healer"; `.claude/agents/healer-playwright.md` "Giới hạn vòng sửa"; `pipeline-principles-core.md` mục 1 bảng vai.
- Lệch nhỏ: `pipeline-web-api-playwright.md` dòng 98 dẫn "healer tối đa 2 vòng mỗi TC (**mục 2.2**)", nhưng giới hạn nằm ở mục 6.2 (mục 2.2 là sơ đồ). Ai gắn nhãn `needs-manual-fix` cũng ghi hai kiểu: orchestrator đánh dấu trước khi gọi (counter ≥ 2), healer cũng "ghi needs-manual-fix sau vòng 2". Không mâu thuẫn về kết quả.

### 8. Header của `test-cases.csv` quy định ở file nào, gồm những cột nào?

- **File**: `docs/qa-kit/tooling-web-api-playwright.md` mục 5 "Khuôn CSV" ("Một khuôn duy nhất… khung trong agent phải trùng từng chữ"). `.claude/agents/test-impl.md` chép lại và tự ghi "khuôn duy nhất ở tooling mục 5".
- **16 cột**: `tc_id,viewpoint_id,title,preconditions,steps,expected_result,test_data_ref,priority,type,technique,automation_feasibility,linked_ac,tags,status,notes,screen`. RTM đọc `tc_id`, `viewpoint_id`, `title`, `technique`, `automation_feasibility`, `linked_ac`, `notes`, `screen`.
- **Xung đột**: `docs/qa-kit/sources-core.md` mục 3 (sổ xung đột) dòng 30 ghi "khuôn chốt một nơi **ở agent test-impl** (quyết định chủ kit 15)", trái với tooling mục 5 và chính test-impl (nơi chốt là tooling). Người đọc sổ xung đột sẽ đi sai chỗ.

### 9. Phiên bị ngắt: resume dựa vào file trạng thái nào và bảng nào?

- **File trạng thái**: `qa-runs/<feature>/.qa-state.json` (không commit), chỉ giữ thứ không suy ra được: `hitl_pending`, `heal_counters`, `last_run_id`, `last_error`, `kit_version` (Khuyến nghị).
- **Bảng**: `pipeline-web-api-playwright.md` mục **8.2 "Chạy tiếp"** là bảng chuẩn ("đọc từ trên xuống, dòng đầu tiên khớp quyết định việc tiếp theo"); orchestrator có bản sao ở mục "Resume" (ghi phải sửa cả hai cùng commit). Gọi `/qa-orchestrator <feature>` hoặc `--from=<design|impl|script|execute|report>`.
- Trước khi nén ngữ cảnh / chuyển phiên: ghi lại 5 nhóm (AC đã chốt, câu hỏi mở, bước hiện tại, evidence + SHA, thứ không được đụng).
- Nguồn: `pipeline-web-api-playwright.md` mục 8.1, 8.2; `.claude/commands/qa-orchestrator.md` mục "State", "Resume", "Trước khi nén ngữ cảnh"; `pipeline-principles-core.md` mục 7.
- Chỗ chưa khớp:
  - `pipeline-principles-core.md` mục 7 trỏ tới "`pipeline-<topic>.md` **mục Resume**", nhưng file topic gọi là mục 8.2 "Chạy tiếp"; tên "Resume" chỉ có ở orchestrator.
  - Khuôn JSON ở principles mục 7 không có `kit_version`, ở orchestrator có (principles ghi `kit_version` ở dòng phụ). Không trái, nhưng hai khuôn khác nhau.
  - Ghi chú "trước khi nén ngữ cảnh" không nói **ghi vào file nào**; nếu chỉ ghi trong ngữ cảnh chat thì phiên mới không đọc được.
  - Hai bảng Resume (pipeline 8.2 và orchestrator) hiện khớp, nhưng dòng `spec-gap` chỉ có ở pipeline 8.2, thiếu ở orchestrator.

### 10. Hiệu lực "Khuyến nghị" khác "Bắt buộc"; tra nguồn của một quy tắc ở đâu?

- **Bắt buộc**: nguồn P hoặc L (đã chạy ở đồ án thật) hoặc quyết định chủ kit (K). **Khuyến nghị**: chỉ có nguồn O hoặc ý của kit chưa chạy thật, hoặc đề xuất soát chưa được chủ kit chốt; agent làm theo khi điều kiện áp dụng có mặt, bỏ qua thì ghi lý do trong file đầu ra của bước (với CK-KICKOFF Khuyến nghị: ghi lý do ở `docs/ai-log.md`).
  - Nguồn: `docs/qa-kit/doc-standard-core.md` mục 8; `docs/qa-kit/rules-core.md` mục 1; `kickoff-checklist-core.md` "Quy ước".
- **Tra nguồn**: dòng **Nguồn** của từng khối quy tắc (`C-`, `PW-`, `LC-`, `LPW-`) hoặc mục `## Nguồn` cuối file (văn xuôi, agent); mã nguồn P/L/O/K định nghĩa ở `sources-core.md` mục 1; mục nguồn đã đi đâu ở mục 2; xung đột đã giải ở mục 3 (sổ xung đột). Thứ tự ưu tiên P → L → O, K thắng, topic thắng core.
- **Không tra được tới cùng**: nhiều quy tắc dẫn "quyết định chủ kit 7 / 9 / 10 / 11 / 15 / 22…", "F-06", "F-18", "ADD-27", "hướng dẫn hợp nhất v0.1", "bản gom". Trong đồ án **không có danh sách nội dung các quyết định chủ kit, các phát hiện F-xx hay đề xuất ADD-xx**; `sources-core.md` mục 1 chỉ mô tả K là "Quyết định của chủ kit (2026-12-11)". Biết được hiệu lực nhưng không đọc được lý do gốc.

## Tham chiếu treo (trỏ tới kit hoặc file không được copy)

Nhóm A: trỏ tới file chỉ có ở kit (người đọc đồ án không mở được):

- `BACKLOG.md`: `rules-core.md` dòng 119 (C-05, dòng Kiểm bằng: "đề xuất ghi commit SHA… ở `BACKLOG.md` của kit, ADD-24"); `sources-core.md` dòng 23, 132, 142, 157, 163, 235.
- `AGENTS.md` ("bản gom `AGENTS.md`"): `kickoff-checklist-core.md` dòng 8, 226; `lessons-learned-core.md` dòng 313; `sources-core.md` dòng 201.
- `CHANGELOG.md`, `check-kit`: `lessons-learned-core.md` mục 3 (sơ đồ và mục 3.3, nói rõ là việc ở repo kit).
- `tools/check-kit.mjs`: `doc-standard-core.md` dòng 6 ("ở repo kit"), `readme-agents.md` dòng 101, `readme-core.md` dòng 51 (sơ đồ), 84. Có ghi "chỉ ở kit" nên đọc hiểu được.
- `template-qa-kit-map-core.md`: `readme-core.md` liệt kê nó như một file trong `docs/qa-kit/` nhưng file này đã đổi thành `README.md`; `doc-standard-core.md` dòng 275 và `kickoff-checklist-core.md` cũng nhắc.
- Cấu trúc thư mục kit (`core/`, `agents/`, `commands/`, `topics/<topic>/`, `starter/`): `readme-core.md` mục "Liên hệ với thư mục khác", `readme-agents.md` dòng 100, `readme-web-api-playwright.md` (bảng File có dòng `starter/`, mục "Liên hệ"), `tooling-web-api-playwright.md` dòng 5, 201, 214, 246, `kickoff-checklist-core.md` mục 2 (bảng copy). Trong đồ án các thư mục này không tồn tại; `starter/` giờ là gốc repo.

Nhóm B: định danh không có định nghĩa trong đồ án:

- "quyết định chủ kit N" (1–22), "F-nn" (soát QA), "ADD-nn" / "TPL-nn" / "AGT-nn", "hướng dẫn hợp nhất v0.1", "soát QA mục x": dùng ở hầu hết file nhưng nội dung không có trong đồ án.

Nhóm C: trỏ tới file của đồ án mẫu P (không có ở đồ án mới), ngoài dòng Nguồn:

- `scripts/check-docs.mjs` dòng 10, 344: `docs/chuan-mo-dau-tai-lieu.md §7` (bản kit là `doc-standard-core.md` mục 7).
- `scripts/build-rtm.mjs` dòng 64 và `scripts/run-evidence.mjs` dòng 70: "CLAUDE.md point 7" (CLAUDE.md của đồ án mẫu).
- `scripts/run-tests.mjs` đầu file: RB-101 TD-27, "HITL #2 item 11", `@bad-login` (tooling mục 6 đã ghi là phải chỉnh).
- Dòng **Nguồn** của mọi file trỏ `docs/ai-agent-workflow.md`, `docs/ke-hoach-kiem-thu.md`, `docs/huong-dan-automation.md`, `agents/executor.md`… của P/L: là trích dẫn có chủ đích, không phải link; chấp nhận được.

Nhóm D: code mẫu thiếu phụ thuộc (đã ghi ở `tooling-web-api-playwright.md` mục 6 "Phải tự tạo"): `tests/data/bugs.ts` (bị `tests/utils/evidence.ts`, `tests/repro/repro-kit.ts` import), Page Object mà `tests/fixtures/index.ts` import. Typecheck sẽ fail cho tới khi tạo.

Đường dẫn tuyệt đối tới repo kit: không có (CK-KICKOFF-10 đạt). URL GitHub công khai của nguồn P/L chỉ ở `sources-core.md`.

## Bản đồ `docs/qa-kit/README.md` và các `readme-*.md` có giúp tìm không

- **Có ích**:
  - Bảng "File" của `readme-web-api-playwright.md` và `readme-core.md` (cột Là gì / Dùng khi nào / Ai đọc) giúp chọn đúng file nhanh: câu 8 tìm ra nhờ dòng "khuôn CSV duy nhất" ở tooling; câu 10 nhờ dòng `sources-core.md` "tra gốc một quy tắc".
  - `readme-agents.md` bảng đọc/ghi của từng agent rất hữu ích cho câu 1, 3, 5.
  - `readme-web-api-playwright.md` chỉ "chạy tiếp mục 8.2" giúp câu 9.
- **Chưa giúp**:
  - Bản đồ `README.md` (khung đã điền) chỉ có 5 dòng readme + 1 dòng gộp `*-core.md, *-web-api-playwright.md`; không có chỉ mục theo câu hỏi/chủ đề (HITL, vòng lặp, đánh số bug, resume). Các câu 2–7 phải tìm bằng grep, không nhờ bản đồ.
  - Không file nào nói "luồng xử lý chi tiết nằm ở cả 3 nơi: pipeline topic, orchestrator, agent; chỗ nào là chuẩn khi lệch". Orchestrator tự nhận là "thân bài P"; pipeline mục 8.2 tự nhận là bảng chuẩn; người đọc phải tự suy.
  - `readme-*.md` mô tả quan hệ bằng thư mục kit (`core/`, `topics/<topic>/`, `starter/`) thay vì vị trí trong đồ án, nên khi đọc trong đồ án dễ lạc.
  - `readme-core.md` liệt kê `template-qa-kit-map-core.md` như file có trong `docs/qa-kit/` (không có).
  - Kích thước: `pipeline-web-api-playwright.md` 700 dòng, `guide-automation` 1038 dòng; README không có mục lục theo mục nên vẫn phải grep tiêu đề.

## Tóm tắt các điểm cần sửa ở kit (đề xuất)

1. `check-docs.mjs` crash khi chưa có `qa-runs/` (đồ án mới) ở chế độ mặc định.
2. `check-kit.mjs` không có `--help` và không kiểm được một đồ án đã copy; thêm `--project=<dir>` để chạy K4/K17 (và tìm tham chiếu kit-only) trên bản copy thật.
3. `sources-core.md` sổ xung đột dòng 30: sửa "khuôn chốt ở agent test-impl" thành "tooling mục 5".
4. Hiệu lực việc chốt flaky trước điều kiện xong: thống nhất giữa pipeline 6.1/11 và PW-21/executor.
5. `pipeline-web-api-playwright.md` dòng 98: "mục 2.2" → "mục 6.2"; mục 5.2 thiếu câu "các trường hợp khác được chạy tiếp, ghi chưa kiểm".
6. `pipeline-principles-core.md` mục 7: "mục Resume" → "mục Chạy tiếp (8.2 ở web-api-playwright)"; thêm dòng `spec-gap` vào bảng Resume của orchestrator.
7. Quy tắc biến thể vs bug mới: thống nhất pipeline mục 7 với bug-reporter "gộp vào ticket cũ"; ghi ai quyết.
8. Bảng copy: liệt kê thẳng 7 agent của topic; ghi orchestrator là lệnh.
9. `readme-*.md`: thêm câu "sau khi copy" cho đường dẫn; bỏ `template-qa-kit-map-core.md` khỏi danh sách file đích; cân nhắc thêm danh sách quyết định chủ kit (K) vào `sources-core.md` để đồ án tra được lý do.
10. Comment trong `scripts/*.mjs` trỏ `docs/chuan-mo-dau-tai-lieu.md`, "CLAUDE.md point 7": đổi sang tên file kit.

## Mã ST gán khi lưu

Mã `ST-nn` gán cho từng điểm của biên bản để kit trích và để `reviews/response-kit-v0.1.md` ghi cách xử lý.

| Mã | Điểm trong biên bản |
|---|---|
| ST-01 | Đề xuất 1: máy kiểm tài liệu dừng khi chưa có `qa-runs/` |
| ST-02 | Đề xuất 2; bước 2: check-kit không có `--help`, không kiểm được bản copy thật |
| ST-03 | Đề xuất 3; câu 8: sổ xung đột dòng 30 trỏ sai nơi chốt khuôn CSV |
| ST-04 | Đề xuất 4; câu 4: hiệu lực việc chốt flaky trái nhau |
| ST-05 | Đề xuất 5; câu 2, 7: trỏ "mục 2.2" thay cho 6.2; mục 5.2 thiếu câu "chưa kiểm" |
| ST-06 | Đề xuất 6; câu 9: "mục Resume" không có ở pipeline; bảng orchestrator thiếu dòng `spec-gap` |
| ST-07 | Đề xuất 7; câu 3: biến thể hay bug mới nói khác nhau, không ghi ai quyết |
| ST-08 | Đề xuất 8; bước 1 ý 1, 2: bảng copy không liệt kê agent, không nói orchestrator là lệnh |
| ST-09 | Đề xuất 9; tham chiếu treo nhóm A: README mô tả bằng thư mục kit; `readme-core.md` liệt kê khung bản đồ |
| ST-10 | Đề xuất 10; tham chiếu treo nhóm C: chú thích script trỏ file của đồ án mẫu |
| ST-11 | Bước 1 ý 3: "điền khung" không nói bỏ phần ngoài khung |
| ST-12 | Bước 1 ý 4: chỉnh code mẫu lúc copy thay vì ở bước 0 |
| ST-13 | Mục "Bản đồ": không có chỉ mục theo chủ đề, không nói file nào thắng khi lệch |
| ST-14 | Câu 9: hai khuôn JSON của file trạng thái khác nhau |
| ST-15 | Câu 9: ghi chú trước khi nén ngữ cảnh không nói ghi vào file nào |
| ST-16 | Câu 1: người quyết HITL #2 ghi "QA lead" và "người dùng" |
| ST-17 | Câu 5: bác lần hai cùng TC, người dùng chọn gì |
| ST-18 | Câu 4 ý cuối: bug không tái hiện được ở bước 6 không có đường xử lý |
| ST-19 | Câu 7: hai nơi gắn nhãn `needs-manual-fix` |
| ST-20 | Câu 4: flaky đi tiếp "Bước 7" hay "Bước 6/7" |
