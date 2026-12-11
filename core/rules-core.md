# Quy tắc chung (rules-core)

Quy tắc đúng với mọi kiểu test, gom nguyên văn từ các đồ án đã làm; mỗi phần ghi rõ nguồn.

- **Áp dụng cho**: orchestrator, mọi agent, người làm cùng
- **Nguồn theo thứ tự ưu tiên**: playwright-ai-qa-portfolio → learn-ai-automation-test → nguồn bổ sung
- **Quy tắc riêng của topic**: `rules-<topic>.md`
- **Khi trái nhau**: nguồn ưu tiên cao hơn thắng; quy tắc topic thắng quy tắc chung, ghi rõ lý do

## Nguồn A1: 12 lời dặn (playwright-ai-qa-portfolio)

Nguyên văn từ `docs/learning/00-loi-dan-truoc-khi-bat-dau.md`.

### 12 lời dặn

#### Về tư duy test
**1. Automation không thay thế manual. Nó tự động hóa những gì manual đã hiểu.**
Không viết nổi test case manual rõ ràng thì đừng vội viết code. Code chỉ chạy nhanh hơn chứ không nghĩ giỏi hơn.

**2. Không phải cái gì cũng nên tự động hóa.**
Nên tự động hóa khi: chạy lặp lại nhiều lần (smoke, regression), chức năng đã ổn định, kết quả kiểm tra được bằng máy.
Nên để manual khi: UI còn thay đổi liên tục, chỉ test một lần, cần cảm nhận của người (UX, giao diện đẹp hay xấu).
> Quy tắc ngón tay cái: một test sẽ chạy **≥ 3 lần** và chức năng **đã ổn định** thì mới đáng tự động hóa.

**3. Hỏi sớm thì rẻ, phát hiện muộn thì đắt.**
Một câu hỏi ở giai đoạn đọc requirement tốn 5 phút. Cùng lỗi đó lọt lên production có thể tốn vài ngày cùng uy tín của cả team. Thấy mơ hồ thì **hỏi, đừng đoán**.

**4. Test pass không có nghĩa là không có bug.**
Test thiếu assertion, hoặc assertion sai, thì vẫn xanh. Với mỗi test hãy tự hỏi: **"Test này sẽ fail khi nào?"**
> Mẹo: cố tình sửa sai expected một chút rồi chạy. Test **không fail** tức là test vô dụng.

#### Về viết test automation
**5. Test chập chờn (flaky) là kẻ thù số 1.**
Một test lúc xanh lúc đỏ làm team mất niềm tin vào **cả bộ test**. Đến lúc test đỏ thật cũng chẳng ai tin nữa.
- Không dùng chờ cứng (`waitForTimeout(3000)`). Hãy chờ theo điều kiện (`expect(...).toBeVisible()`).
- Gặp flaky thì tìm nguyên nhân gốc. Đừng tăng `retries` để che đi.

**6. Locator ổn định là nền móng.**
Ưu tiên: `getByRole` → `getByLabel` → `getByTestId` → CSS. Không dùng XPath dài hay class CSS kiểu `.btn-primary-23`.
> Ngoài thực tế: chủ động nhờ dev thêm `data-testid` vào phần tử khó tìm. Đó là kỹ năng giao tiếp chứ không phải làm phiền.

**7. Mỗi test phải độc lập.**
Test B không được dựa vào việc test A đã chạy trước. Mỗi test tự chuẩn bị dữ liệu và tự dọn sau khi chạy. Có như vậy test mới chạy song song và chạy riêng lẻ được.

**8. Code test cũng là code. Phải gọn và dễ bảo trì.**
UI đổi một chỗ thì chỉ sửa **một chỗ** (Page Object). Tên test đọc lên phải hiểu ngay là test gì. Test hôm nay viết, sáu tháng sau người khác (hoặc chính mình) phải sửa được.

#### Về bug và giao tiếp
**9. Bug report tốt là bug report mà dev tái hiện được trong 2 phút.**
Cần có: các bước tái hiện, **Expected** (trích từ AC), **Actual**, bằng chứng (ảnh chụp, trace), môi trường, mức độ nghiêm trọng.
Viết về **hành vi**, không viết về **người**: "Nút Login không phản hồi khi..." chứ không phải "Dev làm lỗi...".

**10. Severity khác Priority.**
- **Severity (mức nghiêm trọng)**: lỗi ảnh hưởng hệ thống nặng tới đâu. Do QC đánh giá.
- **Priority (độ ưu tiên)**: cần sửa gấp tới đâu. Thường do PO/PM quyết định.
> Ví dụ: logo công ty sai chính tả trên trang chủ. Severity thấp nhưng Priority cao.

#### Về làm việc với AI
**11. Coi AI như một junior làm rất nhanh nhưng hay tự tin sai.**
- AI viết test case, code, bug report rất nhanh. **Người chịu trách nhiệm vẫn là mình.**
- Luôn review: test có đúng AC không, có thiếu trường hợp biên không, assertion có thật sự kiểm tra gì không.
- Không hiểu đoạn nào AI viết thì **hỏi cho tới khi hiểu**. Đoạn mình không giải thích được là đoạn mình không sở hữu.

**12. Ghi chép và commit nhỏ.**
Mỗi commit làm một việc, message rõ ràng. Người xem repo sẽ đọc lịch sử git để hiểu cách mình làm việc.
Khi trình bày dự án, kể theo **STAR** (Situation, Task, Action, Result) và **có số liệu**.
> Ví dụ: "CI chạy 11 phút (S/T). Mình phân tích thời gian từng bước, chỉ cài Chromium và thêm cache (A). Còn 36 giây, nhanh hơn 18 lần (R)."

## Nguồn A2: xử lý review, báo tiến độ, tài liệu, git (playwright-ai-qa-portfolio)

Nguyên văn từ `CLAUDE.md`.

### Xử lý phát hiện của qa-reviewer
- Sửa theo review rồi ghi bảng "Xử lý sau review" cuối file review. Chỉ ghi ✅ khi mọi chỗ liên quan đã sửa.
- **Không tái hiện được / không làm được một phát hiện: không tự đóng.**
  - Quay lại trao đổi với qa-reviewer, hai bên chốt giải pháp (ghi mục `## Trao đổi <mã>` trong file review), rồi báo người dùng 3 ý:
    - (1) không tái hiện được ở điểm nào, khác reviewer ở đâu
    - (2) sau trao đổi chốt thế nào, sẽ làm gì
    - (3) phương án tối ưu đề xuất để người dùng quyết.
  - Chi tiết: `.claude/commands/qa-orchestrator.md`, `.claude/agents/qa-reviewer.md` mục 6b.

### Báo cáo tiến độ cho người dùng
Chủ động báo, không đợi hỏi: sau mỗi mốc (agent xong, review xong, trước HITL, sau commit / push) và khi người dùng hỏi "tiến độ". Ngắn gọn, đủ 4 phần:
- ✅ **Đã xong**: kèm kết quả kiểm chứng (số test, lần chạy, file). Chưa kiểm chứng thì không ghi "xong".
- 🔄 **Đang làm**: agent nào, đang chờ gì.
- ⏭ **Sắp làm**: các bước tiếp theo, theo thứ tự.
- ⚠️ **Cần người dùng quyết** (nếu có): kèm phương án đề xuất.

Phần nào không có nội dung thì bỏ hẳn, không ghi "không có" (giữ câu trả lời ngắn).

Được hỏi % hay thời gian thì ước lượng và nói rõ là ước lượng (người dùng chốt 2026-11-26).

### Quy ước tài liệu
- Tài liệu tiếng Việt. README và `docs/test-summary-report.md` tiếng Anh.
- Mở đầu mọi file Markdown theo [`docs/chuan-mo-dau-tai-lieu.md`](docs/chuan-mo-dau-tai-lieu.md): sau `# Tiêu đề` là 1 câu mô tả + 3–6 dòng `- **Nhãn**: giá trị` (≤ ~80 từ), không `>`, không emoji; chi tiết đặt ở mục `##` riêng. Không viết câu về đối tượng đọc ("cho ai xem").
- Thân bài theo [mục 7](docs/chuan-mo-dau-tai-lieu.md#7-trình-bày-thân-bài) của chuẩn đó (`npm run check:docs` có 11 kiểm tra; kiểm tra số 11 cảnh báo khi sai trình bày):
  - Mỗi ý một dòng (≤ ~300 ký tự). Từ 3 ý cùng loại thì dùng danh sách: `1.` cho bước, `-` cho ý ngang hàng; không viết `1. … · 2. …` hay `Bước 3: … Bước 4: …` liền một dòng.
  - Các khối `**Nhãn**:` cách nhau 1 dòng trống; ý con lùi lề; tô đậm chỉ số liệu / kết luận chính.
- Đổi `.claude/commands/qa-orchestrator.md` hoặc `.claude/agents/*.md` thì cập nhật `docs/ai-agent-workflow.md` + `.html` **trong cùng commit** (md là nguồn chuẩn).
- Mỗi bài học trong `docs/learning/` theo khung: 🎯 Tại sao học · 🏭 Ngoài thực tế · 👨‍🏫 Làm mẫu → giải thích → tự làm · ⚠️ Lỗi hay gặp · ✅ Checklist · ❓ Câu hỏi liên quan. Thêm link vào README.
- Tiêu đề phần hỏi đáp dùng "Câu hỏi liên quan".
- Xong một bài hoặc chức năng: cập nhật mục 7 (tiến độ) và mục 12 (số liệu) trong `docs/tong-quan-du-an.md`, thêm mục mới vào `docs/ai-log.md` nếu AI có sai sót hoặc có quyết định quan trọng.

### Git
- **Luôn hỏi người dùng xác nhận trước mỗi lần `git commit` và `git push`.** Trình bày danh sách file, commit message, có push hay không, rồi chờ đồng ý.
- Commit nhỏ, mỗi commit một việc, theo [Conventional Commits](https://www.conventionalcommits.org).
- **Commit message: loại (tiếng Anh) + mô tả tiếng Việt dễ hiểu**, kèm phần thân giải thích *trước/sau* hoặc *vì sao*:
  ```
  <loại>(<phạm vi>): <làm gì, viết tiếng Việt, ngắn gọn>

  - Vì sao / trước thế nào
  - Thay đổi gì / sau thế nào
  ```
  Loại: `feat` (tính năng mới) · `fix` (sửa lỗi) · `test` (thêm hoặc sửa test) · `docs` (tài liệu) · `ci` (cấu hình chạy tự động) · `chore` (việc lặt vặt: cấu hình, công cụ) · `refactor` (sắp xếp lại code, không đổi hành vi).
  Phạm vi (tùy chọn): chức năng bị ảnh hưởng, vd `test(login)`.
- Tác giả commit: `MyHanhYuuki <87911349+MyHanhYuuki@users.noreply.github.com>` (đã cấu hình trong repo). **Không** thêm dòng `Co-Authored-By`.
- Không commit thông tin cá nhân (email thật, đường dẫn máy, token). Quét trước khi commit.

## Nguồn B1: quy tắc kiểm chứng, giao tiếp, git và bảo mật (learn-ai-automation-test)

Nguyên văn từ `MyHanhThem/yeu-cau-build-he-thong-qa.md`.

#### 3.1 Kiểm chứng
| # | Quy tắc | Lỗi đã gặp |
|---|---|---|
| R1 | Chạy thử mọi lệnh, mọi hướng dẫn mình viết ra trước khi dùng. Không giả định công cụ có sẵn | Gọi `npx tsc` khi chưa cài TypeScript, npx tải nhầm package lạ. Dùng `npx playwright test --list` để kiểm tra biên dịch |
| R2 | Khám phá web: **mỗi tình huống một phiên trình duyệt sạch** (context mới), chờ theo điều kiện, không chờ cứng | Dùng chung phiên + chờ 300 ms → báo nhầm 3 bug |
| R3 | Mỗi test phải **fail được**: cố tình làm sai (đổi URL, đổi expected, bỏ `test.fail()`) và thấy test fail đúng chỗ | Test seed rỗng vẫn pass, CI xanh giả |
| R4 | Số liệu hiệu năng / thời gian: đo **≥3 lần**, đo **đúng bước** mà ngưỡng áp vào, không lấy thời gian cả test | Kết luận "nhanh 18 lần" từ 1 lần đo; kết luận "sát ngưỡng 10 giây" khi bước thật chỉ mất 5 giây |
| R5 | Sau mỗi lần chạy: **đối chiếu số test đã chạy với số dự kiến** (chọn 2 TC phải thấy "2 passed") | Lệnh lọc `-g "A\|B"` bị shell Windows cắt ở dấu `\|`, 0 test chạy mà không ai để ý |
| R6 | Gọi Playwright từ script Node bằng `process.execPath` + `@playwright/test/cli`, **không qua shell** | Như R5 |
| R7 | Thấy bug: **thử biến thể** trước khi viết (chiều ngược lại, dữ liệu khác, trang khác, quan sát mọi ô chứ không chỉ ô đang thao tác). TC bắt bug phải phủ mọi biến thể (`expect.soft`) | BUG-01 chỉ ghi một chiều; chiều ngược lại do reviewer phát hiện |
| R8 | Báo cáo tổng hợp (RTM, mục lục) cũng phải "fail được": thử làm sai đầu vào (skip 1 TC, xóa 1 TC) xem có cảnh báo không | RTM từng tính TC bị skip là AC "Đạt" |
| R9 | Kết quả trong báo cáo phải lấy từ **lần chạy khớp phiên bản code hiện tại**. Sửa test xong thì chạy lại rồi mới tạo RTM | RTM lấy kết quả của phiên bản TC-028 cũ |
| R10 | Kết quả ghi theo QC: **Passed / Failed so với expected của test case**. Test bug đã biết (`test.fail()`) là **Failed**, không phải "đúng như mong đợi" | Ghi "đúng như mong đợi" cho test có bug |
| R11 | Fix theo review xong: chỉ đánh ✅ cho việc đã làm **hết**. Làm một phần thì ghi "một phần" + lý do | Đánh ✅ cho mục mới làm một phần |
| R12 | Đọc **toàn bộ** file review, tự kiểm chứng từng điểm (reviewer cũng có thể sai), không chỉ đọc tóm tắt | Một ý của reviewer về bộ lọc Playwright là sai |

#### 3.2 Giao tiếp với người
| # | Quy tắc | Lỗi đã gặp |
|---|---|---|
| R13 | Câu trả lời ngắn ("ok", "theo đề xuất") phải **xác nhận nó trả lời cho câu nào** trước khi đánh dấu HITL xong. Không bao giờ tự điền câu trả lời HITL thay người | Hiểu "theo đề xuất" là trả lời HITL #1, thực ra là duyệt sửa tài liệu |
| R14 | Câu hỏi cho người: một phiếu duy nhất, **gom hết một lần**, mỗi câu có context, đề xuất, ảnh hưởng. Trả lời dạng `### Qn.` + `**Trả lời:**`, không nhét câu trả lời dài vào ô bảng | 2 file câu hỏi trùng nhau; câu trả lời trong ô bảng khó đọc |
| R15 | Mã và tên phải **đọc là hiểu**: `BUG-01` chứ không `KI-01`; thư mục theo màn hình | `KI-xx` (Known Issue) người đọc không hiểu |
| R16 | Vấn đề phụ không chặn việc (CI chậm, giao diện đẹp hơn): ghi backlog, đi tiếp. Review nhiều điểm: sửa cái **chặn việc** và **sai sự thật**, còn lại backlog | Kẹt lâu ở tối ưu CI |
| R17 | Trả lời ngắn, ít chia mục. Chi tiết để trong file | Trả lời dài, nhiều mục, khó đọc |
| R29 | Không tái hiện được / không làm được một phát hiện của qa-reviewer: **không tự đóng**. Quay lại trao đổi với reviewer (gửi đúng cách đã thử), hai bên chốt (đúng / đúng một phần / sai, có bằng chứng), ghi mục "Trao đổi" trong file review, rồi báo người dùng 3 ý: không tái hiện được ở điểm nào; sau trao đổi chốt gì, sẽ làm gì; phương án tối ưu đề xuất | AI kết luận "không tái hiện được" lỗi console của `error_user` vì chỉ nghe sự kiện `console`; reviewer kiểm lại: lỗi có thật, là `pageerror` |
| R30 | **Chủ động báo tiến độ rõ ràng**, không đợi người hỏi: sau mỗi mốc (agent xong, review xong, trước HITL, sau commit / push) và khi người hỏi "tiến độ". Mỗi lần báo đủ 4 phần, ngắn gọn (R17): ✅ **đã xong** (kèm kết quả kiểm chứng: số test, lần chạy, file); 🔄 **đang làm** (agent nào, đang chờ gì); ⏭ **sắp làm** (các bước tiếp theo, theo thứ tự); ⚠️ **cần người quyết** (nếu có, kèm phương án đề xuất). Được hỏi % hay thời gian thì ước lượng và nói rõ là ước lượng. Không báo "xong" khi chưa kiểm chứng. Phần nào không có nội dung thì **bỏ hẳn**, không ghi "không có" (giữ ngắn theo R17) | Người dùng phải hỏi lại nhiều lần "tiến độ", "review tới đâu rồi", "xong chưa" khi AI chỉ báo lúc xong hẳn; khi AI báo đủ 4 phần, người dùng chốt (2026-11-26) là cách làm nên giữ |
| R31 | **Trình bày tài liệu chuẩn, đọc vào hiểu ngay.** (a) **Mở đầu file**: ngay sau `# Tiêu đề` là 1 câu "file này là gì" + 3–6 dòng `- **Nhãn**: giá trị` (≤ ~80 từ), không khối trích dẫn `>`, không emoji; lịch sử, quyết định, phương pháp chuyển xuống mục `## Quy ước` / `## Phương pháp` / `## Ghi chú` / `## Lịch sử thay đổi`, không xóa. (b) **Thân bài**: một ý một dòng (≤ ~300 ký tự); từ 3 ý cùng loại trở lên dùng danh sách (bước tuần tự `1.`, ý ngang hàng `-`), không viết `1. … · 2. …` liền một dòng; khối `**Nhãn**:` cách nhau 1 dòng trống (dính nhau Markdown gộp thành một đoạn); ý con lùi lề tối đa 2 cấp; chỉ tô đậm số liệu / kết luận chính; ô bảng ≤ ~300 ký tự. (c) **Không câu về đối tượng đọc** ("cho nhà tuyển dụng / người ngoài / đọc 60 giây"). (d) Máy kiểm: script tự kiểm tài liệu (vd `check:docs`) cảnh báo dòng dài, danh sách viết liền, nhãn dính; sửa trình bày thì kiểm "không đổi chữ" và sinh lại RTM phải ra số cũ | Dự án mẫu: đầu file là khối trích dẫn 100–1500 từ trộn đủ thứ, bug report một nhãn một dòng dài 1700 ký tự đọc "một lèo"; người dùng (2026-12-01) đánh giá thiếu chuyên nghiệp. Chuẩn chi tiết: `docs/chuan-mo-dau-tai-lieu.md` của playwright-ai-qa-portfolio |

#### 3.4 Git và bảo mật
| # | Quy tắc |
|---|---|
| R24 | **Hỏi người trước mỗi `git commit` và `git push`**: liệt kê file, commit message, chờ đồng ý. Commit nhỏ, mỗi commit một việc. Message: loại tiếng Anh (Conventional Commits) + mô tả `[Ngôn ngữ tài liệu]` + thân "trước / sau / vì sao" |
| R25 | Không đổi cấu hình git toàn máy. Tác giả commit đúng như mục 0, không thêm dòng `Co-Authored-By` nếu người dùng không muốn |
| R26 | Không commit: mật khẩu, token, `.env`, cấu hình cá nhân (`.claude/settings.local.json`, `CLAUDE.local.md`), đường dẫn máy, tên người dùng máy, email thật. **Quét trước mỗi commit**, kể cả file do agent khác sinh ra |
| R27 | Khi nhờ agent khác quét rò rỉ: **không đưa nguyên văn** chuỗi nhạy cảm vào lời dặn, vì agent có thể chép lại vào báo cáo. Quét lại file báo cáo trước khi commit |
| R28 | Web của công ty: repo phải **private**. Không gửi dữ liệu thật của khách ra dịch vụ ngoài. Ảnh evidence có dữ liệu nhạy cảm thì che hoặc dùng tài khoản test |

---

## Nguồn bổ sung

Phần bổ sung từ repo tham khảo và nguồn uy tín khác: xem mục cùng tên sau khi PM và QA duyệt.
