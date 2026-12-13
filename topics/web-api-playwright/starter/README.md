# Code mẫu của topic web-api-playwright

Script, cấu hình và tiện ích đã chạy thật ở đồ án đầu tiên của topic; copy vào gốc repo đồ án mới rồi chỉnh theo `tooling-web-api-playwright.md` mục 6.

- **Nguồn**: đồ án mẫu Playwright + TypeScript, 5 feature web và API
- **Đích khi copy**: gốc repo đồ án; README này thành `docs/qa-kit/readme-starter-web-api-playwright.md`
- **Cần chỉnh**: `package.json`, hai file cấu hình Playwright, `tests/fixtures/index.ts`, nhóm tag trong `scripts/run-*.mjs`
- **Phải tự tạo**: Page Object, spec, `tests/data/` (cả `bugs.ts`), seed, `.gitignore`, `.mcp.json`, workflow CI

## Mục tiêu

- Dùng lại phần đã chạy thật: lần chạy chính thức có cờ `--official`, evidence, chạy lặp, RTM, máy kiểm tài liệu, cổng cho test bug đã biết.
- Không chứa dữ liệu test, Page Object, spec của hệ thống cũ (riêng từng hệ thống).
- Quy ước link: README này được copy sang `docs/qa-kit/`, còn code mẫu vào gốc repo, nên mọi tên file ghi trong dấu `…`, không làm link.

## File

| File | Là gì | Dùng khi nào | Ai đọc, ai ghi | Chỉnh cho hệ thống mới |
|---|---|---|---|---|
| `package.json` | Lệnh npm và gói dùng khi phát triển | Bước 0; mọi lệnh `npm run …` | Người dựng dự án ghi; mọi agent chạy lệnh | `name`; tag nhóm tốn request trong `test:api` |
| `playwright.config.ts` | 3 project (`chromium`, `api`, `api-teardown`), retries, reporter, video khi `EVIDENCE` | Mọi lần chạy test | Người dựng dự án ghi; script-gen-playwright, healer-playwright đọc | `baseURL`, `testIdAttribute`, base URL và tên biến của project `api`, biến mã lần chạy |
| `playwright.repro.config.ts` | Cấu hình riêng cho `npm run repro` | Tái hiện độc lập ở bước 6 | bug-reporter đọc | `baseURL` (đang là `<BASE_URL>`) |
| `tsconfig.json` | Kiểm kiểu TypeScript | `npm run typecheck` sau mỗi lần sửa code test (PW-04) | script-gen-playwright, healer-playwright | Không |
| `eslint.config.mjs` | Lint (bắt thiếu `await`, import sai) | `npm run lint` sau mỗi lần sửa code test (PW-04) | script-gen-playwright, healer-playwright | Không |
| `scripts/run-tests.mjs` | Lần chạy chính thức (`--official`), ghi `run-results/run-*.json`, cảnh báo test bug đã biết lỗi như script | Bước 4, chạy lại sau healer, test lại | executor-playwright chạy | Tên nhóm tag và thông báo nhắc đồ án mẫu |
| `scripts/run-evidence.mjs` | Chụp evidence (ảnh khoanh đỏ + video) một lần cho cả feature, dựng mục lục | Sau lần chạy chính thức (PW-22) | executor-playwright chạy | Tên nhóm tag |
| `scripts/run-stability.mjs` | Chạy lặp để chốt flaky | Trước điều kiện xong của feature (PW-21) | executor-playwright chạy | Tên nhóm tag |
| `scripts/build-rtm.mjs` | Sinh `rtm.md` + `rtm-report.html` từ CSV, lần chạy mới nhất, `defects.md` | Bước 7 | orchestrator chạy | Không; khuôn CSV ở `tooling-web-api-playwright.md` mục 5 |
| `scripts/check-docs.mjs` | Máy kiểm tài liệu của feature (11 kiểm tra) | Trước khi nộp mỗi bước và trước mỗi lượt soát | Mọi agent viết tài liệu, qa-reviewer | Không |
| `scripts/lib/csv.mjs` | Đọc CSV dùng chung cho RTM và máy kiểm | Gọi từ hai script trên | Script | Không |
| `tests/fixtures/index.ts` | `test` / `expect` + fixture evidence, làm chậm CPU, điều kiện trước | Mọi spec import từ đây | script-gen-playwright, healer-playwright | Thay import Page Object, tài khoản và fixture đăng nhập của hệ thống cũ |
| `tests/utils/evidence.ts` | Ảnh khoanh đỏ, ghi chú trung tính, video | Spec gọi ở bước quan trọng (PW-11) | script-gen-playwright | Không; cần `tests/data/bugs.ts` |
| `tests/utils/known-bug.ts` | `CORRECT` + `gateThenFail()` cho test bug đã biết có phần đang đúng | Test bug đã biết (PW-17, PW-18) | script-gen-playwright, qa-reviewer | Không; cần `tests/data/bugs.ts` |
| `tests/repro/repro-kit.ts` | Khung tái hiện độc lập | Bước 6 | bug-reporter | Không; cần `tests/data/bugs.ts` |

## Liên hệ với thư mục khác

- `tooling-web-api-playwright.md`: lệnh (mục 3), hợp đồng script (mục 4), khuôn CSV (mục 5), việc cần chỉnh (mục 6); `guide-automation-web-api-playwright.md`: cách các lớp gọi nhau và luồng chạy.
- `rules-web-api-playwright.md`: quy tắc mà script thực thi (PW-17 → PW-22). Sau khi copy, các file trên nằm ở `docs/qa-kit/` của đồ án.
- Agent dùng script: executor-playwright (chạy chính thức, evidence, chạy lặp), bug-reporter (tái hiện), orchestrator (RTM), mọi agent viết tài liệu (máy kiểm).

## Ghi chú

- Chú thích trong script còn tên agent cũ ở vài chỗ trích review (`review-executor`, `review-script-gen`): đó là tên file review của bước, không phải tên agent.
- Chú thích và giá trị mặc định còn chi tiết của đồ án mẫu (SauceDemo, Restful Booker, biến `RB_*`, nhóm tag `@bad-login` / `@full`); gỡ thành tùy chọn cấu hình là việc để sau (`BACKLOG.md` của repo kit).
