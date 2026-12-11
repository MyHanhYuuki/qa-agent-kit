# Pipeline test web E2E và API bằng Playwright (pipeline-e2e-api-playwright)

Các bước, agent, đầu ra và điều kiện xong của pipeline Playwright, gom nguyên văn từ các đồ án đã làm.

- **Agent tham gia**: test-design, test-impl, script-gen, executor, healer, bug-reporter, qa-reviewer + lệnh qa-orchestrator
- **Cổng duyệt**: 3 HITL
- **Nguồn**: playwright-ai-qa-portfolio (`docs/ai-agent-workflow.md`, `qa-orchestrator.md`) → learn-ai-automation-test (`yeu-cau-build-he-thong-qa.md`)
- **Đã kiểm chứng**: 5 feature (3 web, 2 API), 231 test case, 57 bug

## Nguồn A1: quy trình đội agent (playwright-ai-qa-portfolio)

Nguyên văn từ `docs/ai-agent-workflow.md`.

### 1. Tóm tắt

Pipeline QA gồm **6 agent theo bước** (test-design, test-impl, script-gen, executor, healer, bug-reporter), **1 agent soát (qa-reviewer)** chạy sau mỗi bước và **1 lệnh điều phối** `/qa-orchestrator`; agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
Người duyệt chốt ở **3 điểm HITL** (human-in-the-loop: pipeline dừng chờ người quyết) và duyệt mọi commit / push.
Dự án phát triển tiếp từ repo v1 [learn-ai-automation-test](https://github.com/MyHanhYuuki/learn-ai-automation-test): giữ quy trình QA, chỉ thêm công cụ Playwright MCP cho các agent cần trình duyệt thật (chi tiết: [mcp.md](mcp.md)).

### 2. Sơ đồ luồng

Hình khối: chữ nhật = agent theo bước, bo tròn = qa-reviewer, hình thoi = người duyệt / rẽ nhánh, hình bình hành = file kết quả. Mỗi nút qa-reviewer gồm cổng máy kiểm `npm run check:docs -- <feature>` chạy trước (còn lỗi thì trả agent của bước đó sửa, chưa review).

```mermaid
flowchart TD
    REQ[/"requirement/requirement.md"/] --> TD["[1] test-design"]
    TD --> O1[/"spec-review.md, viewpoint.csv,<br/>q-and-a.md, known-issues.md, improvements.md"/]
    O1 --> R1(["check:docs, qa-reviewer"])
    R1 --> H1{"HITL #1<br/>trả lời câu hỏi"}
    H1 --> TI["[2] test-impl"]
    TI --> O2[/"test-cases.csv, test-data.md"/]
    O2 --> R2(["check:docs, qa-reviewer"])
    R2 --> H2{"HITL #2<br/>duyệt test case"}
    H2 -- "cần sửa" --> TI
    H2 -- "duyệt" --> SG["[3] script-gen<br/>--list, typecheck, lint: 0 error"]
    SG --> O3[/"tests/pages/, tests/specs/feature.spec.ts"/]
    O3 --> R3(["check:docs, qa-reviewer"])
    R3 --> EX["[4] executor<br/>lần chạy chính thức"]
    EX --> O4[/"run-results/*.json, triage.md, evidence/"/]
    O4 --> R4(["check:docs, qa-reviewer"])
    R4 --> Q{"Phân loại"}
    Q -- "script-issue" --> HE["[5] healer<br/>tối đa 2 vòng / TC"]
    HE -- "chạy lại các TC đã sửa" --> EX
    HE -- "quá 2 vòng" --> MF[/"needs-manual-fix"/]
    Q -- "flaky" --> FL[/"ghi nhận, không chặn"/]
    Q -- "real-bug" --> H3{"HITL #3<br/>duyệt bug + severity"}
    H3 -- "từ chối (báo nhầm)" --> HE
    H3 -- "duyệt" --> BR["[6] bug-reporter<br/>tái hiện độc lập"]
    BR --> O6[/"defects.md, evidence/bugs/*/manual/"/]
    Q -- "pass / chỉ flaky" --> RT
    O6 --> RT["[7] orchestrator<br/>npm run rtm"]
    RT --> O7[/"rtm.md, rtm-report.html"/]
    O7 --> R5(["check:docs, qa-reviewer<br/>review-defects.md"])
    R5 --> RF(["qa-reviewer: review cuối<br/>review-final.md"])
    RF --> P{"Người duyệt<br/>commit / push"}
    P --> CI["CI: GitHub Actions"]

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class TD,TI,SG,EX,HE,BR,RT agent
    class R1,R2,R3,R4,R5,RF review
    class H1,H2,H3,Q,P human
    class REQ,O1,O2,O3,O4,O6,O7,MF,FL file
```

Hiển thị được trên GitHub. Trong VS Code cần extension *Markdown Preview Mermaid Support*.

### 3. Bảng vai

| Bước | Agent | Vào | Ra | Kiểm trước khi giao | Trình duyệt (MCP) |
|---|---|---|---|---|---|
| 1 | test-design | requirement, `knowledge-base/q-and-a-archive.md` | spec-review, viewpoint.csv, q-and-a, known-issues, improvements | Mỗi AC có ≥ 1 viewpoint; `check:docs` | Có: khám phá web |
| 2 | test-impl | viewpoint, Q&A đã trả lời, known-issues | test-cases.csv, test-data.md | Mọi viewpoint trong phạm vi và mọi BUG-xx có TC; `check:docs` | Không |
| 3 | script-gen | test-cases.csv, test-data.md | Page Object, `tests/specs/<feature>.spec.ts` | `--list` khớp số TC tự động hóa; `npm run typecheck` + `npm run lint` 0 error; bug đã biết có phần đang đúng: cổng `gateThenFail` trước `test.fail()` (L18); không chạy test | Có: kiểm locator |
| 4 | executor | spec, phạm vi do orchestrator giao | `run-results/*.json`, `triage.md`, `evidence/` | `check:docs`; không sửa code | Không (chạy bằng `npm run test:run`) |
| 5 | healer | TC gắn nhãn script-issue | code đã sửa, `healing-log.md` | Chạy lại riêng TC vừa sửa; typecheck + lint 0 error | Có: chạy và debug test |
| 6 | bug-reporter | bug đã duyệt ở HITL #3 | `defects.md`, `evidence/bugs/*/manual/`, `tests/repro/<feature>.repro.ts` | Tái hiện ≥ 2 lần; typecheck + lint cho script repro; `check:docs` | Có: tái hiện |
| 7 | orchestrator | test case, lần chạy mới nhất, defects | `rtm.md`, `rtm-report.html` (`npm run rtm`) | Script tự cảnh báo khi lần chạy không đủ hoặc số TC lệch | Không |
| sau mỗi bước | qa-reviewer | đầu ra của bước + mọi tài liệu trước đó | `reviews/review-<bước>.md`, `review-final.md` | Chạy `check:docs` trước; chỉ báo cáo, không sửa file | Có: kiểm chứng |

**Healer chưa chạy lần nào**:
- Khâu này đã thiết kế sẵn nhưng chưa được kích hoạt.
- Qua 5 feature, `triage.md` cuối của cả 5 đều ghi 0 script-issue và `qa-runs/` có 0 file `healing-log.md` (Bài 6 bỏ qua vì không có test hỏng).
- Các lỗi code test từng gặp (vd SD-102 S1 → S4) được phát hiện ở review script-gen hoặc khi đọc lỗi, và sửa ngay trong bước chạy, ghi ở mục "Lỗi code test đã sửa" của [triage SD-102](../qa-runs/saucedemo-products-cart-screen/triage.md), không qua healer.

### 6. Nơi lưu kết quả

- Mỗi feature một thư mục `qa-runs/<feature>/` (requirement, tài liệu phân tích, test case, `run-results/`, `triage.md`, `defects.md`, `rtm.md` + `rtm-report.html`, `evidence/`, `reviews/`); `.qa-state.json` giữ trạng thái chờ HITL và số vòng healer, không commit.
- Code test dùng chung trong `tests/`.
- Cây thư mục đầy đủ: [README, mục Project structure](../README.md#project-structure).
- Tiến độ từng bài: [tổng quan dự án, mục 7](tong-quan-du-an.md).

### 7. Sau pipeline: CI

CI (GitHub Actions, không phải AI, [playwright.yml](../.github/workflows/playwright.yml)) có 3 job:
- **PR**: job `test` chạy typecheck + lint rồi web `@smoke`; job `api-smoke` chạy API `@smoke` trên Restful Booker cục bộ (Docker trong runner, ảnh ghim theo digest). Cả hai lỗi là đỏ thật (không `continue-on-error`); cả hai là **check bắt buộc**: `main` bật branch protection (2026-11-30), đỏ thì không gộp được.
- **Push vào `main`** (và chạy tay): job `test` chạy typecheck + lint rồi toàn bộ test web.
- **`api-full`**: toàn bộ API, hằng tuần trên máy chủ công khai; chạy tay chọn `public` hoặc `local`.

Executor không sửa code: lint hay typecheck fail trên CI là lỗi của code test, trả về script-gen / healer.

### 8. So với agent có sẵn của Playwright

Từ bản 1.56, Playwright có 3 agent tạo bằng `npx playwright init-agents` ([tài liệu Test Agents](https://playwright.dev/docs/test-agents)): **planner** (khám phá web, viết kế hoạch test), **generator** (biến kế hoạch thành code), **healer** (chạy và sửa test hỏng). Dự án không dùng 3 agent này mà viết agent riêng, chỉ mượn công cụ MCP của Playwright.

| Pipeline của dự án | Agent Playwright tương ứng | Khác biệt |
|---|---|---|
| test-design (requirement, viewpoint, Q&A) | planner (một phần) | planner đi từ web đang chạy, không đọc requirement, không hỏi lại BA / PO |
| test-impl (test case có kỹ thuật, có duyệt) | planner (một phần) | Kế hoạch của planner không có EP / BVA, không có bước duyệt |
| script-gen | generator | Cùng việc, cùng công cụ trình duyệt |
| executor (chạy + phân loại flaky / script-issue / real-bug) | không có | Playwright không có bước phân loại |
| healer | healer | Theo tài liệu Playwright, healer trả về "a passing test, or a skipped test if the healer believes that functionality is broken", tức có thể skip test để che bug. Healer của dự án không được skip, chỉ sửa script-issue |
| qa-reviewer, 3 HITL, bug report, RTM | không có | Phần quy trình QA, Playwright không làm |

Tóm lại: agent của Playwright lo phần viết và sửa code test; pipeline của dự án bọc thêm quy trình QA ở trước (phân tích yêu cầu, thiết kế test case) và ở sau (phân loại lỗi, bug report, truy vết), có người duyệt ở giữa.

Playwright khuyên tạo lại định nghĩa agent mỗi khi nâng cấp. Dự án dùng agent tự viết, nên khi nâng Playwright phải đối chiếu lại danh sách công cụ MCP trong dòng `tools:` của từng agent.

**Ngoài thực tế** (cuối 2026): AI agent cho testing còn mới, chưa có chuẩn chung.
- Team nhỏ, cần nhanh bộ hồi quy cho web có sẵn: thường dùng thẳng agent có sẵn (Playwright, Copilot…).
- Team cần truy vết và người duyệt (outsource có khách yêu cầu viewpoint, RTM; tài chính, y tế): tự dựng pipeline nhiều agent theo quy trình của mình, như dự án này.
- Cái "chuẩn" nằm ở quy trình QA (ISTQB: phân tích → thiết kế → thực thi → báo cáo); AI làm từng bước nhanh hơn, không thay quy trình.

| Tình huống | Nên dùng |
|---|---|
| Có requirement, cần test case được duyệt, cần RTM | Pipeline như dự án này |
| Web có sẵn, chưa có tài liệu, cần nhanh bộ smoke / hồi quy | Agent có sẵn của Playwright |
| Bộ test cũ hay hỏng vì đổi giao diện | healer (của Playwright hoặc của dự án), có người xem lại trước khi merge |

Đánh đổi: pipeline của dự án tốn nhiều token, thời gian và file phải bảo trì hơn; đổi lại mọi test truy được về yêu cầu và có người chịu trách nhiệm duyệt.

## Nguồn A2: pipeline của orchestrator (playwright-ai-qa-portfolio)

Nguyên văn từ `.claude/commands/qa-orchestrator.md`.

### Pipeline
```
requirement
  ↓
[1] test-design ──→ spec-review.md, viewpoint.csv, q-and-a.md, known-issues.md, improvements.md
  ↓
🔍 qa-reviewer ──→ reviews/review-test-design.md
  ↓
⏸ HITL #1: người trả lời câu hỏi (cột Trả lời trong q-and-a.md) + xem review
  ↓
[2] test-impl ────→ test-cases.csv, test-data.md
  ↓
🔍 qa-reviewer ──→ reviews/review-test-impl.md
  ↓
⏸ HITL #2: người duyệt viewpoint + test case
  ↓
[3] script-gen ───→ tests/pages/*, tests/specs/<feature>.spec.ts
  ↓
🔍 qa-reviewer ──→ reviews/review-script-gen.md
  ↓
[4] executor ─────→ run-results/<run_id>.json, triage.md
  ↓
🔍 qa-reviewer ──→ reviews/review-executor.md
  ↓
  ├─ script-issue → [5] healer → executor chạy lại subset (tối đa 2 vòng/TC)
  ├─ real-bug     → ⏸ HITL #3: người duyệt bug
  ├─ flaky        → ghi nhận, không chặn
  └─ all pass     → báo cáo
  ↓
[6] bug-reporter → defects.md + manual/      [7] RTM → rtm-report.html
  ↓
🔍 qa-reviewer ──→ reviews/review-defects.md, rồi review cuối reviews/review-final.md → người duyệt commit / push
```
Mỗi lượt qa-reviewer: chạy `npm run check:docs -- <feature>` trước (xem mục Review sau mỗi bước).

**Nguyên tắc**: chỉ orchestrator gọi agent. Agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.
**Đổi file này hoặc `.claude/agents/*.md`**: cập nhật `docs/ai-agent-workflow.md` và `docs/ai-agent-workflow.html` trong cùng commit (review ai-agent-workflow E1, E2: hai bản từng lệch từ 2026-11-25).

---

## Nguồn B1: các bước, đầu ra, điều kiện xong (learn-ai-automation-test)

Nguyên văn từ `MyHanhThem/yeu-cau-build-he-thong-qa.md`.

### 5. Pipeline: các bước, đầu ra, điều kiện xong
Sau **mỗi** bước gọi `qa-reviewer` (vai QC Lead, ISTQB, chỉ báo cáo, không sửa) → `reviews/review-<bước>.md` (mọi file do qa-reviewer viết gom chung thư mục `reviews/`), sửa theo review, rồi mới tới HITL hoặc bước sau.

#### Bước 0: Dựng dự án (một lần cho cả repo)
Theo mục 2 hoặc 4. **Xong khi:** `npx playwright test` chạy seed pass, đổi `BASE_URL` sai thì seed fail (R3), CI xanh, `CLAUDE.md` có đủ quy ước.

#### Bước 1: test-design (ISTQB: Test Analysis) → HITL #1
Đầu vào: `qa-runs/<feature>/requirement/requirement.md` (AC viết dạng `- **AC-n**: …`).
Khám phá web theo R2, rồi tạo:
| File | Nội dung |
|---|---|
| `spec-review.md` | Bảng AC (testable? ghi chú), Business Rules, bảng **quan sát** `O-xx` (thao tác, kết quả, ghi chú, quan sát mọi phần tử bị ảnh hưởng: R7), phạm vi |
| `viewpoint.csv` | `viewpoint_id,axis,description,priority,linked_ac,scope,source`. 4 trục: functional, data, flow, non-functional. Ghi cả viewpoint `scope=out` kèm nguồn quyết định |
| `q-and-a.md` | Phiếu duy nhất (R14): blocking / non-blocking, cột context, đề xuất, trả lời, trạng thái `Open/Answered`, ảnh hưởng tới test |
| `known-issues.md` | Bug thấy ngay khi phân tích: `BUG-xx`, mô tả, bằng chứng (O-xx), mức dự kiến, **TC phải bắt**, trạng thái. Kèm lưu ý cho các bước sau |
| `improvements.md` | Không phải bug theo AC nhưng nên cải thiện: `IMP-xx` |

Bắt buộc soát: luồng chuyển trạng thái (vào → thoát → vào lại, lỗi → thử lại, tải lại trang, nút Back), kiểm soát truy cập (mọi loại trang bên trong, **phiên giả mạo**: cookie, URL, token), dữ liệu biên, thông báo nguyên văn.
**⏸ HITL #1:** gửi người duyệt các câu `Open`. Chờ trả lời, ghi vào `q-and-a.md`, quy tắc dùng lại được thì ghi `knowledge-base/`.

#### Bước 2: test-impl (ISTQB: Test Design + Implementation) → HITL #2
`test-cases.csv` (15 cột): `tc_id,viewpoint_id,title,preconditions,steps,expected_result,test_data_ref,priority,type,technique,automation_feasibility,linked_ac,tags,status,notes`.
- Mọi viewpoint `scope=in` có ≥1 TC. Mọi `BUG-xx` có TC bắt, ghi `BUG-xx` ở cột `notes` (RTM đọc cột này).
- Kỹ thuật ghi đúng: EP, BVA (chỉ khi có biên), Decision Table, State Transition, Error Guessing.
- Expected **đo được** (nguyên văn text, URL, trạng thái). Không có mật khẩu thật trong TC, tham chiếu `TD-xx`.

`test-data.md`: bảng `TD-xx` (dữ liệu) và `MSG-xx` (thông báo nguyên văn).
**⏸ HITL #2:** người duyệt duyệt test case → `status = approved`.

#### Bước 3: script-gen
- Kiểm tra từng locator trên web thật (MCP) trước khi viết.
- Spec **import từ `../fixtures`**. Tên test bắt đầu bằng TC id, tag `@AC-x` (+ `@smoke`, `@BUG-xx`). Một `test()` = một TC.
- `evidence.shot(tên bước, { highlight, note })` ở **mỗi bước quan trọng**: `highlight` = phần tử khoanh đỏ, `note` = người xem phải kiểm tra gì.
- Bug đã biết: theo R20. Biến thể: `expect.soft` trong cùng TC.

**Xong khi:** `npx playwright test --list tests/specs/<feature>.spec.ts` chạy được, số test = số TC `automatable`.

#### Bước 4: executor (chạy + phân loại) → healer nếu cần → HITL #3
```bash
npm run test:run -- <feature>
npx playwright test tests/specs/<feature>.spec.ts --repeat-each=2   # độ ổn định
```
`triage.md`: mỗi test Failed gán **flaky** / **script-issue** / **real-bug**, có bằng chứng (lỗi, trace, ảnh). Báo cáo theo QC: "N Passed + M Failed (bug đã biết)", không ghi "100% pass" (R10). Kiểm tra mỗi `test.fail()` fail **đúng assertion của bug** (R20).
- `script-issue` → **healer** (chỉ sửa code test, tối đa 2 vòng / TC, sau đó `needs-manual-fix`), chạy lại subset: `npm run test:run -- <feature> -g "TC-001|TC-004" --triggered-by healer-round-1`.
- Không còn script-issue → `npm run test:evidence -- <feature>`.
- **Tái hiện độc lập bằng tay** mỗi real-bug (phiên sạch, locator khác code test), lưu ảnh vào `evidence/bugs/<ticket>_BUG-xx/manual/` + README.

**⏸ HITL #3:** người duyệt xác nhận bug thật, chốt Severity.

#### Bước 5: bug report → `defects.md`
- Bảng tổng hợp: `| Bug | Ticket | TC | Tiêu đề | Severity | Priority (đề xuất) | Trạng thái |`.
- Mỗi bug: tiêu đề `[Chức năng] hành vi sai cụ thể`; Severity (QC) và Priority (đề xuất, PO chốt), **mỗi cái có lý do riêng**; môi trường; tần suất **trích được file trong `run-results/`**; điều kiện trước (cách có trình duyệt sạch); các bước đánh số, dữ liệu cụ thể, người mới làm theo được trong 2 phút; mong đợi **trích AC / Q&A**; thực tế; bảng biến thể nếu có (R7); evidence (tự động + `manual/`); test tự động bắt bug.
- Tự làm lại các bước tái hiện **đúng như đã viết** trên trình duyệt sạch trước khi chốt.
- Cuối file: các `BUG-xx` không đưa vào report + lý do; mục "Khi log ticket thật" (thay `[id_bug_n]` ở `bugs.ts`, đổi tên thư mục evidence, sửa link, tìm `[id_bug_` phải ra 0 kết quả).

#### Bước 6: RTM → `npm run rtm -- <feature>`
Tự sinh `rtm.md` (xem trên Git) + `rtm-report.html`. Không làm tay.

#### Bước 7: review cuối (baseline)
`qa-reviewer` soát **toàn bộ** chức năng + khả năng dùng làm mẫu → `reviews/review-final.md` (có dòng `> Tiến độ:` cập nhật sau mỗi phần). Sửa nhóm chặn việc + sai sự thật, còn lại backlog (R16). Chạy lại toàn bộ, RTM, quét bảo mật, commit.

---

### 9. Định nghĩa "xong" cho một chức năng
- [ ] `qa-runs/<feature>/` đủ: requirement, spec-review, viewpoint.csv, q-and-a.md (Open 0), known-issues, improvements, test-cases.csv (approved), test-data, triage, defects, rtm.md + rtm-report.html, evidence/, run-results/, review-test-design / test-impl / script-gen / executor / defects / final.
- [ ] Mọi AC có TC; mọi viewpoint `in` có TC; mọi `BUG-xx` có TC bắt và fail đúng assertion.
- [ ] Toàn bộ test chạy pass (bug đã biết dùng `test.fail()`), chạy lặp không flaky, CI xanh.
- [ ] Mọi TC có evidence (ảnh khoanh đỏ + ghi chú + video); mọi bug có thư mục `bugs/` + `manual/`.
- [ ] RTM tạo từ lần chạy khớp code hiện tại (R9), không có cảnh báo.
- [ ] Số liệu giữa các file khớp nhau; mọi link tương đối mở được; không còn tên cũ sau khi đổi tên.
- [ ] Quét bảo mật sạch (R26, R27). Đã hỏi người trước mọi commit / push.
- [ ] `docs/ai-log.md` ghi các lỗi AI mắc trong lần này + quy tắc mới. **Quy tắc mới thì bổ sung vào mục 3 của file này** để lần sau không lặp lại.

## Nguồn bổ sung

Phần bổ sung từ repo tham khảo và nguồn uy tín khác: xem mục cùng tên sau khi PM và QA duyệt.
