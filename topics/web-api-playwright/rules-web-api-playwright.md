# Quy tắc riêng web E2E và API bằng Playwright (rules-e2e-api-playwright)

Quy tắc chỉ đúng với Playwright, web và API, gom nguyên văn từ các đồ án đã làm; đọc cùng `rules-core.md`.

- **Nguồn**: playwright-ai-qa-portfolio (`CLAUDE.md`) → learn-ai-automation-test (`yeu-cau-build-he-thong-qa.md`)
- **Quy tắc chung**: `rules-core.md`
- **Hướng dẫn chi tiết**: `guide-automation-e2e-api-playwright.md`

## Nguồn A1: lệnh, bắt đầu chức năng mới, quy ước viết test (playwright-ai-qa-portfolio)

Nguyên văn từ `CLAUDE.md`.

### Lệnh
```bash
npm test               # chạy toàn bộ test WEB (project chromium; không chạy API)
npm run test:smoke     # chỉ test @smoke của web
npm run test:api       # chạy test API (project api, máy chủ công khai: chỉ chạy khi cần, kèm nhóm @bad-login, BỎ nhóm @full)
npm run test:api:smoke # chỉ test @smoke của API
npm run test:ui        # UI mode, chỉ project chromium (web). Lệnh trần `npx playwright test` chạy CẢ 2 project (chromium + api), tức gửi cả nhóm @bad-login lên máy chủ công khai: luôn thêm `--project=`
npm run test:run -- <feature> --official  # lần chạy CHÍNH THỨC 1 feature (thiếu --official thì script từ chối; chạy thử: npx playwright test <spec> -g …), lưu kết quả vào qa-runs/<feature>/run-results/ (tên file theo giờ UTC, cùng đồng hồ với tên lần chạy QA-RBxxx-… trong dữ liệu).
                                    # Feature -api: tự ghi luôn evidence API (EVIDENCE=1) và dựng lại mục lục evidence
npm run test:evidence -- <feature> --official  # chạy kèm evidence: ảnh khoanh đỏ + ghi chú + video → qa-runs/<feature>/evidence/
                                    # EVIDENCE_KEEP_VIDEOS=1: chỉ làm mới ảnh + README, giữ video cũ (tránh thêm video trùng vào git).
                                    # CHỈ dùng khi code của test không đổi; test đã sửa thì quay lại video của test đó
npm run test:stability -- <feature> --official [N] [--cpu 4]  # chạy lặp N lần; --cpu 4: giả lập máy chậm 4 lần để tìm lỗi chờ thiếu
npm run rtm -- <feature>            # tạo RTM (rtm.md + rtm-report.html) của feature
npm run report         # mở báo cáo HTML
npm run typecheck      # kiểm tra kiểu TypeScript (Playwright không tự kiểm)
npm run lint           # ESLint (eslint.config.mjs): thiếu await, chờ cứng, force, networkidle, test bị skip / only
npm run repro          # tái hiện độc lập các bug (tests/repro/*.repro.ts) → evidence/bugs/*/manual/
```
Thêm `-g "TC-001|TC-004"` để chạy một nhóm test. Mọi lệnh có `<feature>` chỉ đụng tới feature đó.

**Web và API tách theo tên file**:
- `*-api.spec.ts` chạy ở project `api` (không mở trình duyệt, `retries: 0`, 1 worker, sau đó project `api-teardown` quét sổ lần chạy), mọi spec khác ở project `chromium`.
- Các lệnh `<feature>` tự chọn project theo tên feature.
- Feature API: `test:evidence` / `test:stability` mặc định **bỏ** nhóm `@bad-login` (TD-27, chỉ chạy 1 lần mỗi buổi bằng `test:run`: lần đó cũng làm mới evidence BUG-37 → BUG-40); thêm `--include-bad-login` nếu thật sự cần.
- **Mọi lệnh mặc định cũng bỏ nhóm `@full`** (TC tốn nhiều request, vd RB-102 TC-013 và TC-067, HITL #2 mục 11): `test:evidence` / `test:stability` gộp thành **một** `--grep-invert "@bad-login|@full"` (Playwright chỉ nhận một biểu thức), `test:run` giữ `@bad-login` (đó là lần chạy của nhóm này) nhưng bỏ `@full`; thêm `--include-full` để chạy cả `@full`.
- Khi chỉ định TC bằng `-g` thì không tự bỏ `@full`.
- `test:api` bỏ `@full`; job CI `api-full` vẫn chạy đủ (`npx playwright test --project=api`).
- Ngân sách 30 lần đăng nhập sai được đếm theo **ngày UTC** trong file tạm của hệ điều hành (`rb-bad-login-<yyyymmdd>.json`, ngoài `test-results/`): quá 30 thì test từ chối gửi; chỉ khi người dùng đồng ý mở lại thì đặt `RB_BAD_LOGIN_RESET=1`.
- Biến môi trường API: `RB_BASE_URL`, `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` (để trống = giá trị công khai của tài liệu).
- CI: job web chỉ chạy `chromium` (PR: lint + `@smoke`; push vào `main` / chạy tay: toàn bộ)
- Job `api-full` chạy tay (chọn `rb_target` public / local) + hằng tuần (public)
- PR chạy API `@smoke` trên Restful Booker **cục bộ** (Docker trong runner, ảnh ghim theo digest), là **check bắt buộc**: `main` bật branch protection (2026-11-30, áp cả admin), `test` + `api-smoke` phải xanh mới gộp được
- Không push thẳng lên `main`, gộp bằng `gh pr merge <số> --merge --author-email 87911349+MyHanhYuuki@users.noreply.github.com` (merge commit, giữ lịch sử nhánh, giữ email noreply cho commit gộp) sau khi người dùng gõ "ok gộp".

### Bắt đầu chức năng mới (màn hình mới)
Làm mẫu theo `qa-runs/saucedemo-login-screen/` (đã qua review cuối: `reviews/review-final.md`).
1. Đặt tên `<feature>` theo màn hình, **kết thúc bằng `-screen`**, vd `saucedemo-login-screen`, `saucedemo-products-cart-screen`, `saucedemo-checkout-screen` (Bài 9).
   - Feature **API** (không có màn hình) kết thúc bằng **`-api`**, mỗi nhóm endpoint một feature, vd `restful-booker-auth-api` (RB-101), `restful-booker-booking-api` (RB-102) (Bài 10, người dùng chốt 2026-11-26).
   - **Tên này dùng chung** cho thư mục `qa-runs/<feature>/` và file `tests/specs/<feature>.spec.ts` (evidence lấy thư mục theo tên spec).
2. Tạo `qa-runs/<feature>/requirement/requirement.md` theo mẫu SD-101. AC **phải** viết dạng `- **AC-n**: …` (RTM đọc theo dạng này).
3. Chạy `/qa-orchestrator <feature>`, đi qua từng bước và 3 điểm HITL.
4. Đánh số:
   - `TC-xxx`, `TVP-xxx`, `Qn`, `O-xx`, `IMP-xx`: **riêng từng feature**, bắt đầu từ 001 / 1.
   - `BUG-xx`: **chung cả repo**, nối tiếp số lớn nhất đã có trong mọi `known-issues.md` (Login đã dùng BUG-01 → BUG-04, sản phẩm + giỏ BUG-05 → BUG-21, thanh toán BUG-22 → BUG-36, Restful Booker auth BUG-37 → BUG-40, booking BUG-41 → BUG-60, feature sau bắt đầu từ **BUG-61**).
   - Bug mới hay **biến thể** của bug cũ: cùng thành phần / cùng chỗ sửa → ghi là biến thể của bug cũ (giữ số cũ); khác form / khác điểm kiểm → cấp số mới. Ghi rõ lý do trong `known-issues.md`.
5. Bug đã biết:
   - Ghi `BUG-xx` vào **câu đầu** cột `notes` của TC, vd `Bug đã biết BUG-08 (O-18): dự kiến FAIL. …` (RTM chỉ đọc câu đầu; nhắc BUG id ở câu sau chỉ là tham khảo), thêm vào `tests/data/bugs.ts`, test dùng `test.fail()` + tag `@BUG-xx`.
   - Test có phần đang đúng (web): tên assertion phần đúng chứa `CORRECT` = "(dự kiến đúng)", gọi `gateThenFail(lý do)` ở **cuối** test thay cho `test.fail()` ở đầu (`tests/utils/known-bug.ts`, bài học L18)
   - API dùng mẫu 5 bước có `GATE`.
6. Dữ liệu dùng chung: thêm vào `tests/data/users.ts`, `messages.ts` (nhóm mới cho feature), không tạo file trùng.
7. Feature gồm **nhiều màn hình**:
   - Mọi tài liệu phải **ghi rõ màn hình** để không nhầm.
   - `q-and-a.md`, `known-issues.md` chia mục theo màn hình (mục "Chung" cho thứ ảnh hưởng nhiều màn hình)
   - Bảng quan sát, `improvements.md` có cột "Màn hình"
   - `viewpoint.csv`, `test-cases.csv` có cột `screen` (nhiều màn hình ghi `A + B`, `A → B` hoặc `Cả n`; RTM tự tách để đếm theo màn hình).
   - Code: `test.describe('Màn hình n: …')` cho từng màn hình và `test.describe('Chung: …')` cho test đi qua nhiều màn hình (mục lục evidence nhóm theo tên describe), tag màn hình kiểu `@list` / `@detail` / `@cart`.
   - Xếp describe theo cột `screen`: một màn hình hoặc `A → B` vào **màn hình A** (nơi có thao tác); `A + B`, `Cả n` vào "Chung" (từ SD-103; SD-102 đã xếp `A → B` theo màn hình đích, giữ nguyên).

### Quy ước viết test
- Locator: `getByRole` → `getByLabel`/`getByPlaceholder` → `getByTestId` (thuộc tính `data-test`) → CSS. Không dùng XPath, không dùng `.nth()` cố định.
- Web-first assertion (`await expect(locator).toBeVisible()`). **Không** dùng `waitForTimeout`, `networkidle`.
- Sau mỗi lần đổi trang: chờ phần tử **chỉ trang đích mới có**, không chỉ chờ URL (Page Object tự chờ: `openCart`, `backToProducts`, `continueShopping`, `logout`).
- Chạy `npm run typecheck` và `npm run lint` sau khi sửa code test. Tắt một luật lint chỉ bằng `// eslint-disable-next-line <luật> -- <lý do>` (có lý do).
- Tên test bắt đầu bằng TC id (`TC-001 ...`), gắn tag `@AC-x`. Mỗi test độc lập.
- Không hardcode mật khẩu. Dùng `tests/data/`, đọc `process.env` (xem `.env.example`).
- **Không bao giờ sửa expected hay dùng `test.skip`/`fixme` để che bug.**

## Nguồn B1: code test và tối ưu thời gian (learn-ai-automation-test)

Nguyên văn từ `MyHanhThem/yeu-cau-build-he-thong-qa.md`.

#### 3.3 Code test
| # | Quy tắc |
|---|---|
| R18 | Locator: `getByRole` → `getByLabel`/`getByPlaceholder` → `getByTestId` → CSS. Không XPath, không `.nth()` cố định. Phần tử có hiệu ứng (menu trượt) thì chờ đúng trạng thái hoặc dùng test id |
| R19 | Web-first assertion. Không `waitForTimeout`, không `networkidle`, không tăng `retries` để che flaky |
| R20 | Assertion theo **expected trong test case**, không theo hành vi hiện tại. Bug đã biết: `test.fail(true, 'BUG-xx: …')` + tag `@BUG-xx`, kiểm tra test fail **đúng assertion của bug** (đọc lỗi, không tin chữ "passed") |
| R21 | Không bao giờ sửa expected, `test.skip`, `test.fixme` để che bug. Healer chỉ sửa script-issue |
| R22 | Ghi chú trên ảnh evidence phải trung tính hoặc chụp **sau** assertion, để khi bug được sửa ảnh không nói sai |
| R23 | `devices[...]` ghi đè `viewport` đặt ở cấp trên: đặt trong project hoặc trong option video. `testIdAttribute` đặt trong `use` của config, truyền vào `browser.newContext()` không có tác dụng |

### 8. Tối ưu thời gian (làm đủ, test kỹ, nhanh hơn)
1. **Dùng lại khung** (mục 2) thay vì viết lại. Phần dựng dự án chỉ còn chỉnh `baseURL`, test id, data.
2. **Khám phá một lần, rộng**: một script khám phá chạy mọi tình huống (mỗi tình huống một context sạch) và ghi hết quan sát `O-xx`, quan sát **mọi phần tử** bị ảnh hưởng, thử biến thể ngay (R7). Tránh phải quay lại khám phá.
3. **Gom câu hỏi** vào một phiếu, có đề xuất sẵn, để người duyệt trả lời một lần (HITL #1).
4. **Reviewer dùng checklist ở mục 5** ngay từ đầu, không đợi review mới bổ sung luồng bảo mật / chuyển trạng thái.
5. **Chạy theo lô**: `test:run` toàn feature một lần + `--repeat-each=2` một lần; evidence chụp **một lần cho cả feature** sau khi hết script-issue. Chỉ chụp lại TC nào thay đổi (`-g`).
6. **Chỉ dùng script** cho file kết quả, mục lục evidence, RTM. Không viết tay, không phải soát số liệu bằng mắt.
7. **Song song**: trong lúc chờ người duyệt HITL, chuẩn bị Page Object / dữ liệu không phụ thuộc câu trả lời; reviewer chạy nền, ghi tiến độ vào file.
8. **Sửa một lượt** sau review: chặn việc + sai sự thật; backlog phần còn lại (R16).
9. **Commit theo nhóm việc** (mỗi bước pipeline 1–2 commit), hỏi một lần cho cả nhóm.

---

## Nguồn bổ sung

Phần bổ sung từ repo tham khảo và nguồn uy tín khác: xem mục cùng tên sau khi PM và QA duyệt.
