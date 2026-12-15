# Thử copy kit và 10 câu kiểm hiểu, v0.1 lượt 2 (bản lưu)

Lần thử copy kit thứ hai, trên bản sửa sau soát v0.1: agent mới chỉ đọc bản copy, trả lời 10 câu kiểm hiểu.

- **Ngày · Phiên bản**: 2026-12-13 · `fa0adb6`, sau đợt sửa lượt 1
- **Kết quả**: 49 file, máy kiểm sạch; 6 câu sạch, 3 lệch nhỏ, 1 thiếu ở bản đồ
- **Mã phát hiện**: ST-21 đến ST-34 (`core/sources-core.md` mục 7.4)
- **Chỉ ở kit**: không copy; đường dẫn máy thành "thư mục đồ án nháp"

## Bản gốc: Thử copy kit và 10 câu kiểm hiểu, lượt 2

- **Thư mục thử**: thư mục đồ án nháp
- **Kit**: v0.1.0 (nhãn đầu `AGENTS.md`); repo kit không bị sửa
- **Máy kiểm**: `check-kit --project` Lỗi 0, Cảnh báo 0; `scripts/check-docs.mjs` 0 ERROR, 0 WARN
- **Kết quả 10 câu**: 6 sạch, 3 lệch nhỏ (câu 3, 6, 10), 1 câu thiếu một phần trong bản đồ (câu 4); không câu nào không tìm thấy

### Bước 1: copy

Chỉ đọc `AGENTS.md` mục 3, bảng copy ở `core/kickoff-checklist-core.md` mục 2 (hai bảng khớp từng dòng) và file khung `core/template-qa-kit-map-core.md` (cần đọc để điền bản đồ).

Đã làm, toàn bộ bằng `cp`:

- `.claude/agents/`: 7 agent (test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter, qa-reviewer)
- `.claude/commands/qa-orchestrator.md`
- `docs/qa-kit/`: 10 file `core/*.md` (trừ `README.md`, `template-qa-kit-map-core.md`), 10 file `topics/web-api-playwright/*.md` (trừ `README.md`), 5 file `readme-*.md` (agents, commands, core, web-api-playwright, starter-web-api-playwright)
- `docs/qa-kit/README.md`: dòng 21–123 của khung (giữa hai dòng ````` ```` `````), thay `<vX.Y.Z>` → `v0.1.0`, `<topic>` → `web-api-playwright`, `<số agent>` → `7`; sau khi thay chỉ còn `<br/>` trong Mermaid
- Gốc repo: `starter/` copy nguyên (trừ `README.md`): `package.json`, 3 file config, `tsconfig.json`, `scripts/` (5 script + `lib/`), `tests/fixtures`, `tests/repro`, `tests/utils` (gồm `known-bug.ts`)
- Tổng: 49 file

Chỗ còn mơ hồ khi copy:

1. Khung bản đồ, mục "Cách dùng" ý 1 dặn thay mọi `<…>` "(phiên bản kit, topic, **tên agent của topic**)", nhưng khung không có chỗ giữ chỗ nào cho tên agent, chỉ có `<số agent>`. Ý 2 dặn "đổi tên agent và thư mục kết quả" trong sơ đồ, nhưng sơ đồ chỉ ghi chung `.claude/agents/`, nên với topic này không có gì để đổi. Người copy không biết có cần liệt kê tên 7 agent hay không.
2. Đọc đúng từng chữ "thay mọi `<…>`" thì phải đụng cả `<br/>` trong Mermaid. Chỉ biết bỏ qua nhờ hiểu ngữ cảnh.
3. Bản đồ vừa điền trỏ tới `CLAUDE.md` mục "Đọc trước" (nhãn **Thứ tự đọc**) và nói phiên bản kit ghi ở `CLAUDE.md`, `docs/ai-log.md`. Cả hai file chưa có lúc copy (tới CK-KICKOFF-12, 13 mới viết). Máy kiểm không báo, nhưng người đọc bản copy mới sẽ gặp link chết.
4. Code mẫu không có `.gitignore`, `.env.example`, `tests/data/bugs.ts`. `readme-starter` nhãn "Phải tự tạo" và `tooling` mục 6 có nói rõ, nhưng trong lúc chưa tạo thì `.qa-state.json` ("không commit") và `.env` chưa được chặn.
5. `check-kit --help` ghi `--project=<dir>` là "K21 only", nhưng khi chạy thật nó in đủ K1 → K21 (K1–K20 kiểm repo kit, K21 kiểm bản copy). Không sai kết quả, nhưng dễ hiểu nhầm là K1–K20 đã kiểm bản copy.
6. Bảng copy ghi "`topics/<topic>/starter/` (trừ `README.md`): copy nguyên" mà không nói có gồm thư mục con và file ẩn hay không. Lần này không có file ẩn; thư mục con đã copy bằng `cp -r`.

### Bước 2: máy kiểm

`node tools/check-kit.mjs --help` (exit 0): in cách dùng, gồm `--project=<dir>` "K21 only: check a REAL project made from the kit (files copied per the copy table, links, machine paths, kit-only references)".

`node tools/check-kit.mjs --project=<thư mục đồ án nháp> --verbose` (exit 0):

```text
check-kit: 68 file, 49 md, 7 agent, 18 sơ đồ Mermaid, topic web-api-playwright
K1 … K20: Lỗi 0, Cảnh báo 0 (mọi dòng)
K21  Bản copy thật của đồ án (--project)                            Lỗi 0, Cảnh báo 0
  [K21] đồ án thư mục đồ án nháp: 49 file, topic web-api-playwright
Tổng: Lỗi 0, Cảnh báo 0
```

`node scripts/check-docs.mjs`, chạy trong thư mục thử (exit 0):

```text
Chưa có thư mục qa-runs/ (đồ án mới): chỉ kiểm tài liệu cấp repo.
=== repo (README, CLAUDE.md, docs/, reviews/, .claude/) ===
✅ 1. Line endings  ✅ 2. Link tương đối  ✅ 8. Riêng tư  ✅ 9. Dòng bảng bị cắt  ✅ 10. Từ cấm  ✅ 11. Trình bày thân bài
Tổng: 0 ERROR, 0 WARN (0.3s)
```

### Bước 3: 10 câu

Từ đây chỉ đọc file trong `thư mục đồ án nháp`. Viết tắt: `pipeline` = `docs/qa-kit/pipeline-web-api-playwright.md`; `principles` = `docs/qa-kit/pipeline-principles-core.md`; `orch` = `.claude/commands/qa-orchestrator.md`.

#### 1. Sau HITL #2, bước tiếp theo là gì và agent nào làm?

**Trạng thái: sạch.**

- **"HITL #2 approved"**: orchestrator đổi `status` các TC thành `approved` và đặt `hitl_pending = null`, rồi sang **bước 3, agent `script-gen-playwright`**.
  - Việc của bước 3: viết `tests/pages/*`, `tests/specs/<feature>.spec.ts`, dữ liệu trong `tests/data/`, và chỉ viết TC `approved`.
  - Máy kiểm: `--list` khớp số TC `automatable`, typecheck + lint 0 error.
  - Sau đó qa-reviewer soát vào `reviews/review-script-gen.md`.
  - Bước này không có HITL. Cổng tiếp theo là "Luật trước lần chạy chính thức" (mục 5.2), rồi mới tới bước 4 executor-playwright.
- **"HITL #2 feedback: …"**: gọi lại `test-impl` kèm góp ý. Số vòng không giới hạn, người duyệt quyết khi nào dừng.
- Tìm ở:
  - `orch` mục "HITL #2: duyệt test design" và "Bước 3";
  - `pipeline` mục 4 thẻ "Bước 2" (dòng Vòng lặp, Xong khi) và thẻ "Bước 3" (Điều kiện vào, Cổng);
  - `pipeline` mục 2.1 (sơ đồ H2 → S3) và mục 6.2 dòng "Góp ý ở HITL #2";
  - `pipeline` mục 8.2 dòng "Mọi TC … `approved`, chưa có spec → Bước 3".

#### 2. Ai được chạy lệnh có `--official`? Sau review script-gen-playwright, khi nào được chạy chính thức?

**Trạng thái: sạch.**

- **Ai chạy**: chỉ **executor-playwright** (`test:run`, `test:evidence`, `test:stability` có `--official`; thiếu cờ thì script từ chối). Orchestrator chỉ giao việc. Khi healer sửa xong hay khi đánh dấu bug, lần chạy lại cũng do executor-playwright làm.
  - Chạy thử, chạy với server giả, chạy của reviewer dùng `npx playwright test <spec> -g "<TC>" --project=…`, ghi ra thư mục nháp.
  - healer-playwright chỉ chạy riêng TC vừa sửa để tự kiểm (`test_run`); "kết quả chạy chính thức vẫn do executor-playwright".
  - Tìm ở: `rules-web-api-playwright.md` PW-20; `principles` mục 2 luật 3 và mục 6; `orch` mục "Review sau mỗi bước" (ý "Chạy thử không được ghi vào `qa-runs/`"); `.claude/agents/healer-playwright.md` bước 5.
- **Luật trước lần chạy chính thức**, theo mức phát hiện (quyết định chủ kit 10):
  - **Nghiêm trọng / Lớn**: sửa xong, qa-reviewer kiểm lại phần đã sửa, rồi mới chạy chính thức.
  - **Nghi ngờ**: kiểm trước bằng lần chạy thử không ghi vào `qa-runs/`, xếp lại thành mức thật rồi áp luật của mức đó.
    - Không kiểm nhanh được mà liên quan oracle, `test.fail()` hay số test đã chạy: coi như Lớn (chặn).
    - Trường hợp khác: được chạy tiếp, ghi "chưa kiểm" trong bảng "Xử lý sau review" và báo người dùng.
  - **Chỉ còn Nhỏ**: được chạy chính thức, ghi vào bảng "Xử lý sau review" để sửa sau.
  - Tìm ở: `pipeline` mục 5.2; `principles` mục 4.3 (thêm lý do "vì sao Lớn cũng chặn": chạy chính thức ghi evidence thật); `orch` mục "Bước 3". Ba nơi khớp nhau, câu trích dẫn trùng từng chữ.
  - Lệch nhỏ không đáng kể: `pipeline` 5.2 viết `'Xử lý sau review'` trong nháy đơn, `principles` 4.3 dùng nháy kép.

#### 3. Bug mới khác biến thể của bug đã biết thế nào? Ai quyết? Ai thêm `test.fail()`?

**Trạng thái: lệch nhỏ** (bug-reporter chỉ nhắc HITL #3).

- **Luật**: cùng thành phần / cùng chỗ sửa thì ghi là **biến thể** của bug cũ và giữ số cũ; khác form / khác điểm kiểm thì **cấp số mới**. Lý do ghi trong `known-issues.md`.
  - Biến thể không tạo TC mới: mở rộng TC đang bắt bug bằng `expect.soft` (C-06).
  - Tìm ở: `pipeline` mục 7 ý 4; `glossary-core.md` mục "Biến thể của bug"; `pipeline` mục 4 thẻ "Bước 6"; `rules-core.md` C-06.
- **Đánh số**: `BUG-xx` **chung cả repo**, nối tiếp số lớn nhất trong mọi `qa-runs/*/known-issues.md`. Số trống tiếp theo ghi ở `CLAUDE.md` của đồ án. Mã `TC-xxx`, `TVP-xxx`, `Qn`… thì riêng từng feature.
  - Tìm ở: `pipeline` mục 7 ý 4 và bảng "Mã của sản phẩm"; `.claude/agents/test-design.md` (ý `known-issues.md`).
- **Ai quyết**: agent thấy bug thì đề xuất kèm lý do (test-design ở `known-issues.md`, executor-playwright ở `triage.md`). **Người duyệt chốt** ở HITL #1 (bug thấy khi phân tích) hoặc HITL #3. bug-reporter dùng số đã chốt; thấy cần đổi thì ghi đề xuất, không tự đổi. Hiệu lực Khuyến nghị (ST-07).
  - Tìm ở: `pipeline` mục 7 ý 4 "Ai quyết"; `.claude/agents/bug-reporter.md` mục 2 "Một bug một report".
  - **Lệch nhỏ**: `bug-reporter.md` chỉ ghi "người duyệt đã chốt số ở HITL #3", không nhắc HITL #1. Bug thấy từ bước 1 thì số được chốt ở HITL #1, nên câu này thiếu nửa trường hợp.
- **Ai thêm `test.fail()`**: **script-gen-playwright**, không bao giờ là healer-playwright.
  - Bug đã biết từ `known-issues.md`: thêm ngay ở bước 3.
  - Bug mới duyệt ở HITL #3: orchestrator giao sau bước 6. Việc gồm `test.fail()` hoặc `gateThenFail()` theo PW-18, tag `@BUG-xx`, `tests/data/bugs.ts`.
  - Câu đầu `notes` do **orchestrator** ghi. Sau đó executor-playwright chạy `--official -g`, qa-reviewer soát CK-DEF-08.
  - Tìm ở: `orch` mục "Bước 6"; `pipeline` mục 4 thẻ "Bước 6"; `.claude/agents/script-gen-playwright.md` mục "Khi orchestrator gọi lại"; `.claude/agents/healer-playwright.md` mục "Ranh giới"; PW-17, PW-18; `principles` mục 2 luật 5.

#### 4. Test flaky: làm gì, ai chốt, có chặn bước sau, có chặn "xong"? Phát hiện review không tái hiện được thì khác gì?

**Trạng thái: sạch về nội dung.** Bảng "Tra nhanh" không có dòng cho ý thứ hai.

- **Lọc**: test fail lần đầu thì executor-playwright chạy lại riêng nó 2 lần ở lần chạy thử (`--repeat-each=2`, ra thư mục nháp).
  - 2/2 pass mới xét `flaky`; 1/2 hay 0/2 là fail thật.
  - Chỉ gắn `flaky` khi có bằng chứng nguyên nhân nằm ở phía test. Chưa loại được nguyên nhân phía sản phẩm thì gắn `real-bug` x/N, đưa HITL #3.
  - Danh sách flaky luôn có trong phiếu HITL #3.
- **Chốt flaky**, trước bước 8:
  - Orchestrator giao **executor-playwright** chạy lặp `npm run test:stability -- <feature> --official 10 -g "TC-xxx"` (web thêm `--cpu 4`, N ≥ 10, không retry, giữ trace).
  - Ghi vào mục "Flaky" của `triage.md`: so trace, ≥ 2 giả thuyết, phép thử loại trừ.
  - Kết luận đi đúng một đường: lỗi code test → healer (bước 5); lỗi sản phẩm → real-bug x/N ở HITL #3; **chưa rõ → người duyệt quyết** cách ly theo PW-31 (vẫn chặn xong) hay điều tra tiếp.
  - Kết quả soát gộp vào `reviews/review-defects.md`.
- **Chặn gì**: **không chặn bước sau** (sang bước 7 RTM, review). **Chặn điều kiện xong** của feature (Bắt buộc). Test cách ly vẫn tính là chưa đạt.
- Hiệu lực: lọc bằng một lần chạy lại, chạy lặp test chuyển trang và chặn xong là Bắt buộc; cách chốt bằng chạy lặp và "chỉ gắn flaky khi có bằng chứng phía test" là Khuyến nghị.
- Tìm ở: `rules-web-api-playwright.md` PW-21, PW-31; `pipeline` mục 4 thẻ "Chốt flaky", mục 6.1 dòng `flaky`, mục 6.2 dòng "Chốt flaky", mục 11 nhóm 1; `.claude/agents/executor-playwright.md` Phase 2 mục `flaky`; `orch` mục "Chốt flaky".
- **Phát hiện review không tái hiện được** là chuyện khác hẳn: không phải nhãn của test, không chạy lặp.
  - **Không tự đóng.** Quay lại trao đổi với qa-reviewer (gửi đúng cách đã thử). Reviewer tự kiểm lại ≥ 2 lần, chốt đúng / đúng một phần / sai kèm bằng chứng, ghi mục `## Trao đổi <mã>` trong file review.
  - Rồi báo người dùng 3 ý: khác ở đâu, chốt thế nào, phương án đề xuất. Người dùng nhận đủ 3 ý thì pipeline mới làm tiếp (Bắt buộc).
  - Tìm ở: `rules-core.md` C-26; `principles` mục 2 luật 6 và mục 5; `.claude/agents/qa-reviewer.md` mục 6b; `orch` mục "Khi không tái hiện được".
  - Trường hợp gần giống là **bug không tái hiện độc lập được** ở bước 6. Khi đó cũng báo 3 ý (C-26), và người duyệt chọn: giữ bug kèm tần suất thật, chạy lặp như chốt flaky, hoặc bác ở HITL #3. Tìm ở `.claude/agents/bug-reporter.md` mục 1 ý 7.

#### 5. HITL #3 bác bug vì expected của TC viết sai: luồng tiếp? Healer có sửa expected không? Cùng TC bị bác lần nữa?

**Trạng thái: sạch.**

- **Luồng**: orchestrator ghi lý do bác vào `triage.md`, rồi đi theo các bước sau.
  1. **test-impl** sửa expected của riêng TC đó theo câu trả lời đã duyệt, ghi lý do ở câu sau của `notes`, đặt `status = draft`.
  2. Máy kiểm chạy `check:docs`.
  3. **qa-reviewer** soát riêng TC đó, mục "Sửa expected sau HITL #3" (CK-TI-09).
  4. Orchestrator đặt `hitl_pending = "HITL #2"`; người duyệt duyệt lại riêng TC đó (HITL #2 thu nhỏ).
  5. **script-gen-playwright** sửa code, rồi soát phần sửa theo mục 5.2.
  6. **executor-playwright** chạy lại.
- Hiệu lực: đường đi Bắt buộc (quyết định chủ kit 11); bước soát Khuyến nghị (SQ-E03).
- **Healer**: **không** được sửa expected. Healer thấy expected có vẻ sai thì chỉ ghi vào `healing-log.md` để orchestrator chuyển test-impl.
- **Bác lần hai** cho cùng TC vì expected sai: dừng, báo người dùng 3 ý (C-26). Người dùng chọn một trong ba:
  - sửa requirement / AC rồi đi lại từ bước 1 cho TC đó;
  - đổi TC thành `manual-only`, hoặc bỏ khỏi phạm vi kèm lý do;
  - chấp nhận kết quả hiện tại, đưa thành câu hỏi mới ở `q-and-a.md`.
  - Hiệu lực Khuyến nghị (ST-17).
- Tìm ở:
  - `pipeline` mục 5.3 (bảng, dòng 2), mục 6.2 dòng "Bug bị bác vì expected sai", mục 2.2 (sơ đồ và ý đầu "Đọc sơ đồ");
  - `principles` mục 3.1; `orch` mục "HITL #3" ý "Expected của TC viết sai";
  - `.claude/agents/test-impl.md` ý "Gọi lại vì bug bị bác ở HITL #3"; `.claude/agents/healer-playwright.md` mục "Ranh giới"; `.claude/agents/qa-reviewer.md` CK-TI-09; `pipeline` mục 8.2 dòng "TC sửa expected sau HITL #3".
- Khác biệt nhỏ, không trái nhau: `principles` 3.1 bỏ qua bước "soát theo mục 5.2" trước khi chạy lại, còn `pipeline` và `orch` có bước này. File topic thắng.

#### 6. Khi nào cần chạy review lượt 2?

**Trạng thái: lệch nhỏ** (cách trích quyết định, và chữ "còn").

- **Luật lượt 2** (quyết định chủ kit 9): lượt 2 chỉ chạy khi **lượt 1 còn phát hiện Nghiêm trọng hoặc Lớn**.
  - Lượt 2 chỉ soát phần đã sửa (`git diff`) so với từng phát hiện, thêm mục `## Kiểm lại lượt 2`.
  - Chỉ còn Nhỏ hoặc Nghi ngờ thì orchestrator tự kiểm từng dòng bảng "Xử lý sau review", ghi `## Orchestrator tự kiểm`.
  - Cả hai trường hợp vẫn phải trình người dùng trước khi push.
- Áp cho vòng bắt buộc trước khi push của mọi thay đổi: mọi bước, review cuối bước 8, kể cả việc nhỏ ngoài bước.
- Riêng sau review script-gen, "qa-reviewer kiểm lại phần đã sửa" khi còn Nghiêm trọng / Lớn là luật 5.2. Luật đó "không thay luật lượt 2".
- Tìm ở: `principles` mục 4.2 (ý "Luật lượt 2"), mục 4.1 ý "Vòng bắt buộc trước khi push", mục 2 luật 7, mục 4.4; `pipeline` mục 6.2 dòng "Kiểm lại sau sửa theo review" và thẻ "Bước 8" dòng Cổng; `orch` mục "Review sau mỗi bước"; `.claude/agents/qa-reviewer.md` mục 7.
- **Lệch nhỏ**:
  - `principles` 4.2 mở đầu bằng "(quyết định chủ kit 2026-12-11)", ghi bằng ngày chứ không bằng số; `sources-core.md` mục 6 đặt đó là quyết định 8. Vì vậy không tra theo số được.
  - Chữ "còn" ("lượt 1 còn phát hiện…") có thể hiểu là "lượt 1 báo" hoặc "còn lại sau khi sửa". Đọc sơ đồ `principles` mục 4 (`alt còn Nghiêm trọng hoặc Lớn` đặt sau bước sửa) thì nghĩa là lượt 1 có báo mức đó.

#### 7. Healer sửa tối đa bao nhiêu vòng mỗi TC, hết vòng thì sao?

**Trạng thái: sạch.**

- **Tối đa 2 vòng mỗi TC**: vòng 1 sửa, vòng 2 thử hướng khác.
- Orchestrator giữ số vòng ở `heal_counters` trong `.qa-state.json`; healer không tự cập nhật.
- Bug bị bác ở HITL #3 vì code test sai cũng tính vào `heal_counters`.
- Trước mỗi vòng, nếu `heal_counters[tc] >= 2` thì orchestrator gắn **`needs-manual-fix`** (mục riêng trong `triage.md` và `labels.json`) và bỏ qua TC đó. Healer chỉ ghi kết luận và đề xuất trong `healing-log.md`.
- TC `needs-manual-fix` không tính Passed. Orchestrator đưa nó vào phần "Cần người dùng quyết" của lần báo tiến độ (C-27), kèm đề xuất của healer (vd nhờ dev thêm test id).
- Nhãn này chặn điều kiện xong tới khi người duyệt quyết.
- Tìm ở: `pipeline` mục 4 thẻ "Bước 5" (bảng và "Vòng lặp healer"), mục 6.1 dòng `needs-manual-fix`, mục 6.2 dòng healer-playwright, mục 5.3 dòng 1; `orch` mục "Vòng lặp healer"; `.claude/agents/healer-playwright.md` mục "Giới hạn vòng sửa".

#### 8. Header của `test-cases.csv` quy định ở file nào, gồm những cột nào?

**Trạng thái: sạch.**

- Nơi chốt duy nhất: **`docs/qa-kit/tooling-web-api-playwright.md` mục 5 "Khuôn CSV"** (quyết định chủ kit 15; `sources-core.md` mục 6, F-02). Khung trong agent phải trùng từng chữ.
- Gồm 16 cột:

```text
tc_id,viewpoint_id,title,preconditions,steps,expected_result,test_data_ref,priority,type,technique,automation_feasibility,linked_ac,tags,status,notes,screen
```

- Khớp với khung trong `.claude/agents/test-impl.md` và hằng `CSV_HEADER` của `scripts/check-docs.mjs` (kiểm số 3). `pipeline` mục 4 thẻ "Bước 2" trỏ về đây ("khuôn 16 cột").
- Không dùng cột `linked_req`.

#### 9. Phiên bị ngắt: resume dựa vào file trạng thái nào, bảng nào; ghi chú trước khi nén ngữ cảnh lưu ở đâu?

**Trạng thái: sạch.**

- **File trạng thái**: `qa-runs/<feature>/.qa-state.json`, không commit. Chỉ giữ thứ không suy ra được từ file kết quả: `feature`, `kit_version`, `hitl_pending`, `heal_counters`, `last_run_id`, `last_error`.
  - Tìm ở: `principles` mục 7; `orch` mục "State"; hai khuôn trùng từng chữ.
- **Bảng chạy tiếp**: `pipeline` mục 8.2 "Chạy tiếp". Đọc từ trên xuống, dòng đầu tiên khớp quyết định việc tiếp theo. `orch` có bản sao ở mục "Resume" và ghi bảng chuẩn là mục 8.2.
  - Gọi lại bằng `/qa-orchestrator <feature>` hoặc `--from=design|impl|script|execute|report`.
  - Mốc cổng nằm trong file có commit (`Chốt HITL #1` ở `q-and-a.md`, `status = approved` ở `test-cases.csv`, mục "Quyết định HITL #3" ở `triage.md`). Vì vậy mất `.qa-state.json` thì bảng vẫn không nhảy qua cổng nào.
- **Ghi chú trước khi nén ngữ cảnh / chuyển phiên**: `qa-runs/<feature>/session-notes.md`. Ghi đè mỗi lần, commit cùng bước đang làm, phiên mới đọc trước bảng chạy tiếp. Nội dung gồm 5 nhóm:
  - AC và quyết định đã chốt, câu hỏi còn mở;
  - bước hiện tại và việc kế tiếp;
  - evidence và lỗi đang xử lý, kèm commit SHA;
  - file, tài khoản, dữ liệu đang giữ;
  - bỏ log dài.
  - Hiệu lực Khuyến nghị (ST-15).
  - Tìm ở: `pipeline` mục 8.1; `principles` mục 7; `orch` mục "Trước khi nén ngữ cảnh hay chuyển phiên".

#### 10. "Khuyến nghị" khác "Bắt buộc" thế nào? "Quyết định chủ kit N", F-xx / SQ-xx tra ở đâu?

**Trạng thái: lệch nhỏ** (một chỗ trích bằng ngày; bản đầy đủ chỉ ở kit).

- **Bắt buộc**: nguồn P hoặc L (đã dùng thật ở đồ án), hoặc quyết định của chủ kit (K).
- **Khuyến nghị**: chỉ có nguồn O hoặc ý của kit chưa chạy thật, hoặc đề xuất soát chưa được chủ kit chốt. Agent làm theo khi có điều kiện áp dụng; bỏ qua thì ghi lý do trong file đầu ra của bước.
- Câu không gắn nhãn trong `pipeline` là Bắt buộc; câu Khuyến nghị gắn `(Khuyến nghị; <nguồn>)` ở cuối câu.
  - Vì vậy có trường hợp nhãn "K soát QA v0.1, F-07" vẫn là Khuyến nghị: đó là đề xuất soát, chưa phải quyết định. `sources-core.md` mục 1 dòng `K` có giải thích.
- Tìm ở: `rules-core.md` mục 1 "Cách đọc"; `pipeline` mục "Quy ước"; `sources-core.md` mục 1 dòng `K`.
- **Tra mã**:
  - "Quyết định chủ kit N" (hay "K quyết định N"): `sources-core.md` **mục 6**, bảng 22 quyết định.
  - `F-nn`, `D-n`, `PM-n`, `ADD/AGT/TPL-nn`, `SQ-<nhóm>nn`, `SP-nn`, `ST-nn`: `sources-core.md` **mục 7**. Bảng họ mã cho biết nghĩa từng họ; mục 7.1–7.3 có nội dung và trạng thái từng mã.
  - Bảng "Tra nhanh" của bản đồ trỏ đúng tới đây.
- **Lệch nhỏ**:
  - `principles` 4.2 trích "quyết định chủ kit 2026-12-11" bằng ngày, không có số. Nội dung là quyết định 8 ở `sources-core.md` mục 6.
  - Biên bản đầy đủ (`reviews/decisions-v0.1.md`, `reviews/review-kit-v0.1-qa.md`…) chỉ ở kit. Đồ án chỉ có bản tóm tắt một dòng; đã ghi rõ "chỉ ở kit, không cần mở".

### Tham chiếu treo tới file chỉ có ở kit

Không có link Markdown hỏng; `check-docs` và K21 đều sạch. Các chỗ nhắc tới file, thư mục của kit:

- **Có ghi "chỉ ở kit", không sao**:
  - `sources-core.md` (`AGENTS.md`, `BACKLOG.md`, `CHANGELOG.md`, `tools/check-kit.mjs`, `reviews/decisions-v0.1.md`, `reviews/review-kit-v0.1-*.md`, `reviews/trial-kickoff-v0.1.md`, `BL-nn`, bản gom `ccf6531`);
  - `readme-core.md`, `readme-agents.md` (`tools/check-kit.mjs`, tên thư mục `core/`, `topics/<topic>/`, có câu "là của repo kit");
  - `readme-starter-web-api-playwright.md` (BL-16);
  - `lessons-learned-core.md` mục 3 (`CHANGELOG.md` "của repo kit", sơ đồ trong khung "Repo kit");
  - `doc-standard-core.md` mục 14.
- **Không ghi "chỉ ở kit" nhưng đọc ngữ cảnh vẫn hiểu**:
  - `kickoff-checklist-core.md` mục 2: bảng copy dùng đường dẫn của kit (`agents/<tên>.md`, `core/template-qa-kit-map-core.md`, `topics/<topic>/starter/`).
  - CK-KICKOFF-07: `node tools/check-kit.mjs --project=…`, có điều kiện "khi còn mở được repo kit".
  - `readme-core.md` dòng `template-qa-kit-map-core.md`: có câu "Ở đồ án không có file tên này".
- **Dễ gây nhầm**: dòng nguồn trích đường dẫn của repo nguồn P / L, trùng dạng đường dẫn của đồ án:
  - `pipeline` bước 5: "L `.claude/agents/healer.md`";
  - PW-21: "P `.claude/agents/executor.md`";
  - nhiều chỗ "P `docs/ai-agent-workflow.md`".
  - Trong đồ án không có các file này; agent tên là `healer-playwright.md`, `executor-playwright.md`. Có tiền tố P / L nhưng người mới có thể tưởng là file của đồ án.
- **Chưa có vì chưa tới bước kickoff, không phải lỗi copy**: `CLAUDE.md`, `docs/ai-log.md`, `knowledge-base/q-and-a-archive.md`, `tests/data/bugs.ts`, `.gitignore`, `.env.example`. Bản đồ `docs/qa-kit/README.md` đã trỏ tới `CLAUDE.md` mục "Đọc trước" ngay từ lúc copy.

### Bản đồ và bảng "Tra nhanh"

Bản đồ có ích; 8/10 câu đi thẳng từ một dòng "Tra nhanh" tới đúng mục.

- **Đi thẳng tới đúng mục**:
  - câu 2: dòng "Luật trước lần chạy chính thức" và "Ai chạy lần chính thức";
  - câu 3: dòng "Đánh số bug, biến thể hay bug mới, ai quyết" → mục 7 ý 4;
  - câu 4: dòng "Flaky" (ý flaky);
  - câu 5, 6, 7: dòng "Vòng lặp và giới hạn" → mục 6.2, `principles` 4.2;
  - câu 8: dòng "Khuôn CSV" → tooling mục 4, 5;
  - câu 9: dòng "Chạy tiếp sau khi phiên đứt";
  - câu 10: dòng "Quyết định chủ kit n, mã soát" → `sources-core.md` mục 6, 7.
- **Phải tự tìm thêm**:
  - Câu 1: dòng "Cổng của người" chỉ dẫn tới mục 5 (bảng cổng). Việc tiếp theo sau HITL #2 nằm ở mục 4 thẻ bước 3 và `orch` mục "HITL #2".
  - Câu 3: dòng "Đánh số bug" không nói ai thêm `test.fail()`. Phải tìm ở mục 4 thẻ bước 6, PW-17/18, `orch` mục "Bước 6".
  - Câu 4: không có dòng cho "phát hiện review không tái hiện được" (C-26, `principles` mục 5, qa-reviewer mục 6b).
  - Câu 5: mục 5.3 (bảng bác theo nguyên nhân) không có trong dòng "Vòng lặp"; chỉ thấy gián tiếp qua dòng "Cổng của người" → mục 5.
  - Câu 10: không có dòng cho "Bắt buộc / Khuyến nghị" (`rules-core.md` mục 1).
- **Đề xuất thêm 3 dòng** vào bảng "Tra nhanh":
  - "Hiệu lực Bắt buộc / Khuyến nghị" → `rules-core.md` mục 1;
  - "Không tái hiện được phát hiện review hay bug" → C-26, `principles` mục 5;
  - "Ai thêm `test.fail()`, đánh dấu bug sau HITL #3" → `pipeline` mục 4 bước 6, PW-17, PW-18.

### Luật thứ tự hiệu lực

Có ghi rõ, ở bốn nơi trong bản copy, và các nơi khớp nhau:

- `rules-core.md` mục 1, ý "Thứ tự hiệu lực giữa các file" (nơi định nghĩa):
  1. `rules-core` / `rules-<topic>` (topic thắng);
  2. `pipeline-principles-core` / `pipeline-<topic>` (topic thắng);
  3. `qa-orchestrator.md`;
  4. file agent.
  - File thua sửa cùng commit (C-31); chỗ lệch ghi `docs/ai-log.md`.
  - `tooling-*`, `guide-*`, `template-*`, README chỉ trỏ tới, không đặt luật riêng.
- `docs/qa-kit/README.md` mục "Thứ tự hiệu lực" và nhãn **Khi file lệch nhau**.
- `qa-orchestrator.md` nhãn **Khi lệch**.
- `rules-web-api-playwright.md` nhãn **Khi trái quy tắc core**.

Chỗ dễ nhầm: nhãn đầu của `rules-core.md` ghi "**Khi trái nhau**: nguồn P → L → O". Đó là thứ tự ưu tiên **nguồn** (dùng khi hợp nhất kit), khác thứ tự hiệu lực **giữa các file**, nhưng nhãn không nói rõ điều này.

Thêm một điểm: luật nói `tooling-*` "không đặt luật riêng", nhưng `tooling` mục 5 là nơi duy nhất chốt khuôn CSV (quyết định 15). Đây là khuôn dữ liệu chứ không phải luật hành vi, nên chưa thành xung đột; có thể ghi một câu ngoại lệ.

## Mã ST gán khi lưu

Mã `ST-nn` nối tiếp lượt 1 (ST-01 → ST-20), gán cho từng điểm của biên bản để kit trích và để `reviews/response-kit-v0.1.md` mục "Lượt 2" ghi cách xử lý.

| Mã | Điểm trong biên bản |
|---|---|
| ST-21 | Bước 1 ý 1: khung bản đồ dặn thay "tên agent" mà không có ô giữ chỗ; sơ đồ không có tên agent để đổi |
| ST-22 | Bước 1 ý 2: "thay mọi `<…>`" đụng cả `<br/>` của Mermaid |
| ST-23 | Bước 1 ý 3: bản đồ trỏ `CLAUDE.md`, `docs/ai-log.md` chưa có lúc copy |
| ST-24 | Bước 1 ý 4: code mẫu không có `.gitignore`, `.env.example` |
| ST-25 | Bước 1 ý 5: `--help` ghi `--project` là "K21 only" mà in đủ K1 → K21 |
| ST-26 | Bước 1 ý 6: "copy nguyên" không nói gồm thư mục con, file ẩn |
| ST-27 | Câu 3: bug-reporter chỉ nhắc HITL #3 khi chốt số bug, không nhắc HITL #1 |
| ST-28 | Câu 6, 10: nguyên tắc pipeline mục 4.2 trích quyết định chủ kit bằng ngày |
| ST-29 | Câu 6: chữ "còn" của luật lượt 2 hiểu hai cách |
| ST-30 | Câu 5: nguyên tắc pipeline mục 3.1 bỏ bước soát trước khi chạy lại |
| ST-31 | Mục "Bản đồ và bảng Tra nhanh": thiếu dòng hiệu lực, không tái hiện được, ai thêm `test.fail()`, việc sau mỗi cổng, bảng bác bug mục 5.3 |
| ST-32 | Mục "Tham chiếu treo", nhóm dễ gây nhầm: dòng nguồn trích đường dẫn của P, L trùng dạng đường dẫn đồ án |
| ST-33 | Mục "Luật thứ tự hiệu lực": nhãn "Khi trái nhau: nguồn P → L → O" lẫn với thứ tự hiệu lực giữa file |
| ST-34 | Mục "Luật thứ tự hiệu lực" ý cuối: tooling chốt khuôn CSV mà luật nói tooling không đặt luật |
