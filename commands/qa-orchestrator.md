# qa-orchestrator

Lệnh điều phối pipeline QA của một feature: gọi agent theo bước và qa-reviewer, dừng ở cổng của người.

- **Dùng khi**: `/qa-orchestrator <feature>`, feature web / API của topic web-api-playwright
- **Pipeline**: `docs/qa-kit/pipeline-web-api-playwright.md`, [1] → [9]
- **Khi lệch**: `rules-*` → `pipeline-*` → file này → agent; ở kit: sửa file thua trong cùng commit; ở đồ án: không sửa `docs/qa-kit/`, ghi vào ai-log để mang về kit khi đóng đồ án (`rules-core.md`)
- **Nguồn**: đồ án mẫu, dùng thật ở 5 feature

## Tóm tắt
Chạy QA pipeline đầy đủ cho một chức năng: 6 agent theo bước (test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter) chạy tuần tự, **qa-reviewer soát lại sau mỗi bước**, có 3 điểm dừng HITL để người duyệt và cổng commit / push.

## Cách dùng
```
/qa-orchestrator <feature>            # vd (đồ án mẫu): /qa-orchestrator saucedemo-login-screen
/qa-orchestrator <feature> --from=<bước>  # chạy tiếp từ bước: design|impl|script|execute|report
```
`<feature>` ứng với thư mục `qa-runs/<feature>/`. Thư mục này phải có `requirement/requirement.md`.

---

## Pipeline
```
requirement
  ↓
[1] test-design ──→ spec-review.md, viewpoint.csv, q-and-a.md, known-issues.md, improvements.md
  ↓
qa-reviewer ──→ reviews/review-test-design.md
  ↓
HITL #1: người trả lời câu hỏi (cột Trả lời trong q-and-a.md) + xem review
  ↓
[2] test-impl ────→ test-cases.csv, test-data.md
  ↓
qa-reviewer ──→ reviews/review-test-impl.md (có mục "Thay đổi sau HITL #1")
  ↓
HITL #2: người duyệt viewpoint + test case
  ↓
[3] script-gen-playwright ───→ tests/pages/*, tests/specs/<feature>.spec.ts
  ↓
qa-reviewer ──→ reviews/review-script-gen.md → luật trước lần chạy chính thức
  ↓
[4] executor-playwright ─────→ run-results/<run_id>.json, triage.md
  ↓
qa-reviewer ──→ reviews/review-executor.md
  ↓
  ├─ script-issue → [5] healer-playwright → qa-reviewer (review-healer.md) → executor-playwright chạy lại subset (tối đa 2 vòng/TC)
  ├─ real-bug, spec-gap, bug đã biết chưa có report → HITL #3: người duyệt bug (bác: đi theo nguyên nhân)
  ├─ env-issue    → tạm dừng, chạy lại khi môi trường sống
  ├─ flaky        → ghi nhận, không chặn bước sau (chặn điều kiện xong: chốt flaky trước [8])
  └─ all pass     → báo cáo
  ↓
[6] bug-reporter → defects.md + manual/      [7] RTM → rtm-report.html
  ↓
qa-reviewer ──→ reviews/review-defects.md
  ↓
(chốt flaky nếu còn) → [8] qa-reviewer: review cuối reviews/review-final.md → người duyệt commit / push
  ↓
[9] hoàn tất đợt test (khi hết đợt)
```
Mỗi lượt qa-reviewer: chạy `npm run check:docs -- <feature>` trước (xem mục Review sau mỗi bước). Sơ đồ Mermaid: `docs/qa-kit/pipeline-web-api-playwright.md` mục 2.

**Nguyên tắc**: chỉ orchestrator gọi agent. Agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
**Đổi file này hoặc `.claude/agents/*.md`**: cập nhật `docs/qa-kit/pipeline-web-api-playwright.md` (và bảng công cụ ở `docs/qa-kit/mcp-web-api-playwright.md` mục 3 khi đổi `tools:`) trong cùng commit (C-31).

---

## State: `qa-runs/<feature>/.qa-state.json`
Chỉ lưu những thứ **không suy ra được từ file kết quả** (file này không commit):
```json
{ "feature": "<feature>", "kit_version": "v0.1.0", "hitl_pending": null, "heal_counters": {}, "last_run_id": null, "last_error": null }
```
Khuôn này trùng khuôn ở `docs/qa-kit/pipeline-principles-core.md` mục 7.
- `hitl_pending`: `"HITL #1"` | `"HITL #2"` | `"HITL #3"` | `"Test lại"` (cổng của luồng test lại: duyệt bộ hồi quy, chốt `Closed` / `Reopened`; mốc ở mục "Kế hoạch test lại" của `triage.md`) | `null`
- `heal_counters`: `{ "TC-003": 1 }`
- `kit_version`: phiên bản kit đồ án đang dùng, để biết đồ án chạy theo luật nào. (Khuyến nghị)

Trạng thái từng bước suy ra từ việc file kết quả đã tồn tại hay chưa và từ mốc cổng trong file có commit (xem mục **Resume**): `Chốt HITL #1` ở `q-and-a.md`, `status = approved` ở `test-cases.csv`, mục "Quyết định HITL #3" ở `triage.md`. Mất file này thì bảng Resume vẫn không nhảy qua cổng nào. (Khuyến nghị; SQ-E04)

---

## Bước 1: test-design
Gọi agent `test-design` với: `qa-runs/<feature>/requirement/`, `knowledge-base/q-and-a-archive.md`.
Kiểm tra: `spec-review.md` có nội dung, `viewpoint.csv` có ≥1 dòng, `q-and-a.md` tồn tại, mỗi AC có ≥1 viewpoint.
Gọi `qa-reviewer` (test-design). Đặt `hitl_pending = "HITL #1"`.

## Review sau mỗi bước
**Trước khi gọi qa-reviewer**: chạy `npm run check:docs -- <feature>`; còn ❌ thì trả lại agent của bước đó sửa trước (máy kiểm trước, người soát sau; người dùng chốt 2026-11-29: để AI không lặp lỗi cơ học và mỗi lượt review đỡ tốn).
Sau **mỗi** bước test-design, test-impl, script-gen-playwright, executor-playwright, bug-reporter + RTM (`defects`): gọi agent `qa-reviewer` với tên bước. Sau mỗi vòng healer-playwright cũng gọi (`healer`), vì đó là thay đổi code. (Khuyến nghị cho vòng healer; F-07)
- Kết luận **Phải làm lại**: gọi lại bước đó kèm `reviews/review-<bước>.md` (tối đa 1 lần), rồi review lại. Sau lần làm lại vẫn **Phải làm lại**: dừng, báo người dùng 3 ý như mục "Khi không tái hiện được" (chỗ còn sai, đã thử gì, phương án), không gọi làm lại lần nữa. (Khuyến nghị; F-18)
- Kết luận **Cần sửa** hoặc **Đạt**: đưa `reviews/review-<bước>.md` vào thông báo HITL kế tiếp để người duyệt quyết định sửa gì; riêng bước 3 áp **Luật trước lần chạy chính thức** (Bước 3).
- **Vòng bắt buộc trước khi push** (người dùng chốt 2026-11-25): qa-reviewer soát → sửa theo review, điền bảng "Xử lý sau review" (✅ chỉ khi sửa hết, "một phần" kèm lý do, phần để sau ghi "Backlog" và người dùng duyệt, C-24) → kiểm lại theo **luật lượt 2** dưới đây → trình người dùng danh sách commit → người dùng duyệt mới push. Áp dụng cho mọi thay đổi, kể cả việc nhỏ ngoài bước (script, tài liệu agent).
- **Mặc định chạy tuần tự từng feature** để đỡ tốn hạn mức (người dùng chốt 2026-11-27, sau khi Bài 10 chạm hạn mức chi tiêu giữa chừng). Chỉ chạy song song khi người dùng yêu cầu.
- **Agent chạy song song** (vd 2 feature cùng lúc): mỗi agent dùng **thư mục nháp riêng** (`<scratchpad>/<feature>-<bước>/`), số bug tạm riêng (`BUG-A*`, `BUG-B*`), chỉ sửa file của feature mình; orchestrator chốt các quyết định chung cho cả hai (Bài 10: agent RB-102 ghi đè script nháp của RB-101; LC-14).
- **Chạy thử không được ghi vào `qa-runs/`** (người dùng chốt 2026-11-27, sau khi lần chạy thử với server giả của reviewer đè evidence thật của RB-101 TC-004; LC-15). Chỉ **executor-playwright** (lần chạy chính thức) được dùng `npm run test:run`, `npm run test:evidence` hoặc `EVIDENCE=1`, vì các lệnh này ghi vào `qa-runs/<feature>/run-results/` và `evidence/`. Chạy thử, chạy bằng server giả (stub), chạy của reviewer: dùng `npx playwright test <spec> -g "<TC>" --reporter=json`, ghi kết quả ra thư mục nháp. Trước mỗi lần chạy có ghi vào `qa-runs/`: nếu `git status` thấy evidence / run-results **chưa commit**, sao lưu ra thư mục nháp trước.
- **Phiếu HITL do orchestrator tóm tắt** (gộp câu hỏi, rút gọn, thêm đề xuất) **cũng phải qua qa-reviewer** đối chiếu với `q-and-a.md` trước khi đưa người dùng (checklist CK-HITL): không sót câu / ý con, đề xuất khớp bản gốc, chỗ orchestrator tự thêm ý phải được nêu rõ (người dùng chốt 2026-11-26).
- **Soát đủ mà không tốn thừa** (người dùng chốt 2026-11-26):
  - Đưa sẵn cho qa-reviewer **kết quả chạy** (`run-results/*.json`, số liệu, lỗi đã đọc): reviewer chỉ chạy lại test nào nghi ngờ (`-g`), không chạy lại cả spec.
  - **Soát sâu theo rủi ro:** kỹ ở test có `test.fail()`, oracle, điểm đổi trang, phân loại bug; lướt ở test giao diện đơn giản đã pass ổn định.
  - **Lượt 2 chỉ soát phần thay đổi** (`git diff`) so với từng phát hiện, không soát lại từ đầu.
  - **Luật lượt 2** (quyết định chủ kit 9): Lượt 2 chỉ chạy khi lượt 1 còn phát hiện Nghiêm trọng hoặc Lớn; chỉ còn Nhỏ hoặc Nghi ngờ thì orchestrator **tự kiểm** từng dòng bảng "Xử lý sau review" với code (đọc lại, chạy typecheck / test liên quan) rồi ghi `## Orchestrator tự kiểm` vào file review; vẫn trình người dùng trước khi push.
  - Sửa theo review: nếu agent đã viết còn ngữ cảnh gọn thì gọi lại nó; nếu ngữ cảnh đã phình (nhiều lượt, file lớn) thì **tạo agent mới, chỉ đưa đúng file + danh sách phát hiện** (rẻ hơn). Sửa máy móc theo danh sách rõ ràng dùng model vừa (`sonnet`, `docs/qa-kit/pipeline-principles-core.md` mục 1.2).
  - Feature rất lớn và cần gấp mới chia nhiều qa-reviewer song song theo màn hình (nhanh 2–3 lần, tốn token 1,5–2 lần).

### Khi không tái hiện được / không làm được một phát hiện của qa-reviewer
**Không tự đóng phát hiện.** Quay lại trao đổi với `qa-reviewer` (gửi đúng cách mình đã thử), hai bên chốt giải pháp (xem `qa-reviewer.md` mục 6b), rồi **báo lại người dùng** trước khi làm tiếp, gồm 3 ý:
1. **Không tái hiện được / không làm được ở điểm nào**: mình đã thử thế nào, khác phát hiện của reviewer ở đâu.
2. **Sau khi trao đổi, chốt thế nào**: kết luận của hai bên (phát hiện đúng / đúng một phần / sai) kèm bằng chứng, và sẽ làm gì.
3. **Phương án đề xuất**: 1–2 phương án, nêu phương án tối ưu (lợi / hại ngắn gọn) để người dùng dễ quyết.
Lý do: reviewer có nghiệp vụ test chuẩn; một kết luận "không tái hiện được" vội vàng có thể bỏ sót bug thật (SD-102 B5: chỉ nghe `console`, thực tế là `pageerror`; LC-10).

## HITL #1: trả lời câu hỏi
**Dừng pipeline**, thông báo:
```
HITL #1: test-design đã xong.
Review: [kết luận + số phát hiện trong reviews/review-test-design.md]
Câu hỏi Open: [liệt kê từ q-and-a.md, kèm "Đề xuất"]
Trả lời trong chat (mình ghi vào cột Trả lời) hoặc tự sửa file, rồi gõ: "HITL #1 done"
```
Khi người dùng xác nhận: ghi câu trả lời vào cột **Trả lời** của `q-and-a.md` (câu trả lời ngắn thì xác nhận trả lời cho câu nào, C-18), đổi trạng thái thành `Answered`, cập nhật viewpoint/known-issues theo câu trả lời, thêm các câu có giá trị dùng lại vào `knowledge-base/q-and-a-archive.md`, ghi dòng mốc `- **Chốt HITL #1**: <ngày>, <người duyệt>` ở đầu `q-and-a.md` (Khuyến nghị; SQ-E04), đặt `hitl_pending = null`. Phần viewpoint / known-issues đã sửa được qa-reviewer soát trong lượt review test-impl, mục "Thay đổi sau HITL #1". (Khuyến nghị; F-19)

## Bước 2: test-impl
Gọi agent `test-impl` với: `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `spec-review.md`.
Kiểm tra: `test-cases.csv` có ≥1 TC, mọi TC có `linked_ac`, mọi viewpoint `scope=in` có ≥1 TC, mọi BUG-xx có TC.
Gọi `qa-reviewer` (test-impl), kèm danh sách thay đổi sau HITL #1.
Đặt `hitl_pending = "HITL #2"`.

## HITL #2: duyệt test design
**Dừng pipeline**, thông báo:
```
HITL #2: test-impl đã xong.
Cần duyệt: viewpoint.csv (X viewpoint), test-cases.csv (X TC: Y automatable)
   [bảng tóm tắt: TC id | title | technique | priority]
Gõ "HITL #2 approved" hoặc "HITL #2 feedback: <ý kiến>"
```
Nếu có feedback thì gọi lại `test-impl` kèm feedback. Nếu approved thì đổi `status` các TC thành `approved` và đặt `hitl_pending = null`. Vì sao có từng cổng: `docs/qa-kit/pipeline-principles-core.md` mục 3.

## Bước 3: script-gen-playwright
Gọi agent `script-gen-playwright` với: `test-cases.csv`, `test-data.md`, `spec-review.md`, thư mục `tests/`.
Kiểm tra: `npx playwright test --list tests/specs/<feature>.spec.ts` chạy được, số test khớp số TC `automatable`; `npm run typecheck` + `npm run lint` 0 error (script-gen-playwright chỉ giao khi sạch, chưa sạch thì trả lại trước khi gọi qa-reviewer).
Gọi `qa-reviewer` (script-gen).

**Luật trước lần chạy chính thức** (quyết định chủ kit 10; không có HITL ở bước này): Còn Nghiêm trọng hoặc Lớn: sửa xong, qa-reviewer kiểm lại phần đã sửa, rồi mới chạy chính thức. Còn Nghi ngờ: kiểm trước bằng lần chạy thử không ghi vào `qa-runs/` (`npx playwright test -g`), rồi xếp lại thành mức thật và áp luật theo mức đó. Chỉ còn Nhỏ: được chạy chính thức, ghi vào bảng 'Xử lý sau review' để sửa sau.
- Nghi ngờ không kiểm nhanh được mà liên quan oracle, `test.fail()` hay số test đã chạy thì coi như Lớn. Các trường hợp khác được chạy tiếp, nhưng ghi "chưa kiểm" trong bảng "Xử lý sau review" và báo người dùng.

**Đổi quy ước giữa chừng** (vd thêm cột `screen`): liệt kê các file đã tạo bị ảnh hưởng, cập nhật chúng trước HITL tiếp theo.

## Bước 4: executor-playwright
Gọi agent `executor-playwright` (phạm vi: cả feature, `npm run test:run -- <feature> --official`; feature `-api` thêm `--include-full` để gồm cả tag `@full`, review N1 RB-102). Agent kiểm điều kiện vào trước (môi trường sống; Khuyến nghị, ADD-26). Đọc `triage.md` (mục mới nhất), lưu `last_run_id`.
Không còn script-issue thì executor-playwright chụp evidence: `npm run test:evidence -- <feature> --official` (kết quả lần chạy evidence ghi `run-results/evidence-*.json`, RTM so với kết quả RTM dùng). executor-playwright ghi nhãn của lần chạy vào `run-results/labels.json`.
Gọi `qa-reviewer` (executor) để soát phân loại, nhất là đối chiếu với `known-issues.md`.
- Có `script-issue` → **Vòng lặp healer**
- Có `real-bug`, `spec-gap`, hoặc bug đã biết (fail đúng assertion) chưa có trong `defects.md` → **HITL #3** rồi **Bước 6** (`spec-gap`: chép câu hỏi đề xuất vào `q-and-a.md` thành câu mới; Khuyến nghị; bug đã biết chưa có report: Khuyến nghị, SQ-A02)
- `env-issue` → tạm dừng theo `docs/qa-kit/pipeline-principles-core.md` mục 8, báo người dùng, chạy lại khi điều kiện tạm dừng đã hết (C-08)
- Tất cả pass (mọi bug đã biết đã có report) hoặc chỉ flaky → **Bước 7**; flaky chốt ở mục **Chốt flaky** trước Bước 8 (PW-21)

## Vòng lặp healer
1. Với mỗi TC script-issue: nếu `heal_counters[tc] >= 2` thì đánh dấu `needs-manual-fix` (mục "needs-manual-fix" của `triage.md`, `labels.json`; orchestrator là người gắn nhãn này) và bỏ qua.
2. Gọi agent `healer-playwright` với danh sách TC và số vòng. Tăng `heal_counters[tc]`.
3. TC healer-playwright báo `reclassify: real-bug` → chuyển sang danh sách real-bug.
4. Gọi `qa-reviewer` (healer) → `reviews/review-healer.md`; sửa theo review như mọi bước. (Khuyến nghị; F-07)
5. Gọi `executor-playwright` chạy lại subset các TC đã sửa (`npm run test:run -- <feature> --official -g "TC-001|TC-004" --triggered-by healer-round-N`) → đọc lại `triage.md` → lặp lại. Trước Bước 7: healer sửa file spec thì giao executor-playwright chạy `-g` các TC còn lại của spec đó (RTM in danh sách và lệnh), sửa code dùng chung thì chạy full (`docs/qa-kit/tooling-web-api-playwright.md` mục 4; C-05, R2-01).
- TC `needs-manual-fix`: ghi riêng trong `triage.md`, không tính Passed; đưa vào phần "Cần người dùng quyết" của lần báo tiến độ (C-27), kèm đề xuất của healer-playwright. (Khuyến nghị)

## HITL #3: duyệt bug
**Dừng pipeline**, đặt `hitl_pending = "HITL #3"`:
```
HITL #3: executor-playwright đã phân loại xong.
Real bug cần duyệt: [TC id | tóm tắt | expected vs actual | severity]
Gõ "HITL #3 approved" | "HITL #3 approved: TC-001, TC-003" | "HITL #3 rejected: TC-002 <lý do>"
```
Phiếu kèm: bug đã biết chưa có report, danh sách TC `flaky`, kết quả test tay M2, M7 cần xác nhận, câu hỏi `spec-gap` (Khuyến nghị; `docs/qa-kit/pipeline-web-api-playwright.md` mục 5.1). Chỉ người duyệt xác nhận kết quả test tay; chép câu xác nhận vào "Quyết định HITL #3" và ghi `confirmed_by` vào dòng đó của `manual-*.json`; không có HITL #3 thì hỏi ở "Cần người dùng quyết" (C-27) trước Bước 7 (R2-04).
Ghi mọi quyết định vào mục "Quyết định HITL #3" của `triage.md` (mỗi TC cần duyệt một dòng). **Duyệt một phần**: hỏi lại từng TC còn lại (bác kèm nguyên nhân hay hoãn kèm lý do); không đặt `hitl_pending = null` khi còn TC real-bug chưa có quyết định. (Khuyến nghị; SQ-E05)
Bug bị từ chối: ghi lý do vào `triage.md`, chuyển theo nguyên nhân (`docs/qa-kit/pipeline-web-api-playwright.md` mục 5.3):
- **Báo nhầm do code test sai**: chuyển lại thành script-issue để healer-playwright xử lý (tính vào `heal_counters`).
- **Expected của TC viết sai** (không phải bug, không phải lỗi script; quyết định chủ kit 11): chuyển về `test-impl` sửa expected của TC → chạy `npm run check:docs -- <feature>` → gọi `qa-reviewer` (test-impl) soát riêng TC đó, mục "Sửa expected sau HITL #3" (CK-TI-09; Khuyến nghị, SQ-E03) → đặt `hitl_pending = "HITL #2"` → người dùng duyệt lại riêng TC đó (HITL #2 thu nhỏ) → `script-gen-playwright` sửa code → soát phần sửa theo luật trước lần chạy chính thức → `executor-playwright` chạy lại. healer-playwright vẫn không được sửa expected. Cùng TC bị bác lần thứ hai vì expected sai: dừng, báo người dùng 3 ý kèm các lựa chọn ở `docs/qa-kit/pipeline-web-api-playwright.md` mục 6.2. (Khuyến nghị cho lần thứ hai)
- **Sản phẩm làm điều requirement và Q&A không nói tới** (kể cả `spec-gap`): thành câu hỏi mới trong `q-and-a.md`, người duyệt trả lời như HITL #1 rồi mới chốt bug hay không. (Khuyến nghị; F-06)

## Bước 6: bug report → `defects.md`
Gọi agent **`bug-reporter`** (`.claude/agents/bug-reporter.md`, chuẩn ISTQB / ISO/IEC/IEEE 29119-3) với danh sách bug đã duyệt và severity đã chốt ở HITL #3. Agent tự tái hiện từng bug trên trình duyệt sạch, thử biến thể, viết `defects.md` (khuôn ở agent bug-reporter mục 4b) và `evidence/bugs/<ticket>_BUG-xx/manual/`.
Tự làm lại các bước tái hiện trên trình duyệt sạch trước khi ghi. Thử cả **biến thể** (chiều ngược lại, dữ liệu khác, trang khác). Tái hiện độc lập bằng script riêng `tests/repro/<feature>.repro.ts` (dùng `tests/repro/repro-kit.ts`, chạy `npm run repro -- <feature>`): ảnh + README (thao tác, kết quả, số lần lặp) vào `evidence/bugs/<ticket>_BUG-xx/manual/`. Tái hiện bằng tay thật thì ghi rõ "bằng tay".
Có biến thể thì **mở rộng TC đang bắt bug** để kiểm tra mọi biến thể (`expect.soft`), không tạo TC mới, và chụp lại evidence cho mọi biến thể.
Test của bug đã duyệt giữ nguyên trạng thái **fail** theo PW-17, PW-18: giao **script-gen-playwright** (không phải healer-playwright) thêm `test.fail(true, 'BUG-xx: …')` hoặc cổng `gateThenFail()` + tag `@BUG-xx` và `'BUG-xx': '[id_bug_n]'` vào `tests/data/bugs.ts` (typecheck + lint 0 error); orchestrator ghi `BUG-xx` vào cột `notes` của TC (RTM đọc cột này), rồi giao executor-playwright chạy chính thức `npm run test:run -- <feature> --official -g "TC-xxx"` (gồm mọi TC của spec đó chưa có kết quả trên spec mới, vì đánh dấu bug là đổi spec; R2-01) và chụp lại evidence: `npm run test:evidence -- <feature> --official -g "TC-xxx"`. Phần code đổi và câu `notes` orchestrator ghi được qa-reviewer soát trong `reviews/review-defects.md` (CK-DEF-08). (Khuyến nghị cho lần chạy và soát; SQ-A04)
Bug không tái hiện độc lập được: không tự bỏ; báo người dùng 3 ý (C-26), người dùng chọn đường đi (agent bug-reporter mục 1 ý 7).

## Bước 7: RTM → `npm run rtm` → `rtm.md` + `rtm-report.html`
Ma trận: **AC → viewpoint → TC → kết quả → bug**; kết quả lấy từ lần chạy full mới nhất, các lần chạy tập con mới hơn thay kết quả của riêng TC của chúng; kết quả của mỗi TC là của lần chạy ghi ở cột "Lần chạy" (`docs/qa-kit/tooling-web-api-playwright.md` mục 4). Cột: `AC | Viewpoint | Test case | Kỹ thuật | Tự động | Kết quả | Lần chạy | Bug`.
Tổng hợp: % AC có TC, % AC đạt (mọi TC liên quan Passed; skip / blocked / flaky / chờ xác nhận / chưa chạy thì **không** tính đạt), các AC chưa có TC (gap), số bug đang mở theo AC, số TC flaky / cần làm tay. Lỗi khi chưa có lần chạy full, lần gốc gắn `env-issue` hay kết quả hết hiệu lực vì code đổi; cảnh báo khi số TC lệch.
Tạo bằng `npm run rtm -- <feature>` (không làm tay, chỉ feature đang làm): `rtm.md` xem trên GitHub, `rtm-report.html` tự chứa, mở bằng trình duyệt. Script báo Lỗi (exit 1): code test dùng chung đổi → chạy lại full; file spec đổi → chạy lại `-g` các TC script liệt kê; rồi sinh lại (C-05). Sau bước 6 + 7 gọi `qa-reviewer` với bước `defects` → `reviews/review-defects.md`.

## Chốt flaky (trước Bước 8, khi còn TC `flaky`)
Giao executor-playwright `npm run test:stability -- <feature> --official 10 -g "TC-xxx"` (web thêm `--cpu 4`), giữ trace lần fail; executor-playwright ghi kết luận vào mục "Flaky" của `triage.md`. Kết luận đi đúng một đường: lỗi code test → **Vòng lặp healer**; lỗi sản phẩm → real-bug x/N, **HITL #3**; chưa rõ → đưa vào "Cần người dùng quyết": cách ly theo PW-31 (vẫn chặn điều kiện xong) hay điều tra tiếp. Nhãn chỉ đóng ở đây: executor-playwright ghi `flaky_closed` vào `labels.json`, quyết định đóng của người duyệt thì orchestrator chép vào đó; lần pass sau không xoá nhãn. (Khuyến nghị; PW-21, SQ-E01, R2-03)

## Bước 8: review cuối và cổng commit / push
Gọi `qa-reviewer` (final) → `reviews/review-final.md`: soát **toàn bộ** chức năng theo điều kiện xong ở `docs/qa-kit/pipeline-web-api-playwright.md` mục 11 (checklist CK-FINAL). Sửa nhóm chặn việc + sai sự thật, còn lại backlog (C-24); code đổi thì chạy lại lần chính thức và RTM; quét bảo mật (C-39); kiểm lại theo luật lượt 2.
Cuối cùng in tóm tắt: số TC, pass/fail, số bug, coverage (% AC đạt). Gợi ý commit, trình danh sách commit và chờ người dùng duyệt (C-35). Feature chỉ hoàn tất sau cổng này.

## Bước 9: hoàn tất đợt test
Khi kết thúc một đợt (một hay nhóm feature): làm CK-CLOSE-01 → 06 (`docs/qa-kit/kickoff-checklist-core.md` mục 7), điền báo cáo `docs/test-completion-report-<đợt>.md` theo `docs/qa-kit/template-test-completion-report-core.md` với số liệu do script sinh (C-14), gọi `qa-reviewer` (completion) soát → `reviews/review-completion-<đợt>.md` ở gốc repo (không trong `qa-runs/<feature>/`), rồi người duyệt duyệt báo cáo và danh sách commit cuối. Chi tiết: `docs/qa-kit/pipeline-web-api-playwright.md` mục 10. (Khuyến nghị; ADD-07)

## Test lại và hồi quy sau khi bug được sửa
Khi dev báo đã sửa (bug `Fixed` / `Retest` trong `defects.md`): không chạy lại cả pipeline, làm theo `docs/qa-kit/pipeline-web-api-playwright.md` mục 9: chọn TC của bug, biến thể và bộ hồi quy bằng phân tích ảnh hưởng của bản sửa trên sản phẩm (vùng và AC của bug, ghi chú sửa hoặc PR của dev, rủi ro; không theo diff của repo test), ghi mục "Kế hoạch test lại" trong `triage.md`, đặt `hitl_pending = "Test lại"` → người duyệt duyệt bộ hồi quy (ghi dòng "Duyệt bộ hồi quy") → executor-playwright chạy chính thức `-g` → qa-reviewer (executor, CK-RT) → `hitl_pending = "Test lại"`, người duyệt chốt `Closed` / `Reopened` (ghi dòng "Quyết định test lại"; R2-08) → script-gen-playwright gỡ `test.fail()` khi `Closed`, executor-playwright chạy `-g` lại các TC của spec đó, qa-reviewer soát (CK-DEF-08), bug-reporter cập nhật `defects.md` → RTM, Bước 8. Test bug đã biết bỗng pass mà chưa có báo sửa: hỏi qua `q-and-a.md` trước. Thấy bug mới Critical / High hoặc hành vi khác requirement: chạy pipeline đầy đủ. (Khuyến nghị)

## Trước khi nén ngữ cảnh hay chuyển phiên
Ghi vào `qa-runs/<feature>/session-notes.md` (ghi đè, commit cùng bước đang làm; phiên mới đọc file này trước bảng Resume) (Khuyến nghị; ADD-11, ST-15): AC và quyết định đã chốt (trỏ `q-and-a.md`); câu hỏi còn mở; bước hiện tại và việc kế tiếp; đường dẫn evidence và lỗi đang xử lý, kèm commit SHA; file, tài khoản, dữ liệu đang giữ hoặc không được đụng. Bỏ log dài và các lần thử sai.

---

## Resume
Đọc từ trên xuống, dòng đầu tiên khớp quyết định việc tiếp theo; không dòng nào cho phép bỏ qua review hay cổng commit. Bảng chuẩn ở `docs/qa-kit/pipeline-web-api-playwright.md` mục 8.2; sửa bảng nào thì sửa cả hai trong cùng commit.

| Có gì trong `qa-runs/<feature>/` | Việc tiếp theo |
|---|---|
| `.qa-state.json` có `hitl_pending != null` | Nhắc người duyệt HITL đó (hay cổng `"Test lại"`), không chạy bước sau |
| `triage.md` có mục `## Kế hoạch test lại <ngày>` chưa có dòng "Duyệt bộ hồi quy" | Luồng test lại: nhắc người duyệt duyệt bộ hồi quy, không chạy |
| Mục "Kế hoạch test lại" đã có lần chạy chính thức `-g`, bug còn `Retest`, chưa có dòng "Quyết định test lại" | Luồng test lại: nhắc người duyệt chốt `Closed` / `Reopened` |
| Chỉ có `requirement/requirement.md` | Bước 1 |
| `spec-review.md` + `viewpoint.csv`, chưa có `reviews/review-test-design.md` | Soát bước 1 |
| `reviews/review-test-design.md`, `q-and-a.md` chưa có dòng mốc `Chốt HITL #1` | HITL #1 |
| `q-and-a.md` có mốc `Chốt HITL #1`, chưa có `test-cases.csv` | Bước 2 |
| `test-cases.csv` có TC chưa `approved` | Soát bước 2 (nếu chưa có review; TC sửa expected: CK-TI-09), rồi HITL #2 |
| Mọi TC dùng được ở trạng thái `approved`, chưa có `tests/specs/<feature>.spec.ts` | Bước 3 |
| Có spec, chưa có `reviews/review-script-gen.md` | Soát bước 3 |
| Có `reviews/review-script-gen.md`, chưa có `run-results/run-*.json` | Luật trước lần chạy chính thức, rồi bước 4 |
| `run-results/labels.json` gắn `env-issue` cho lần chạy mới nhất | Kiểm tiêu chí chạy lại, báo người dùng; môi trường sống thì chạy lại bước 4 |
| Có `triage.md`, chưa có `reviews/review-executor.md` | Soát bước 4 |
| `triage.md` còn script-issue (kiểm `heal_counters`) | Vòng lặp healer hoặc `needs-manual-fix` |
| Mục "needs-manual-fix" của `triage.md` có TC chưa có quyết định | Nhắc người duyệt ("Cần người dùng quyết", C-27) |
| `triage.md` có real-bug hoặc bug đã biết chưa có trong `defects.md`, mục "Quyết định HITL #3" chưa có quyết định cho mọi TC đó | HITL #3 |
| `triage.md` có `spec-gap` chưa thành câu trả lời trong `q-and-a.md` | HITL #3 (Khuyến nghị) |
| Mục "Quyết định HITL #3" có bug đã duyệt, chưa có `defects.md` hoặc `defects.md` chưa có bug đó | Bước 6 |
| Bug trong `defects.md` mà spec chưa có tag `@BUG-xx`, hoặc chưa có lần chạy chính thức `-g` sau khi đánh dấu | Giao script-gen-playwright đánh dấu, executor-playwright chạy `-g`, soát CK-DEF-08 |
| Có `defects.md` (hoặc không có bug cần duyệt), chưa có `rtm.md` | Bước 7 |
| Có `rtm.md` + `rtm-report.html`, chưa có `reviews/review-defects.md` | Soát bước 6 + 7 (**chưa hoàn tất**) |
| Có `reviews/review-defects.md`, `labels.json` / `triage.md` còn TC `flaky` chưa chốt | Chốt flaky |
| Có `reviews/review-defects.md`, chưa có `reviews/review-final.md` | Bước 8 |
| `reviews/review-final.md` còn Nghiêm trọng / Lớn chưa xử lý, hoặc chưa có lượt 2 / mục "Orchestrator tự kiểm" | Sửa, kiểm lại theo luật lượt 2 |
| Review cuối đã xử lý, commit của feature chưa được duyệt | Trình danh sách commit |
| Commit của feature đã được người dùng duyệt | Feature hoàn tất: feature sau, hoặc bước 9 khi hết đợt |

## Nguồn
- Thân bài: nguồn P: `.claude/commands/qa-orchestrator.md` (`867d71c`), nguyên văn trừ: tên agent mới (quyết định chủ kit 7); bỏ biểu tượng trang trí ở tiêu đề, sơ đồ chữ và tin nhắn HITL (bản chữ sạch theo pipeline mục 5.1); kết luận review và mức phát hiện viết bằng chữ (quyết định chủ kit 8); đặt `hitl_pending = "HITL #1"` lên cuối Bước 1 (soát QA F-33); dòng "cập nhật `docs/ai-agent-workflow.md` và `.html`" đổi thành C-31 (quyết định chủ kit 12); khuôn bug ở Bước 6 chuyển sang agent bug-reporter (quyết định chủ kit 15).
- Thêm theo quyết định chủ kit: luật lượt 2 (9), luật trước lần chạy chính thức (10, nguyên văn), đường bug bị bác vì expected sai (11); "bác lần 2 cùng TC → báo người dùng" (pipeline mục 6.2, Khuyến nghị).
- Thêm theo soát QA (Khuyến nghị): review sau mỗi vòng healer (F-07), dừng sau một lần làm lại (F-18), mục "Thay đổi sau HITL #1" (F-19), đường hành vi ngoài requirement (F-06), mốc hoàn tất sau cổng commit và bảng Resume theo pipeline mục 8.2 (F-08), Bước 8, Bước 9 (ADD-07), luồng test lại (pipeline mục 9; ADD-08, ADD-25), nhãn `env-issue` / `spec-gap` (agent executor-playwright; ADD-27).
- `kit_version`: nguồn L: `.claude/commands/qa-orchestrator.md` trường `pipeline_version` (ý). Danh sách trước khi nén ngữ cảnh: A `anhdang28/AI-testing/03-ai-for-qa-playbook/05-workspace-compact-and-knowledge-base.md` mục 1.2 (ý, viết lại; ADD-11).
- Sửa sau soát v0.1 (Khuyến nghị; mã ở `docs/qa-kit/sources-core.md` mục 7.3): bug đã biết chưa có report qua HITL #3 (SQ-A02); lần chạy chính thức và soát sau khi đánh dấu bug (SQ-A04); mục Chốt flaky (SQ-E01); soát TC sửa expected (SQ-E03); bảng Resume đọc mốc có commit, thêm dòng `spec-gap` và 5 dòng trạng thái (SQ-E04, ST-06); duyệt một phần ở HITL #3 (SQ-E05); test lại theo phân tích ảnh hưởng (SQ-D01); nơi lưu hoàn tất của đợt (SP-11); `session-notes.md` (ST-15); nhãn "Khi lệch" theo thứ tự hiệu lực (ST-13).
- Sửa sau soát v0.1 lượt 2 (Khuyến nghị; mã ở `docs/qa-kit/sources-core.md` mục 7.4): kết quả còn hiệu lực theo code dùng chung và file spec (R2-01); đóng nhãn flaky (R2-03); xác nhận kết quả test tay (R2-04); câu cũ ở Bước 7 (R2-06); cổng của luồng test lại và giá trị `"Test lại"` (R2-08); câu file thua ở nhãn "Khi lệch" (SP-20).
- Không lấy: "approve-all" của L; chế độ bỏ qua HITL #2.
