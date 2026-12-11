# Công cụ, cấu trúc và script của topic e2e-api-playwright (tooling-e2e-api-playwright)

Công nghệ, cấu trúc thư mục, lệnh và hợp đồng script mà pipeline Playwright dựa vào; nguyên văn từ đồ án học; code mẫu ở `starter/`.

- **Nguồn**: learn-ai-automation-test `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 4, 6, 7; playwright-ai-qa-portfolio `CLAUDE.md` mục Cấu trúc
- **Code mẫu**: `starter/` (chỉnh theo `starter/README.md`)
- **Hướng dẫn chi tiết**: `guide-automation-e2e-api-playwright.md`, `mcp-e2e-api-playwright.md`

## Nguồn A1: cấu trúc (playwright-ai-qa-portfolio)

Nguyên văn từ `CLAUDE.md`.

### Cấu trúc
- `.claude/agents/`: 6 agent (test-design, test-impl, script-gen, executor, healer, bug-reporter) + `qa-reviewer` (soát sau mỗi bước). `.claude/commands/qa-orchestrator.md`: điều phối.
- `qa-runs/<feature>/`: tài liệu QA từng chức năng (requirement → spec-review → viewpoint → test case → triage → defects → RTM). Mọi file review của qa-reviewer nằm chung trong `qa-runs/<feature>/reviews/`; review cấp repo (README, báo cáo tổng kết, không thuộc feature nào) nằm ở `reviews/` (gốc repo).
- `tests/`: `pages/` (Page Object), `specs/`, `data/`, `fixtures/` (`index.ts` web, `api.ts` API: không mở trình duyệt), `api/` (client Restful Booker: đếm request, che token / mật khẩu, sổ lần chạy, kiểm reset 3 dấu hiệu, dọn dẹp, evidence API, teardown), `seed.spec.ts` (seed cho Playwright MCP + smoke check).
- `docs/learning/NN-*.md`: ghi chú từng bài học. `docs/ai-log.md`: nhật ký dùng AI. `docs/thuat-ngu.md`: thuật ngữ.

## Nguồn B1: công nghệ, script, agent (learn-ai-automation-test)

Nguyên văn từ `MyHanhThem/yeu-cau-build-he-thong-qa.md`.

### 4. Công nghệ và cấu trúc
- **Playwright Test** (bản ổn định mới nhất) + TypeScript, Node LTS. Chỉ cài trình duyệt cần dùng (`npx playwright install chromium`). Cài gì thêm phải hỏi người trước.
- Playwright MCP cho agent cần điều khiển trình duyệt (`.mcp.json`).
- CI: GitHub Actions (hoặc CI của công ty), chạy mọi push, chỉ cài trình duyệt cần dùng, có cache.

```
.claude/agents/        test-design, test-impl, script-gen, executor, healer, qa-reviewer
.claude/commands/      qa-orchestrator.md (điều phối)
qa-runs/<feature>/     tài liệu QA của từng chức năng (mục 5)
tests/
  pages/               1 Page Object / màn hình
  specs/<feature>.spec.ts   tên file = tên thư mục qa-runs/<feature>/
  data/                users.ts, messages.ts (thông báo nguyên văn), bugs.ts (BUG-xx → ticket)
  fixtures/index.ts    test/expect + fixture evidence (tự bật) + fixture điều kiện trước (vd đã đăng nhập)
  utils/evidence.ts    ảnh khoanh đỏ + ghi chú + video
  seed.spec.ts         smoke check (mở web, kiểm tra tiêu đề) + seed cho MCP
scripts/               run-tests.mjs, run-evidence.mjs, build-rtm.mjs
knowledge-base/        quy tắc rút ra từ Q&A, dùng lại cho chức năng sau
docs/ai-log.md         nhật ký: AI sai ở đâu, người kiểm soát thế nào
CLAUDE.md              quy ước (mục 3, 6, 8) để mọi phiên AI sau đọc lại
```

**Đánh số:** `TC-xxx`, `TVP-xxx`, `Qn`, `O-xx`, `IMP-xx` riêng từng feature. `BUG-xx` **chung cả repo** (nối tiếp số lớn nhất trong mọi `known-issues.md`).

---

### 6. Script và lệnh (bắt buộc có, chạy được trên Windows / macOS / Linux)
```bash
npm test                               # toàn bộ test
npm run test:smoke                     # @smoke
npm run test:run -- <feature> [-g "TC-001|TC-004"] [--triggered-by healer-round-1]
npm run test:evidence -- <feature> [-g "..."] [--index-only]
npm run rtm -- <feature>
npm run report
```
Mọi lệnh có `<feature>` truyền **đường dẫn spec + `-g`** cho Playwright (2 bộ lọc áp cùng lúc), nên chỉ đụng tới feature đó.

**`scripts/run-tests.mjs`**: chạy spec của feature với reporter `line,json,html` (JSON thô vào `run-results/raw-*.json`, xóa sau khi tóm tắt), ghi `qa-runs/<feature>/run-results/run-YYYYMMDD-HHMMSS.json`:
```json
{ "run_id": "...", "triggered_by": "orchestrator", "scope": "full | subset:TC-001|TC-004", "browser": "chromium",
  "summary": { "total": 0, "passed": 0, "failed": 0, "flaky": 0, "skipped": 0, "expected_fail": 0 },
  "total_duration_ms": 0,
  "tests": [ { "tc_id": "TC-001", "title": "...", "status": "passed|failed|timedOut|skipped",
               "expected_status": "passed|failed", "outcome": "expected|unexpected|flaky|skipped",
               "duration_ms": 0, "retry_count": 0, "error": "lỗi đầu tiên", "errors": ["mọi lỗi, kể cả expect.soft"] } ] }
```
`summary.passed` theo Playwright (gồm bug đã biết fail đúng dự kiến). Theo test case: Passed = `passed − expected_fail`, Failed = `failed + expected_fail`. In dòng này ra cuối log.

**`scripts/run-evidence.mjs`**: bắt buộc có `<feature>`, đặt `EVIDENCE=1`, chạy spec của feature, rồi tạo `evidence/README.md` (bảng bug theo ticket, gồm dòng "Tái hiện bằng tay"; bảng mọi TC + kết quả). Exit code khác 0 thì in cảnh báo "có test Failed hoặc không có test nào chạy".

**`tests/utils/evidence.ts` + fixture `evidence` (auto)**: chỉ hoạt động khi `EVIDENCE=1`. `shot()` chèn lớp phủ (nhãn `TC-xxx · Bước n: tên`, khung đỏ quanh `highlight`, dòng vàng "🔍 Cần xem: note"), chụp JPEG chất lượng 70, gắn vào report. Video 1280×720 cho mọi test. Lưu `evidence/all-cases/TC-xxx/` (ảnh, `video.webm`, README: kết quả Passed/Failed theo R10, tags, thời điểm, bảng các bước). Test có tag `@BUG-xx` copy thêm vào `evidence/bugs/<ticket>_BUG-xx/TC-xxx/` (ticket lấy từ `tests/data/bugs.ts`, chưa có thì `[id_bug_n]`). Thư mục feature = tên file spec.

**`scripts/build-rtm.mjs`**: đọc `requirement.md` (AC), `viewpoint.csv`, `test-cases.csv`, file `run-results` mới nhất, `defects.md` (tiêu đề + trạng thái bug). Xuất:
- Tóm tắt: % AC có TC, % AC đạt (**mọi** TC liên quan Passed; Skipped / Flaky / Not run / "bug có vẻ đã sửa" → "⚠️ Cần xem lại"), số Passed / Failed / Skipped / Flaky / Not run, số TC cần làm tay, viewpoint trong / ngoài phạm vi (viewpoint `in` chưa có TC → ⛔), bug đang mở (link anchor tới `defects.md`).
- Bảng theo AC, bảng chi tiết (AC, viewpoint, TC + link evidence, kỹ thuật, tự động, kết quả, bug), bảng viewpoint ngoài phạm vi.
- Ghi chú: test `test.fail()` Playwright ghi passed, RTM ghi Failed.
- **Cảnh báo** khi lần chạy không phải full, số TC lệch `summary.total`, TC có trong run mà không có trong CSV, TC chưa có kết quả, bug trong notes chưa có trong `defects.md`.
- Escape `|` trong ô bảng, slug anchor theo quy tắc GitHub (giữ chữ có dấu, `_`, `-`).

---

### 7. Agent và orchestrator
| Agent | Việc | Không được |
|---|---|---|
| `test-design` | Bước 1. Có công cụ trình duyệt | Đoán câu trả lời HITL |
| `test-impl` | Bước 2 | Bỏ viewpoint `in` hay `BUG-xx` không có TC |
| `script-gen` | Bước 3. Có công cụ trình duyệt | Chạy test (việc của executor), import từ `@playwright/test` trong spec |
| `executor` | Bước 4: `test:run`, triage, evidence | Sửa code, viết bug report |
| `healer` | Sửa script-issue, tối đa 2 vòng / TC | Sửa expected, `skip`/`fixme`, "sửa" test bug cho pass |
| `bug-reporter` | Bước 5 (sau HITL #3): tái hiện độc lập từng bug trên trình duyệt sạch, thử biến thể, viết `defects.md` + ảnh `manual/` theo chuẩn ISTQB / ISO/IEC/IEEE 29119-3. Nội dung đầy đủ: [`bug-reporter.md`](bug-reporter.md) | Đổi severity đã duyệt, sửa code test |
| `qa-reviewer` | Soát sau mỗi bước theo checklist ISTQB của bước đó, kiểm chứng phát hiện mới trên web, ghi `reviews/review-<bước>.md` (mục A Phát hiện mới · B Thiếu sót · C Không nhất quán · D Sai kỹ thuật · E Quy trình, mỗi mục là bảng `# · Vấn đề · Bằng chứng · Mức 🔴/🟠/🟡 · Đề xuất`) | Sửa file của bước khác |

Nội dung đầy đủ của `qa-reviewer` (nguyên tắc, kiến thức ISTQB, checklist từng bước): chép từ [`qa-reviewer.md`](qa-reviewer.md).

`/qa-orchestrator <feature>`: gọi agent theo thứ tự mục 5, gọi `qa-reviewer` sau mỗi bước, dừng ở 3 HITL (lưu trạng thái vào `qa-runs/<feature>/.qa-state.json`, không commit), đếm vòng healer, cuối cùng in tóm tắt (số TC, Passed/Failed, số bug, % AC đạt) và đề xuất commit.

---

