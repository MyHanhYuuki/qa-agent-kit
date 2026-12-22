# Code mẫu của topic web-api-playwright

Script, cấu hình và tiện ích đã chạy thật ở đồ án đầu tiên của topic; copy vào gốc repo đồ án mới rồi chỉnh theo `tooling-web-api-playwright.md` mục 6.

- **Nguồn**: đồ án mẫu Playwright + TypeScript, 5 feature web và API
- **Đích khi copy**: gốc repo đồ án; README này thành `docs/qa-kit/readme-starter-web-api-playwright.md`
- **Cần chỉnh**: `qa-targets.json`, hai file cấu hình Playwright, `tests/fixtures/index.ts`, seed, nhóm tag trong `scripts/run-*.mjs`
- **Phải tự tạo**: Page Object, spec, `tests/data/users.ts`, `messages.ts`, `.env.example`, `.mcp.json`, workflow CI

## Mục tiêu

- Dùng lại phần đã chạy thật: lần chạy chính thức có cờ `--official`, evidence, chạy lặp, RTM, máy kiểm tài liệu, cổng cho test bug đã biết.
- Không chứa dữ liệu test, Page Object, spec của hệ thống cũ (riêng từng hệ thống).
- Quy ước link: README này được copy sang `docs/qa-kit/`, còn code mẫu vào gốc repo, nên mọi tên file ghi trong dấu `…`, không làm link.

## File

| File | Là gì | Dùng khi nào | Ai đọc, ai ghi | Chỉnh cho hệ thống mới |
|---|---|---|---|---|
| `.gitattributes` | Lưu văn bản LF ở mọi máy (`* text=auto eol=lf`), ảnh và video nhị phân | Copy cùng code mẫu (file ẩn), trước commit đầu | Người dựng dự án | Không chỉnh |
| `.gitignore` | Không commit gói, `.env` (trừ `.env.example`), kết quả chạy thô, file trạng thái `.qa-state.json` | Copy cùng code mẫu (file ẩn), trước commit đầu | Người dựng dự án | Thêm dòng cho thư mục riêng của đồ án |
| `.github/workflows/checks.yml` | CI chỉ chạy kiểm tra không cần hệ thống được test: `typecheck`, `lint`, `test:unit`, `check:docs`, `rtm` dựng lại phải khớp bản đã commit; quyền chỉ đọc, action ghim SHA; bảng tóm tắt lấy từ kết quả từng bước | Mỗi push lên `main`, mỗi pull request | Người dựng dự án | Nhánh chính khác `main`; cập nhật SHA của action khi nâng phiên bản |
| `package.json` | Lệnh npm và gói dùng khi phát triển | Bước 0; mọi lệnh `npm run …` | Người dựng dự án ghi; mọi agent chạy lệnh | `name` do `kickoff-copy.mjs --name` đặt lúc copy; tag nhóm tốn request trong `test:api` |
| `package-lock.json` | Phiên bản gói đã kiểm, cho `npm ci` | Bước 0, CI | npm | `name` đặt cùng `package.json` lúc copy; đổi gói theo C-43 |
| `qa-targets.json` | Danh sách đích được phép `scheme://host:cổng`, bí danh loopback, ngân sách khám phá, email demo được phép (có commit); khoá `_example_targets` là mẫu dạng phần tử | Sau HITL #0; mọi lần khám phá, chạy | Người dựng dự án ghi từ phiếu setup-env; chặn đích, `check-docs.mjs` đọc | Điền `targets` từ phiếu setup-env, xoá `_example_targets` |
| `playwright.config.ts` | 4 project (`chromium`, `api`, `api-teardown`, `unit`), retries, reporter, video khi `EVIDENCE`; dừng khi base URL ngoài danh sách đích | Mọi lần chạy test | Người dựng dự án ghi; script-gen-playwright, healer-playwright đọc | `testIdAttribute`; base URL lấy từ biến môi trường hay `qa-targets.json` |
| `playwright.repro.config.ts` | Cấu hình riêng cho `npm run repro` | Tái hiện độc lập ở bước 6 | bug-reporter đọc | `baseURL` (đang là `<BASE_URL>`) |
| `tsconfig.json` | Kiểm kiểu TypeScript | `npm run typecheck` sau mỗi lần sửa code test (PW-04) | script-gen-playwright, healer-playwright | Không |
| `eslint.config.mjs` | Lint (bắt thiếu `await`, import sai) | `npm run lint` sau mỗi lần sửa code test (PW-04) | script-gen-playwright, healer-playwright | Không |
| `scripts/run-tests.mjs` | Lần chạy chính thức (`--official`; `--serial=<tag>` cho nhóm cần một worker), ghi `run-results/run-*.json` (có `code_hash`, `spec_hashes`, trace của test fail), cảnh báo test bug đã biết lỗi như script, lỗi môi trường | Bước 4, chạy lại sau healer, test lại, bước 6 | executor-playwright chạy | Tên nhóm tag và thông báo nhắc đồ án mẫu |
| `scripts/run-evidence.mjs` | Chụp evidence (ảnh khoanh đỏ + video) một lần cho cả feature, ghi `run-results/evidence-*.json`, dựng mục lục | Sau lần chạy chính thức (PW-22) | executor-playwright chạy | Tên nhóm tag |
| `scripts/run-stability.mjs` | Chạy lặp để chốt flaky | Trước điều kiện xong của feature (PW-21) | executor-playwright chạy | Tên nhóm tag |
| `scripts/build-rtm.mjs` | Sinh `rtm.md` + `rtm-report.html` từ CSV, lần chạy full mới nhất gộp tập con mới hơn theo từng TC, nhãn `labels.json`, `defects.md`; exit 1 khi kết quả hết hiệu lực vì code test đổi (dùng chung: chạy full; spec: chạy lại TC của spec đó) | Bước 7 | orchestrator chạy | Không; khuôn CSV ở `tooling-web-api-playwright.md` mục 5 |
| `scripts/check-docs.mjs` | Máy kiểm tài liệu của feature (12 kiểm tra, kể cả dòng tiêu đề CSV, `q-and-a.md` trùng khuôn và `intake.md` của bước `[0a]`); suy bước từ file đang có, file của bước sau chưa bắt buộc; đồ án chưa có `qa-runs/` thì chỉ kiểm tài liệu cấp repo | Trước khi nộp mỗi bước và trước mỗi lượt soát | Mọi agent viết tài liệu, qa-reviewer | Không |
| `scripts/lib/csv.mjs` | Đọc CSV dùng chung cho RTM và mục lục evidence | Gọi từ `build-rtm.mjs`, `run-evidence.mjs` | Script | Không |
| `scripts/lib/run-summary.mjs` | Chạy Playwright không qua shell, theo một hay hai nhóm (`runPlaywright`); tóm tắt lần chạy, `code_hash` của code dùng chung và `spec_hashes` của từng spec, mã lần chạy theo giờ UTC, nhận lỗi môi trường, danh sách trạng thái bug | Gọi từ `run-tests.mjs`, `run-evidence.mjs`, `run-stability.mjs`, `build-rtm.mjs`, `check-docs.mjs` | Script | Danh sách `TEST_CODE` khi thư mục test khác `tests/` |
| `tests/fixtures/index.ts` | `test` / `expect` + fixture chặn đích (`context`, `request`, `newContext`), evidence, làm chậm CPU | Mọi spec import từ đây | script-gen-playwright, healer-playwright | Thêm Page Object, tài khoản, fixture đăng nhập của hệ thống mới |
| `tests/seed.spec.ts` | Smoke `@smoke`: trang chủ trả mã 2xx, trang chủ có phần tử mang thuộc tính test id đã cấu hình; seed cho MCP | Bước 0 (trước khám phá), CI, khám phá | Người dựng dự án | Thêm kiểm một phần tử riêng của trang chủ (C-02); hệ thống không có test id thì xoá smoke thứ hai |
| `tests/data/bugs.ts` | `BUG-xx` → mã ticket (bản rỗng) | Sau HITL #3 | bug-reporter, script-gen-playwright | Thêm dòng khi có bug đã duyệt |
| `tests/utils/target-guard.ts` | Chặn đích ngoài danh sách được phép (C-47): đơn vị `scheme://host:cổng`, bí danh loopback, chặn mọi phương thức và WebSocket, bộ đếm request | Mọi lần chạy test, script khám phá, client API | Script; người dựng dự án điền `qa-targets.json` | Không |
| `tests/unit/target-guard.unit.ts` | Test đơn vị của chặn đích (cổng khác, bí danh loopback, bên thứ ba, WebSocket, fixture `request`) | `npm run test:unit`, không cần trình duyệt | Máy | Không |
| `tests/unit/run-summary.unit.ts` | Test đơn vị của `scopeOf` (tag dài hơn, tag trong chú thích, `-g`, `--grep-invert`, lần chạy bằng chứng bỏ `@bad-login`) | `npm run test:unit` | Máy | Không |
| `tests/unit/evidence.unit.ts` | Test đơn vị của `maskSecrets` (JWT, khoá JSON, nháy thoát, form và query, header cookie) | `npm run test:unit` | Máy | Không |
| `tests/utils/evidence.ts` | Ảnh khoanh đỏ, ghi chú trung tính, video | Spec gọi ở bước quan trọng (PW-11) | script-gen-playwright | Không |
| `tests/utils/known-bug.ts` | `CORRECT` + `gateThenFail()` cho test bug đã biết có phần đang đúng | Test bug đã biết (PW-17, PW-18) | script-gen-playwright, qa-reviewer | Không |
| `tests/repro/repro-kit.ts` | Khung tái hiện độc lập, context có chặn đích | Bước 6 | bug-reporter | Không |

## Liên hệ với thư mục khác

- Sau khi copy: các file trong bảng trên nằm ở gốc repo đồ án (`package.json`, `scripts/`, `tests/`), README này là `docs/qa-kit/readme-starter-web-api-playwright.md`; tài liệu nhắc dưới đây nằm ở `docs/qa-kit/`.
- `tooling-web-api-playwright.md`: lệnh (mục 3), hợp đồng script (mục 4), khuôn CSV (mục 5), việc cần chỉnh (mục 6); `guide-automation-web-api-playwright.md`: cách các lớp gọi nhau và luồng chạy.
- `rules-web-api-playwright.md`: quy tắc mà script thực thi (PW-17 → PW-22). Sau khi copy, các file trên nằm ở `docs/qa-kit/` của đồ án.
- Agent dùng script: executor-playwright (chạy chính thức, evidence, chạy lặp), bug-reporter (tái hiện), orchestrator (RTM), mọi agent viết tài liệu (máy kiểm).

## Ghi chú

- Lúc copy giữ nguyên các file; chỉnh theo cột "Chỉnh cho hệ thống mới" ở bước 0 (CK-KICKOFF-11), khi đã biết hệ thống test thật.
- Tên và giá trị mặc định của hệ thống cũ (SauceDemo, Restful Booker, biến `RB_*`, mã ticket) đã gỡ khỏi code ở v0.2 (cụm 8-0); còn lại nhóm tag `@bad-login` / `@full` của script chạy, gỡ thành tùy chọn cấu hình là việc để sau (BL-16 trong BACKLOG của kit, chỉ ở kit). Mã review cũ trong chú thích đã gỡ ở v0.1.0.
