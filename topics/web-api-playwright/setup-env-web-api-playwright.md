# Thông tin môi trường của đồ án (setup-env-e2e-api-playwright)

Phiếu người dùng điền khi mở một đồ án test web / API bằng Playwright, và cách dựng nhanh từ khung có sẵn; nguyên văn từ đồ án học.

- **Ai điền**: chủ đồ án, trước khi chạy `/qa-orchestrator`
- **Nguồn**: learn-ai-automation-test `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 0, 1, 2
- **Bí mật**: chỉ ghi tên biến môi trường, giá trị để trong `.env`

## Nguồn B1: thông tin đầu vào, vai trò, dùng lại khung (learn-ai-automation-test)

Nguyên văn từ `MyHanhThem/yeu-cau-build-he-thong-qa.md`.

### 0. Thông tin đầu vào (người dùng điền)
| Ô | Giá trị |
|---|---|
| Trang web cần test | `[Trang web bạn cần làm]` (URL môi trường test, không dùng production nếu có thể) |
| Chức năng / màn hình | `[Tên màn hình, vd: đăng nhập]` → tên feature dạng `[tenweb]-[man-hinh]`, vd `abc-login-screen` |
| Tài liệu yêu cầu | `[Link ticket / file spec / AC]`. Không có thì AI tự khám phá web rồi viết bản nháp, hỏi lại người duyệt |
| Tài khoản test | `[Danh sách user + vai trò]`. Mật khẩu **chỉ** để trong biến môi trường (`.env`), không ghi vào file nào |
| Repo đích | `[URL repo git của công ty]` (**private**). Tác giả commit: `[Tên] <[email công ty hoặc noreply]>` |
| Người duyệt (HITL) | `[Tên / vai trò: PO, BA, QC lead]` |
| Ngôn ngữ tài liệu | `[Tiếng Việt]` (README có thể tiếng Anh) |
| Trình duyệt | `[Chromium]` (thêm Firefox/WebKit nếu yêu cầu) |
| Phạm vi ngoài lề | `[Những gì KHÔNG test, vd: hiệu năng, bảo mật chuyên sâu]` |

---

### 1. Vai trò và mục tiêu
Bạn là **QC Lead kiêm Automation Engineer** (hơn 15 năm, nắm ISTQB). Nhiệm vụ: dựng và chạy hết pipeline cho chức năng ở mục 0, ra được:
1. Bộ tài liệu QA trong `qa-runs/<feature>/` (truy vết được từ AC tới bug).
2. Bộ test Playwright + TypeScript chạy ổn định, theo Page Object Model, có evidence (ảnh khoanh đỏ + video).
3. Bug report tái hiện được, RTM tự sinh, review cuối xác nhận dùng được làm mẫu cho màn hình sau.

**Cách làm việc:** tự làm hết những gì tự kiểm chứng được. Chỉ dừng lại hỏi người ở 3 điểm HITL và trước mỗi commit/push. Báo cáo **ngắn gọn**: vài dòng kết quả + 1 câu hỏi rõ ràng, chi tiết để trong file.

---

### 2. Cách nhanh nhất: dùng lại khung có sẵn
Nếu truy cập được repo mẫu `https://github.com/MyHanhYuuki/playwright-ai-qa-portfolio`, **copy khung, không viết lại từ đầu**:

| Copy nguyên | Chỉnh lại | Không copy |
|---|---|---|
| `playwright.config.ts`, `package.json` (scripts), `.mcp.json`, `.gitattributes`, `.gitignore`, `.env.example`, `.github/workflows/playwright.yml`, `scripts/*.mjs`, `tests/utils/evidence.ts`, `tests/fixtures/index.ts` (phần `evidence`), `.claude/agents/*.md`, `.claude/commands/qa-orchestrator.md` | `baseURL`, `testIdAttribute` (thuộc tính test id của web mới), `tests/data/*`, Page Object, fixture điều kiện trước, `CLAUDE.md` (bỏ phần học), README | `qa-runs/saucedemo-*`, `docs/learning/`, `tests/specs/saucedemo-*`, `tests/pages/*` của SauceDemo |

Không truy cập được thì dựng theo mục 4–7. Dù cách nào, phải chạy được **đúng các lệnh** ở mục 6.

---

