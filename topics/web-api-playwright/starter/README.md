# Code mẫu của topic e2e-api-playwright

Script và tiện ích đã chạy thật ở đồ án đầu tiên của topic, copy vào đồ án mới rồi chỉnh theo bảng ở `tooling-e2e-api-playwright.md` mục 4.

- **Nguồn**: đồ án Playwright + TypeScript, 5 feature web và API
- **Cần chỉnh**: `playwright.config.ts`, `playwright.repro.config.ts`, `tests/fixtures/index.ts`, nhóm tag `@bad-login` / `@full` trong `scripts/run-*.mjs`
- **Không có ở đây**: Page Object, spec, dữ liệu test (riêng từng hệ thống)

## Nội dung

| File | Vai trò |
|---|---|
| `package.json` | lệnh npm và gói dùng khi phát triển |
| `playwright.config.ts`, `playwright.repro.config.ts`, `tsconfig.json`, `eslint.config.mjs` | cấu hình |
| `scripts/run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs` | lần chạy chính thức, evidence, chạy lặp |
| `scripts/build-rtm.mjs`, `scripts/check-docs.mjs`, `scripts/lib/csv.mjs` | RTM, kiểm tài liệu, đọc CSV |
| `tests/utils/evidence.ts`, `tests/utils/known-bug.ts` | ảnh khoanh đỏ + video, `gateThenFail()` |
| `tests/fixtures/index.ts` | fixture evidence và điều kiện trước |
| `tests/repro/repro-kit.ts` | khung tái hiện độc lập |
