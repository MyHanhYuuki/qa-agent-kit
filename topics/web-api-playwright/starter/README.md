# Code mẫu của topic web-api-playwright

Script, cấu hình và tiện ích đã chạy thật ở đồ án đầu tiên của topic; copy vào gốc repo đồ án mới rồi chỉnh theo bảng ở `tooling-web-api-playwright.md` mục 6.

- **Nguồn**: đồ án mẫu Playwright + TypeScript, 5 feature web và API
- **Cần chỉnh**: `package.json`, `playwright.config.ts`, `playwright.repro.config.ts`, `tests/fixtures/index.ts`, nhóm tag `@bad-login` / `@full` trong `scripts/run-*.mjs`
- **Phải tự tạo**: Page Object, spec, `tests/data/` (cả `bugs.ts`), seed, `.gitignore`, `.mcp.json`, workflow CI
- **Không có ở đây**: dữ liệu test, Page Object, spec của hệ thống cũ (riêng từng hệ thống)

## Nội dung

| File | Vai trò | Chỉnh khi dùng cho hệ thống mới |
|---|---|---|
| `package.json` | lệnh npm và gói dùng khi phát triển | `name`; tag nhóm tốn request trong `test:api` |
| `playwright.config.ts` | 3 project (`chromium`, `api`, `api-teardown`), retries, reporter, video khi `EVIDENCE` | `baseURL`, `testIdAttribute`, base URL và tên biến của project `api`, biến mã lần chạy |
| `playwright.repro.config.ts` | cấu hình riêng cho `npm run repro` | `baseURL` (đang là `<BASE_URL>`) |
| `tsconfig.json`, `eslint.config.mjs` | kiểm kiểu, lint | không chỉnh |
| `scripts/run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs` | lần chạy chính thức (`--official`), evidence, chạy lặp | tên nhóm tag và thông báo nhắc đồ án mẫu |
| `scripts/build-rtm.mjs`, `scripts/check-docs.mjs`, `scripts/lib/csv.mjs` | RTM, máy kiểm tài liệu (11 kiểm tra), đọc CSV | không chỉnh; đọc khuôn CSV ở `tooling-web-api-playwright.md` mục 5 |
| `tests/utils/evidence.ts`, `tests/utils/known-bug.ts` | ảnh khoanh đỏ + video, `CORRECT` + `gateThenFail()` | không chỉnh; cần `tests/data/bugs.ts` |
| `tests/fixtures/index.ts` | fixture evidence, làm chậm CPU, điều kiện trước | thay import Page Object, tài khoản và fixture đăng nhập của hệ thống cũ |
| `tests/repro/repro-kit.ts` | khung tái hiện độc lập | không chỉnh; cần `tests/data/bugs.ts` |

## Ghi chú

- Lệnh, khuôn file và quy tắc liên quan: `tooling-web-api-playwright.md` (mục 3–6), `rules-web-api-playwright.md`; sau khi copy, hai file này nằm ở `docs/qa-kit/` của đồ án.
- Tên agent trong chú thích của script (script-gen, executor, healer) là tên ở đồ án mẫu; kho agent của kit dùng script-gen-playwright, executor-playwright, healer-playwright.
- Gỡ hẳn chi tiết của đồ án mẫu khỏi chú thích script là việc để sau (`BACKLOG.md` của repo kit).
