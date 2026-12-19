# Phiếu môi trường của đồ án web và API bằng Playwright (setup-env-web-api-playwright)

Phiếu người dùng điền trước khi mở một đồ án test web / API bằng Playwright, và việc AI làm sau khi phiếu đã điền.

- **Ai điền**: AI điền trước từ `intake.md`, chủ đồ án xác nhận trước bước 0
- **Ô bắt buộc**: cột "Bắt buộc" ghi Có; ô trống thì AI hỏi, gom một lần (C-19)
- **Bí mật**: chỉ ghi tên biến, giá trị ở `.env` (C-39), không bắt buộc
- **Danh sách kiểm**: CK-KICKOFF-01 → 06 ([kickoff-checklist-core.md](kickoff-checklist-core.md) mục 1)

## Cách điền

- Giá trị đọc được từ tài liệu đã có ở mục "Nháp setup-env" của `qa-runs/<feature>/intake.md` (khung: [template-intake-core.md](template-intake-core.md)); chỉ hỏi ô còn `Thiếu`.
- Điền cột **Giá trị** ngay trong file này (đã copy vào `docs/qa-kit/` của đồ án), hoặc trả lời AI trong chat để AI ghi vào.
- Cột **Ví dụ (đồ án mẫu)** là giá trị của đồ án đầu tiên của topic (SauceDemo, Restful Booker); không chép sang đồ án mới nếu hệ thống khác.
- Cột **Dùng ở đâu** cho biết ô ảnh hưởng tới file hay quy tắc nào; ô "dùng chung hay riêng" quyết định có áp mục 6 của [rules-web-api-playwright.md](rules-web-api-playwright.md) hay không.

## 1. Hệ thống test

| Ô | Giá trị | Bắt buộc | Ví dụ (đồ án mẫu) | Dùng ở đâu |
|---|---|---|---|---|
| Trang web cần test (URL môi trường test, không dùng production nếu có thể) | | Có (khi test web) | `https://www.saucedemo.com` | `BASE_URL`, `playwright.config.ts` |
| Danh sách đích được phép: mỗi đích `scheme://host:cổng`, kèm vai trò; production, bên thứ ba ghi "không" | | Có | `https://www.saucedemo.com`, `https://restful-booker.herokuapp.com` (đích test); bên thứ ba: không | chép từ mục "Đích được phép" của `intake.md` sau HITL #0; khám phá và chạy chỉ tới đích này (C-47, CK-KICKOFF-20); ghi vào `qa-targets.json` (có commit), biến `QA_ALLOWED_TARGETS` chỉ ghi đè ở CI; code mẫu chặn đích khác ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6) |
| Bí danh loopback: `localhost`, `127.0.0.1`, `::1` cùng cổng là một đích (khi đích chạy cục bộ) | | Có (khi đích cục bộ) | Không áp dụng (đích công khai) | `loopbackAliases` của `qa-targets.json` |
| Ngân sách request của khám phá (bước 1), mọi hệ thống kể cả hệ thống riêng; chỉ cho khám phá, không áp cho lần chạy chính thức | | Có | Chưa có luật này ở đồ án mẫu; đề xuất 300 cho một màn hình (SPA: khoảng 65 request mỗi phiên trình duyệt mới, LPW-17) | `explorationBudget` của `qa-targets.json`; [pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2 |
| Giới hạn request của lần chạy chính thức: hệ thống dùng chung theo mục 4; hệ thống riêng trên đích loopback ghi số, hoặc "không giới hạn" khi người duyệt HITL #0 chốt như vậy | | Có | Dùng chung: khoảng 1000 cho lần chạy thỉnh thoảng (mục 4) | `test-data.md` (ước lượng PW-24); phiếu HITL #0 (Khuyến nghị; W bài học 8) |
| Base URL của API | | Có (khi test API) | `https://restful-booker.herokuapp.com` | biến base URL của project `api` |
| Hệ thống **dùng chung** (nhiều người cùng ghi dữ liệu) hay **riêng** (chỉ đồ án dùng) | | Có | Dùng chung, công khai | PW-23 → PW-26; ngân sách ở mục 4 |
| Có bản chạy cục bộ (Docker, môi trường riêng) không | | Không | API có ảnh Docker; dùng cho smoke trên CI | CI (PW-27); thử đồng thời (PW-38) |
| Lịch đặt lại dữ liệu đã biết | | Không | API đặt lại khoảng 10 phút một lần | dấu hiệu đặt lại (PW-25) |
| Endpoint sức khỏe / trang seed | | Có | `GET /ping`; trang đăng nhập | điều kiện vào của bước 4; `tests/seed.spec.ts` |
| Hệ thống của công ty hay hệ thống demo công khai | | Có | Demo công khai | repo private (C-41), CK-KICKOFF-04 |

## 2. Phạm vi

| Ô | Giá trị | Bắt buộc | Ví dụ (đồ án mẫu) | Dùng ở đâu |
|---|---|---|---|---|
| Chức năng / màn hình đầu tiên → tên feature dạng `[tenweb]-[man-hinh]-screen` hoặc `[ten-api]-[nhom-endpoint]-api` | | Có | `saucedemo-login-screen`; `restful-booker-auth-api` | thư mục `qa-runs/<feature>/`, tên spec ([pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 7) |
| Tài liệu yêu cầu (link ticket / file spec / AC); không có thì AI tự khám phá web rồi viết bản nháp, hỏi lại người duyệt | | Có | Ticket mô phỏng SD-101 | `requirement/requirement.md` ([template-requirement-web-api-playwright.md](template-requirement-web-api-playwright.md)) |
| Phạm vi ngoài lề (những gì KHÔNG test, vd hiệu năng, bảo mật chuyên sâu) | | Có | Hiệu năng, bảo mật chuyên sâu | kế hoạch test mục 4; `viewpoint.csv` dòng `scope=out` |
| Trình duyệt (thêm Firefox / WebKit nếu yêu cầu) | | Có | Chromium | project của `playwright.config.ts`; CI |
| Ngôn ngữ, múi giờ của trình duyệt (`locale`, `timezoneId`) | | Không | Mặc định; test giờ chạy thêm múi giờ khác UTC | PW-29 |
| Có AC về tiếp cận (accessibility) không | | Không | Không | PW-32 |

## 3. Tài khoản và bí mật

| Ô | Giá trị | Bắt buộc | Ví dụ (đồ án mẫu) | Dùng ở đâu |
|---|---|---|---|---|
| Danh sách tài khoản test + vai trò (chỉ tên, không mật khẩu) | | Có | 6 tài khoản demo (`standard_user`, `locked_out_user`…), 1 tài khoản quản trị API | `tests/data/users.ts` |
| Tên biến môi trường chứa mật khẩu / token | | Có | `SAUCE_PASSWORD`, `RB_ADMIN_USERNAME`, `RB_ADMIN_PASSWORD` | `.env.example`, `.env` (không commit), secret của CI |
| Email của tài khoản demo công khai, dữ liệu test được phép ghi trong tài liệu (ngoài domain dành riêng `example.*`, `.test`, `.invalid` và domain của đích, máy kiểm đã cho qua) | | Không | Không có (tài khoản không dùng email) | `allowedEmails` của `qa-targets.json` (kiểm 8 của `check:docs`) |
| Thuộc tính test id của web (`data-testid`, `data-test`…; "không có" khi hệ thống không dùng); điền trước khám phá của bước 1: lấy từ tài liệu, mã nguồn hay câu trả lời của người duyệt; chưa ai biết thì đọc từ một lần tải trang chủ ở smoke của bước 0, không đoán | | Có (khi test web) | `data-test` | `testIdAttribute`; smoke thuộc tính test id của `tests/seed.spec.ts` (PW-01, PW-12, LPW-16) |
| Cách đăng nhập nhanh cho test (qua giao diện / qua API / `storageState`) | | Không | Qua giao diện, ở fixture | PW-28 |

## 4. Ngân sách trên hệ thống dùng chung

Bỏ qua mục này khi mục 1 ghi hệ thống **riêng**.

| Ô | Giá trị | Bắt buộc | Ví dụ (đồ án mẫu) | Dùng ở đâu |
|---|---|---|---|---|
| Số request chấp nhận được cho một lần chạy chính thức | | Có | Khoảng 1000, cho lần chạy thỉnh thoảng, không chạy theo mỗi commit | ước lượng ở `test-data.md` (PW-24) |
| Thao tác nhạy cảm có ngân sách riêng, số lần mỗi ngày UTC, tên biến mở lại | | Có | Đăng nhập sai: 30 lần / ngày UTC; `RB_BAD_LOGIN_RESET` | bộ đếm ngân sách (PW-24) |
| Tag của nhóm TC tốn request, mặc định bỏ | | Có | `@full`; nhóm đăng nhập sai `@bad-login` | `scripts/run-*.mjs`, `test:api` |
| Mã lần chạy gắn vào dữ liệu test tạo ra | | Có | `QA-RB10x-<thời gian>` | sổ lần chạy, teardown (PW-23) |

## 5. Người và quyết định

| Ô | Giá trị | Bắt buộc | Ví dụ (đồ án mẫu) | Dùng ở đâu |
|---|---|---|---|---|
| Chủ đồ án (người quyết cao nhất ở các cổng; người duy nhất ủy quyền cổng cho agent và xác nhận lại; định nghĩa: `glossary-core.md`) | | Có | Người dùng mở đồ án | dòng **Người duyệt** của `CLAUDE.md`; bảng "Cổng ủy quyền" của `q-and-a.md` ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3) |
| Người duyệt HITL #0 (phạm vi, đích được phép, quyền test) | | Có | Chủ đồ án | [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 5.1 |
| Người duyệt HITL #1 (trả lời câu hỏi requirement: PO, BA) | | Có | Chủ đồ án đóng vai QA lead và PO giả định | [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 5.1 |
| Người duyệt HITL #2, #3 (QA lead) | | Có | Chủ đồ án | như trên |
| Người quyết priority (PO thật hay giả định) | | Có | Giả định: priority ghi "đề xuất, PO chốt" | C-16, CK-KICKOFF-05 |
| Người duyệt commit / push | | Có | Chủ đồ án | C-35 |

## 6. Repo, git và tài liệu

| Ô | Giá trị | Bắt buộc | Ví dụ (đồ án mẫu) | Dùng ở đâu |
|---|---|---|---|---|
| Repo đích (URL repo git; hệ thống công ty thì **private**) | | Có | Repo GitHub công khai | C-41 |
| Tác giả commit: `[Tên] <[email công ty hoặc noreply]>`; chưa có thì không commit, nhắc lại ở mỗi phiếu HITL tới khi có, ghi ở `docs/ai-log.md` | | Có | Một tác giả cố định, email noreply của GitHub | `CLAUDE.md` của đồ án (C-37) |
| Nhánh chính và cách gộp PR | | Có | `main` có branch protection; gộp kiểu merge commit sau khi người dùng xác nhận | C-38 |
| CI (GitHub Actions hay CI của công ty) | | Có | GitHub Actions, 3 job | PW-27, PW-36 |
| Ngôn ngữ tài liệu (README có thể tiếng Anh) | | Có | Tiếng Việt; README và báo cáo tổng kết tiếng Anh | C-30 |
| Số `BUG-xx` bắt đầu | | Có | `BUG-01` cho đồ án mới | `CLAUDE.md` của đồ án |
| Hệ điều hành chạy AI agent (Windows / macOS / Linux) | | Có | Windows | `.mcp.json` ([mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 5) |

## 7. Sau khi phiếu điền xong

AI làm theo thứ tự, báo tiến độ sau mỗi mốc (C-27). Trước mục này: tiếp nhận `[0a]` và HITL #0 đã chốt (CK-KICKOFF-18 → 20; thẻ "Bước 0a" của [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md)).

1. Kiểm phiếu: mọi ô Bắt buộc có giá trị, phiếu không chứa mật khẩu hay token (CK-KICKOFF-02, 03). Ô còn trống thì gom thành một lần hỏi, mỗi câu có đề xuất.
2. Xác nhận loại repo và người duyệt (CK-KICKOFF-04, 05); hệ thống dùng chung thì nhắc lại ngân sách ở mục 4 cho người duyệt chốt (CK-KICKOFF-06).
3. Copy kit vào đồ án và kiểm bản copy ([kickoff-checklist-core.md](kickoff-checklist-core.md) mục 2, CK-KICKOFF-07 → 10).
4. Bước 0 (CK-KICKOFF-11):
   - ghi `qa-targets.json` từ ô danh sách đích, bí danh loopback, ngân sách khám phá, email được phép;
   - dựng dự án từ code mẫu (`npm ci`; tên gói đã đặt lúc copy bằng `kickoff-copy.mjs --name`), chỉnh theo [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6 bằng giá trị của phiếu (`testIdAttribute`, kiểm riêng của seed, tên biến, tag ngân sách); tạo `.env.example` chỉ có tên biến;
   - chạy `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:smoke` (gồm smoke thuộc tính test id, trước mọi khám phá); đổi `BASE_URL` sai thì seed phải fail (lệnh ở thẻ bước 0 của pipeline); CI xanh.
5. Viết `CLAUDE.md` của đồ án theo khung ở [kickoff-checklist-core.md](kickoff-checklist-core.md) mục 4: lệnh của mục 3 tooling, tên feature, số `BUG-xx` bắt đầu, tác giả commit, người duyệt (CK-KICKOFF-12).
6. Tạo `docs/ai-log.md` với mục đầu tiên: phiên bản kit, topic, ngày (CK-KICKOFF-13).
7. Viết kế hoạch test từ [template-test-plan-core.md](template-test-plan-core.md), lấy phạm vi, ngân sách, người duyệt từ phiếu; ví dụ đã điền ở [example-test-plan-web-api-playwright.md](example-test-plan-web-api-playwright.md) (CK-KICKOFF-14, 15).
8. Viết requirement của feature đầu tiên từ [template-requirement-web-api-playwright.md](template-requirement-web-api-playwright.md); `npm run check:docs -- <feature>` đọc được mọi AC (CK-KICKOFF-16).
9. qa-reviewer soát kế hoạch, rồi chạy `/qa-orchestrator <feature>`; người duyệt duyệt kế hoạch ở phiếu HITL #1 của feature đầu (CK-KICKOFF-17).

## Nguồn

- Mục 1–6:
  - ô của L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 0 (commit `bfdb6e8`): trang web, chức năng, tài liệu yêu cầu, tài khoản test, repo đích, người duyệt, ngôn ngữ tài liệu, trình duyệt, phạm vi ngoài lề (câu giữ nguyên văn trong cột Ô);
  - thêm biến môi trường và ngân sách request của P `CLAUDE.md` mục "Lệnh" (commit `867d71c`); ô "dùng chung hay riêng" theo hướng dẫn hợp nhất PM mục 3.11;
  - ô múi giờ, tiếp cận, đăng nhập nhanh theo PW-28, PW-29, PW-32.
- Sửa ở v0.2 (cụm 8-0): ô danh sách đích được phép, người duyệt HITL #0, phiếu điền trước từ `intake.md` (quyết định chủ kit 30; C-47).
- Sửa sau chạy thử cụm 8-0: đích `scheme://host:cổng` trong `qa-targets.json`, bí danh loopback, ngân sách khám phá, email demo được phép, thiếu tác giả commit, `.env` không bắt buộc, duyệt kế hoạch ở HITL #1 (soát cụm 8-0 R8-01, R8-06, R8-07, R8-09, R8-10, R8-19).
- Sửa theo bài học của đồ án đầu tiên dựng từ kit (nguồn W, [sources-core.md](sources-core.md) mục 2.8): ô thuộc tính test id điền trước khám phá (bài học 4); ngân sách khám phá tách khỏi giới hạn của lần chạy chính thức (bài học 6, 8); tên gói (bài học 3).
- Mục 7: bước mở đồ án của [kickoff-checklist-core.md](kickoff-checklist-core.md); L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 2 (dùng lại khung có sẵn) và mục 5 "Bước 0".
- Chuyển đi so với bản gom: "Vai trò và mục tiêu" (L mục 1) sang [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 1; "Dùng lại khung có sẵn" (L mục 2) sang [kickoff-checklist-core.md](kickoff-checklist-core.md) mục 3 và [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6.
