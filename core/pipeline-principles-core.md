# Nguyên tắc pipeline chung (pipeline-principles-core)

Nguyên tắc vận hành đội agent đúng với mọi pipeline: vai, cổng duyệt, vòng review, trạng thái; gom nguyên văn từ các đồ án đã làm.

- **Áp dụng cho**: `pipeline-<topic>.md` của mọi topic, `.claude/commands/qa-orchestrator.md`
- **Nguồn**: playwright-ai-qa-portfolio (`docs/ai-agent-workflow.md`, `qa-orchestrator.md`) → learn-ai-automation-test (`CLAUDE.md`)
- **Pipeline cụ thể**: mỗi topic một file `pipeline-<topic>.md`

## Nguồn A1: điểm duyệt của người và luật vận hành (playwright-ai-qa-portfolio)

Nguyên văn từ `docs/ai-agent-workflow.md`.

### 4. Điểm duyệt của người (HITL)

| Điểm | Người quyết gì | Kết quả ghi vào |
|---|---|---|
| HITL #1 | Trả lời câu hỏi mở về requirement (kèm review test-design) | cột Trả lời của `q-and-a.md`; câu dùng lại được thêm vào `knowledge-base/q-and-a-archive.md` |
| HITL #2 | Duyệt viewpoint + test case, hoặc góp ý để test-impl sửa | cột `status` của `test-cases.csv` |
| HITL #3 | Duyệt bug thật và severity; bug bị từ chối (báo nhầm) chuyển lại thành script-issue cho healer | danh sách bug chuyển cho bug-reporter |
| Commit / push | Duyệt danh sách commit sau review cuối | lịch sử git |

Phiếu HITL do orchestrator tóm tắt (gộp câu hỏi, thêm đề xuất) cũng phải qua qa-reviewer đối chiếu với `q-and-a.md` trước khi đưa người duyệt, để không sót câu hay đổi ý.

### 5. Luật vận hành

1. **Chỉ orchestrator gọi agent.** Agent không gọi nhau, chỉ đọc / ghi file, nên mọi bước đều xem lại được.
2. **Máy kiểm trước, người soát sau.**
   - `npm run check:docs -- <feature>` (CRLF, link hỏng, CSV lệch cột, ID lệch giữa các file, thông tin cá nhân) chạy trước mỗi lượt review; với code là `npm run typecheck` + `npm run lint` (luật lint: [Bài 11](learning/11-eslint-ci-va-hoan-thien.md)).
   - Lý do: lỗi cơ học từng lọt (RTM đọc 0/4 trạng thái bug vì CRLF, bài học L20 trong `qa-reviewer.md`), để máy bắt thì reviewer dành thời gian cho oracle, biến thể, severity.
3. **Chạy thử không ghi vào `qa-runs/`.** Chỉ executor (lần chạy chính thức) dùng `npm run test:run` / `test:evidence`; chạy thử, chạy với server giả, chạy của reviewer dùng `npx playwright test -g` và ghi ra thư mục nháp. Lý do: một lần chạy thử đã đè evidence thật chưa commit (L19). Máy chặn: `test:run`, `test:evidence`, `test:stability` từ chối chạy khi thiếu cờ `--official`.
4. **Tái hiện bug độc lập.** bug-reporter tái hiện bằng phiên trình duyệt mới và cách thao tác khác code test (`npm run repro`), để chắc lỗi nằm ở sản phẩm chứ không ở code test.
5. **Healer chỉ sửa test sai.** Không đụng real-bug, không sửa expected, không `test.skip` / `test.fixme`; debug thấy web làm sai thì trả lại `reclassify: real-bug`. Không thêm, dời, xóa `test.fail()` / `gateThenFail()` hay nhãn `CORRECT` (L18).
6. **Không tự đóng phát hiện review.** Không tái hiện được hay không làm được thì trao đổi lại với qa-reviewer, rồi báo người dùng 3 ý: khác ở đâu, chốt thế nào, phương án đề xuất. Lý do: một kết luận "không tái hiện được" vội vàng từng suýt bỏ sót bug thật (SD-102 B5).
7. **Vòng bắt buộc trước khi push.** Sửa theo review và điền bảng "Xử lý sau review"; còn phát hiện mức nghiêm trọng / lớn thì qa-reviewer kiểm lại lượt 2 (chỉ phần thay đổi), chỉ còn góp ý nhỏ thì orchestrator tự kiểm; sau đó người dùng duyệt commit / push.
8. **Mặc định chạy tuần tự từng feature** để không vượt hạn mức sử dụng (Bài 10 từng chạm hạn mức giữa chừng); chỉ chạy song song khi người dùng yêu cầu.
9. **Mở đầu file theo chuẩn.** Mọi file agent viết ra mở đầu bằng 1 câu mô tả + 3–6 dòng thông tin chính (≤ ~80 từ), chi tiết đặt ở mục riêng bên dưới ([chuẩn phần mở đầu](chuan-mo-dau-tai-lieu.md)); qa-reviewer kiểm điểm này.

## Nguồn A2: review sau mỗi bước, trạng thái, chạy tiếp (playwright-ai-qa-portfolio)

Nguyên văn từ `.claude/commands/qa-orchestrator.md`.

### 🔍 Review sau mỗi bước
**Trước khi gọi qa-reviewer**: chạy `npm run check:docs -- <feature>`; còn ❌ thì trả lại agent của bước đó sửa trước (máy kiểm trước, người soát sau; người dùng chốt 2026-11-29: để AI không lặp lỗi cơ học và mỗi lượt review đỡ tốn).
Sau **mỗi** bước test-design, test-impl, script-gen, executor: gọi agent `qa-reviewer` với tên bước.
- Kết luận 🔴 "Phải làm lại": gọi lại bước đó kèm `reviews/review-<bước>.md` (tối đa 1 lần), rồi review lại.
- Kết luận ⚠️ hoặc ✅: đưa `reviews/review-<bước>.md` vào thông báo HITL kế tiếp để người duyệt quyết định sửa gì.
- **Vòng bắt buộc trước khi push** (người dùng chốt 2026-11-25): qa-reviewer soát → sửa theo review, điền bảng "Xử lý sau review" → qa-reviewer **kiểm lại lượt 2** (thêm mục `## Kiểm lại lượt 2`) tới khi ✅ → trình người dùng danh sách commit → người dùng duyệt mới push. Áp dụng cho mọi thay đổi, kể cả việc nhỏ ngoài bước (script, tài liệu agent).
- **Mặc định chạy tuần tự từng feature** để đỡ tốn hạn mức (người dùng chốt 2026-11-27, sau khi Bài 10 chạm hạn mức chi tiêu giữa chừng). Chỉ chạy song song khi người dùng yêu cầu.
- **Agent chạy song song** (vd 2 feature cùng lúc): mỗi agent dùng **thư mục nháp riêng** (`<scratchpad>/<feature>-<bước>/`), số bug tạm riêng (`BUG-A*`, `BUG-B*`), chỉ sửa file của feature mình; orchestrator chốt các quyết định chung cho cả hai (Bài 10: agent RB-102 ghi đè script nháp của RB-101).
- **Chạy thử không được ghi vào `qa-runs/`** (người dùng chốt 2026-11-27, sau khi lần chạy thử với server giả của reviewer đè evidence thật của RB-101 TC-004). Chỉ **executor** (lần chạy chính thức) được dùng `npm run test:run`, `npm run test:evidence` hoặc `EVIDENCE=1`, vì các lệnh này ghi vào `qa-runs/<feature>/run-results/` và `evidence/`. Chạy thử, chạy bằng server giả (stub), chạy của reviewer: dùng `npx playwright test <spec> -g "<TC>" --reporter=json`, ghi kết quả ra thư mục nháp. Trước mỗi lần chạy có ghi vào `qa-runs/`: nếu `git status` thấy evidence / run-results **chưa commit**, sao lưu ra thư mục nháp trước.
- **Phiếu HITL do orchestrator tóm tắt** (gộp câu hỏi, rút gọn, thêm đề xuất) **cũng phải qua qa-reviewer** đối chiếu với `q-and-a.md` trước khi đưa người dùng: không sót câu / ý con, đề xuất khớp bản gốc, chỗ orchestrator tự thêm ý phải được nêu rõ (người dùng chốt 2026-11-26).
- **Soát đủ mà không tốn thừa** (người dùng chốt 2026-11-26):
  - Đưa sẵn cho qa-reviewer **kết quả chạy** (`run-results/*.json`, số liệu, lỗi đã đọc): reviewer chỉ chạy lại test nào nghi ngờ (`-g`), không chạy lại cả spec.
  - **Soát sâu theo rủi ro:** kỹ ở test có `test.fail()`, oracle, điểm đổi trang, phân loại bug; lướt ở test giao diện đơn giản đã pass ổn định.
  - **Lượt 2 chỉ soát phần thay đổi** (`git diff`) so với từng phát hiện, không soát lại từ đầu.
  - **Lượt 2 chỉ chạy khi lượt 1 còn phát hiện 🔴 (nghiêm trọng) hoặc 🟠 (lớn)** (người dùng chốt 2026-11-27). Chỉ có 🟡 (góp ý nhỏ) / ❓ thì orchestrator **tự kiểm** từng dòng bảng "Xử lý sau review" với code (đọc lại, chạy typecheck / test liên quan) rồi ghi `## Orchestrator tự kiểm` vào file review; vẫn trình người dùng trước khi push.
  - Sửa theo review: nếu agent đã viết còn ngữ cảnh gọn thì gọi lại nó; nếu ngữ cảnh đã phình (nhiều lượt, file lớn) thì **tạo agent mới, chỉ đưa đúng file + danh sách phát hiện** (rẻ hơn). Sửa máy móc theo danh sách rõ ràng dùng model Sonnet.
  - Feature rất lớn và cần gấp mới chia nhiều qa-reviewer song song theo màn hình (nhanh 2–3 lần, tốn token 1,5–2 lần).

#### Khi không tái hiện được / không làm được một phát hiện của qa-reviewer
**Không tự đóng phát hiện.** Quay lại trao đổi với `qa-reviewer` (gửi đúng cách mình đã thử), hai bên chốt giải pháp (xem `qa-reviewer.md` mục 6b), rồi **báo lại người dùng** trước khi làm tiếp, gồm 3 ý:
1. **Không tái hiện được / không làm được ở điểm nào**: mình đã thử thế nào, khác phát hiện của reviewer ở đâu.
2. **Sau khi trao đổi, chốt thế nào**: kết luận của hai bên (phát hiện đúng / đúng một phần / sai) kèm bằng chứng, và sẽ làm gì.
3. **Phương án đề xuất**: 1–2 phương án, nêu phương án tối ưu (lợi / hại ngắn gọn) để người dùng dễ quyết.
Lý do: reviewer có nghiệp vụ test chuẩn; một kết luận "không tái hiện được" vội vàng có thể bỏ sót bug thật (SD-102 B5: chỉ nghe `console`, thực tế là `pageerror`).

Đặt `hitl_pending = "HITL #1"`.

### State: `qa-runs/<feature>/.qa-state.json`
Chỉ lưu những thứ **không suy ra được từ file kết quả** (file này không commit):
```json
{ "feature": "saucedemo-login-screen", "hitl_pending": null, "heal_counters": {}, "last_run_id": null, "last_error": null }
```
- `hitl_pending`: `"HITL #1"` | `"HITL #2"` | `"HITL #3"` | `null`
- `heal_counters`: `{ "TC-003": 1 }`

Trạng thái từng bước suy ra từ việc file kết quả đã tồn tại hay chưa (xem mục **Resume**).

---

### Resume
- `hitl_pending != null` → đang chờ người duyệt HITL đó
- Có `spec-review.md` + `viewpoint.csv` → bước 1 xong
- `q-and-a.md` không còn câu blocking `Open` → HITL #1 xong
- Có `test-cases.csv` và các TC ở trạng thái `approved` → HITL #2 xong
- Có `tests/specs/<feature>.spec.ts` → bước 3 xong
- Có `triage.md` → bước 4 xong
- Có `defects.md` → bước 6 xong
- Có `rtm-report.html` → hoàn tất

## Nguồn B1: nguyên tắc cốt lõi (learn-ai-automation-test)

Nguyên văn từ `CLAUDE.md`.

### Nguyên tắc cốt lõi
- **Chỉ orchestrator gọi subagent** — subagent không gọi nhau trực tiếp
- **Giao tiếp qua filesystem** — agents đọc/ghi artifact, không trao đổi trực tiếp
- **3 HITL checkpoint bắt buộc** (trừ HITL #2 có thể skip với approve-all mode)
- **Phase status** suy từ sự tồn tại của artifact, không từ `.qa-state.json`

## Nguồn bổ sung

Phần bổ sung từ repo tham khảo và nguồn uy tín khác: xem mục cùng tên sau khi PM và QA duyệt.
