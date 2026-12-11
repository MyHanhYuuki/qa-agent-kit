# Bài học chung (lessons-learned-core)

Các mục nhật ký AI đúng với mọi kiểu test, giữ nguyên văn và số mục gốc.

- **Nguồn**: playwright-ai-qa-portfolio `docs/ai-log.md`
- **Số mục**: 13 (#1, #3, #6, #8, #12, #13, #15, #16, #18, #21, #22, #23, #24)
- **Bài học riêng Playwright**: `lessons-learned-e2e-api-playwright.md`

## Nguồn A1: nhật ký AI (playwright-ai-qa-portfolio)

### Tổng hợp

| # | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người |
|---|---|---|---|---|---|
| 1 | 2026-11-24 | Thiết kế pipeline AI agent | Đề xuất ghép pipeline v1 với 3 agent của Playwright | Bản ghép đầu tiên **trùng vai và lệch định dạng** | Yêu cầu AI cân nhắc lại hiệu quả, chọn phương án ghép có chọn lọc |
| 3 | 2026-11-24 | Tối ưu CI | Phân tích thời gian từng bước, đề xuất cache | **Kết luận vội từ một lần đo**: lần sau bước apt mất 5,5 phút | Ghi nhận, để Bài 10 đo nhiều lần rồi mới chốt số liệu |
| 6 | 2026-11-24 | Review sau bước test-design | Review lại toàn bộ theo vai QC Lead + ISTQB | AI **tự bỏ sót** ở bước trước: lỗ hổng cookie, 4 viewpoint, 2 file câu hỏi trùng, ghi sai kỹ thuật BVA | Người yêu cầu thêm bước review sau mỗi bước, tạo agent `qa-reviewer` |
| 8 | 2026-11-24 | Bug report SD-101 | Viết BUG-01, tạo RTM | Bug chỉ mô tả **một chiều**; RTM tính test **skip** là đạt | Reviewer thử chiều ngược lại; sửa TC-028 kiểm 2 chiều; thử làm sai dữ liệu để RTM báo |
| 12 | 2026-11-25 | Kiểm lại phát hiện của reviewer | Thử tái hiện lỗi console của `error_user` | AI kết luận vội "không tái hiện được" vì chỉ nghe sự kiện `console`, trong khi lỗi là `pageerror` | Người dùng yêu cầu trao đổi lại với reviewer; reviewer kiểm 3 lần, AI kiểm lại: đúng là `pageerror` |
| 13 | 2026-11-25 | Bug report SD-102 (BUG-21) | Báo lỗi console của `error_user` ở trang chi tiết | AI ghi "giao diện vẫn đúng", chấm Low; thực tế **mất mô tả sản phẩm**. Cũng gọi ảnh do script chụp là "tái hiện bằng tay" | Review cuối so với `standard_user` phát hiện; người dùng nâng Medium; TC-046 kiểm thêm mô tả; đổi tên "tái hiện độc lập", lưu script trong repo |
| 15 | 2026-11-25 | Điền bảng "Xử lý sau review" bằng script | Viết script Node sửa file review | Regex sai làm chữ chèn vào dòng tiêu đề, bảng vẫn trống, script vẫn in "ok"; AI **đổ lỗi nhầm cho reviewer** | AI đọc lại file sau khi chạy script; đính chính nguyên nhân trong 2 file review |
| 16 | 2026-11-27 | Review code test API RB-101 | Cho reviewer chạy thử với server giả (stub) | Lần chạy thử **đè evidence thật chưa commit** của TC-004; thêm bộ đếm đăng nhập sai theo ngày nhưng **không ghi bù** lần chạy trước đó, luật bị hở trong ngày | qa-reviewer phát hiện chỗ hở bộ đếm; không commit evidence hỏng, chạy lại toàn bộ RB-101 ở ngày UTC mới; ghi bù bộ đếm; luật mới: chạy thử không ghi vào `qa-runs/` |
| 18 | 2026-11-28 | Mong đợi TC-038 / BUG-48 | Viết TC và bug report "tham số lọc không hợp lệ → 400" | Mong đợi **hẹp hơn** câu trả lời đã duyệt Q7 (f) ("400 hoặc `[]`, không bao giờ trả toàn bộ, không 5xx"): dev sửa đúng bằng `200 []` thì TC-038 vẫn đỏ | qa-reviewer so với Q&A nguyên văn (review-defects D1); người dùng chốt: TC-038 nhận 400 hoặc `200 []`; bài học L20 |
| 21 | 2026-11-26 → 27 | Điều phối agent Bài 10 | Chạy 2 feature song song, tự tóm tắt phiếu HITL | Agent RB-102 **ghi đè script nháp** của RB-101; Bài 10 chạm hạn mức chi tiêu giữa chừng; phiếu HITL do orchestrator tóm tắt có thể sót câu / ý con hoặc lệch đề xuất so với `q-and-a.md` | Người dùng chốt: mặc định chạy tuần tự, song song thì mỗi agent một thư mục nháp + số bug tạm riêng; phiếu HITL tóm tắt phải qua qa-reviewer (`qa-orchestrator.md`) |
| 22 | 2026-11-29 | Ghi tài liệu bằng script Node (xử lý review cuối Bài 10, Bài 11) | Sửa hàng loạt chỗ trong tài liệu, điền bảng "Xử lý sau review" | Ký hiệu `\n` / `\r` thành xuống dòng thật (dòng bảng ai-log #19 bị cắt); regex trong chuỗi mất `\` nên chèn chữ lên **đầu** file `review-final.md`; tên bước có dấu `:` làm hỏng YAML của workflow | qa-reviewer bắt lỗi #19; orchestrator đọc lại sau khi ghi, gỡ phần chèn, điền lại bằng Edit; kiểm YAML bằng thư viện trước khi push; bài học L21 (`qa-reviewer.md`) |
| 23 | 2026-11-29 | Cài ESLint (Bài 11) | Chọn gói, viết `eslint.config.mjs` 13 luật kèm lý do | Lệnh cài đầu tiên lấy bản **mới nhất** (chưa đủ 2 tuần); hạ xuống bản cũ hơn thì `npm audit` báo lỗ hổng mức trung bình (minimatch, qua `typescript-eslint` 8.72.2) | Orchestrator so 2 rủi ro, chọn `typescript-eslint` 8.74.0 (ngoại lệ có ghi lý do, `npm audit` 0 lỗ hổng); `eslint` 10.15.0 và plugin 2.12.2 giữ quy tắc ≥ 2 tuần ([bài 11](learning/11-eslint-ci-va-hoan-thien.md)) |
| 24 | 2026-12-03 | Chấm severity / priority của 64 bug report | Đề xuất severity / priority cho từng bug (bug-reporter, Bài 4 → 10) | **Priority gần như chép từ severity** (61/64 report theo cặp High → P1, Medium → P2, Low → P3); mỗi feature một quy tắc priority riêng; BUG-29 sai tổng tiền chỉ High trong khi BUG-14 sai giá là Critical; BUG-35 có đơn trùng có tiền mà P2 | Review QC lead phát hiện; chủ dự án duyệt quyết định B1: BUG-29 → Critical, BUG-35 → P1, một bộ tiêu chí P1 / P2 / P3 chung; 10 report đổi priority, nay 13/64 khác cặp mặc định; 2026-12-04 QA quyết theo uỷ quyền: BUG-02 → Critical, BUG-40 giữ Medium |

### Chi tiết

#### #1: Thiết kế pipeline: không ghép máy móc
- **Bối cảnh**: có 2 bộ agent: pipeline QA của repo v1 (5 agent, 3 HITL, RTM) và 3 agent có sẵn của Playwright (planner, generator, healer).
- **AI đề xuất lần đầu**: ghép cả hai thành 7 bước.
- **Vấn đề**: khi được yêu cầu cân nhắc lại, AI chỉ ra `generator` chỉ đọc kế hoạch dạng Markdown của `planner`, không đọc `test-cases.csv`. `planner` trùng vai với `test-design`. `healer` của Playwright tự `test.fixme()` nên giẫm lên bước phân loại lỗi.
- **Quyết định**: giữ khung QA của v1, chỉ lấy **công cụ** Playwright MCP gắn vào các agent cần trình duyệt.
- **Bài học**: hỏi AI "phương án này có hiệu quả không?" thường lộ ra vấn đề mà lần trả lời đầu bỏ qua.

#### #6: AI bỏ sót ở bước trước, chỉ lộ ra khi review lại
- **Chuyện xảy ra**: sau khi chốt HITL #1, người duyệt yêu cầu review lại toàn bộ theo góc nhìn QC Lead. AI phát hiện chính nó đã bỏ sót: **tự tạo cookie là vượt qua được đăng nhập** (lỗi bảo mật, vi phạm AC-6), 4 viewpoint (đăng nhập lại, thử lại sau lỗi, tải lại trang, trang có tham số URL), 2 file câu hỏi trùng nhau, và ghi sai kỹ thuật "BVA" cho TC không có biên.
- **Xử lý**: bổ sung viewpoint, test case, phiếu Q&A gộp, `known-issues.md`. Thêm agent `qa-reviewer` chạy **sau mỗi bước, trước HITL**.
- **Bài học**: AI làm một lượt thường **thiếu chiều sâu ở các luồng chuyển trạng thái và bảo mật**. Một vòng review riêng, có checklist, bắt được nhiều hơn hẳn.

#### #8: Bug report chỉ mô tả một chiều của bug
- **Chuyện xảy ra**: AI viết BUG-01 là "thiếu Password thì ô Username cũng bị tô đỏ". qa-reviewer thử chiều ngược lại (thiếu Username) và thấy **ô Password cũng bị tô đỏ**. Nếu dev chỉ sửa một chiều, TC-028 sẽ pass dù bug vẫn còn. Reviewer cũng bắt được lỗi trong script RTM: TC bị **skip** vẫn được tính là AC "Đạt", tức là RTM có thể che việc dùng `test.skip` để giấu bug.
- **Xử lý**: tái hiện lại cả 2 chiều, lưu ảnh vào `manual/`, viết lại BUG-01. Người duyệt chọn sửa TC-028 để kiểm tra **cả 2 chiều** thay vì thêm TC mới, evidence chụp lại cả 2 chiều. Sửa script RTM: skip / flaky / chưa chạy thì AC hiện "Cần xem lại", có cảnh báo khi số TC lệch. Kiểm chứng bằng cách cố tình làm sai dữ liệu chạy (skip 1 TC, xóa 1 TC) và xem RTM có báo không.
- **Bài học**: tìm thấy bug thì **thử các biến thể** (chiều ngược lại, dữ liệu khác, trang khác) trước khi viết report. Báo cáo tổng hợp cũng phải "có thể fail": thử làm sai đầu vào xem nó có báo không.

#### #12: Kết luận "không tái hiện được" vì nghe nhầm loại sự kiện
- **Chuyện xảy ra**: review đề xuất ghi lại câu lỗi `Failed to add item to the cart.` của `error_user`. AI thử bằng `page.on('console')`, không thấy, nên ghi "không tái hiện được, không làm".
- **Kiểm soát**: người dùng không chấp nhận ngay, yêu cầu trao đổi lại với qa-reviewer. Reviewer kiểm 24 tình huống × 3 lần: lỗi có thật, nhưng là **lỗi JavaScript không được bắt** (`pageerror`), không phải thông báo console. DevTools in cả hai loại ở tab Console nên khi xem bằng tay rất dễ nhầm.
- **Xử lý**: thêm MSG-05, MSG-06; TC-019 ghi lại `pageerror` làm bằng chứng; sửa O-23, BUG-13 cho đúng loại lỗi.
- **Bài học**: "không tái hiện được" là một kết luận cần bằng chứng như mọi kết luận khác: ghi rõ đã thử **cách nào**, và nghĩ xem cách thử đó có thể bỏ sót gì.

#### #13: "Giao diện vẫn đúng" mà chưa so với tài khoản chuẩn
- **Chuyện xảy ra**: review bug report thấy `error_user` có lỗi console khi mở trang chi tiết. AI tách thành BUG-21, ghi "lỗi ngầm, giao diện vẫn đúng" nên đề xuất Low. Review cuối đặt ảnh cạnh `standard_user`: trang chi tiết của `error_user` **không có phần mô tả** ở cả 6 sản phẩm, vi phạm AC-5. Chính ảnh tái hiện của AI đã cho thấy điều này nhưng không ai so.
- **Lỗi kéo theo**: test dương tính TC-032 chỉ kiểm URL và tên ở trang chi tiết nên vẫn pass (bỏ sót, false negative).
- **Xử lý**: người dùng nâng BUG-21 lên Medium; TC-046 kiểm mô tả, giá, lỗi console, request báo lỗi; hàm kiểm trang chi tiết kiểm mặc định cả mô tả, giá; thêm bài học L12 cho qa-reviewer.
- **Cùng đợt**: ảnh "tái hiện bằng tay" thật ra do một script chưa lưu chụp. Đổi tên thành "tái hiện độc lập", lưu script vào `tests/repro/`, ai cũng chạy lại được (`npm run repro -- <feature>`).
- **Bài học**: kết luận về giao diện phải dựa trên **so sánh với chuẩn**, từng trường mà AC liệt kê. Gọi đúng tên việc mình đã làm (script khác bằng tay).

#### #15: Đổ lỗi nhầm cho reviewer vì script sửa file chạy sai mà không đọc lại
- **Chuyện xảy ra**:
   - AI điền bảng "Xử lý sau review" bằng một script Node.
   - Regex viết trong template literal (dấu `` ` ``) nên dấu gạch chéo ngược trước `|` bị mất, `|` thành phép "hoặc" với chuỗi rỗng: chữ bị chèn vào **dòng tiêu đề** của file, bảng vẫn trống. Script vẫn in "ok". Hai lần qa-reviewer báo "bảng trống", AI kết luận sai là "reviewer ghi đè file" và ghi lý do sai đó vào file review. File review lỗi đã lên nhánh `feat/checkout-sd103` (commit `0195e69`).

- **Phát hiện**: lần thứ 3 điền bảng, AI đọc lại file ngay sau khi chạy script và thấy bảng vẫn trống, dòng tiêu đề dài bất thường.
- **Xử lý**: sửa dòng tiêu đề của 2 file review, điền lại bảng bằng script mới (điền theo từng ô trong đúng mục, dừng nếu không thấy dòng hoặc ô đã có chữ), đính chính nguyên nhân trong 2 file review.
- **Bài học**: script "in ok" chưa chắc đã làm đúng: **đọc lại kết quả** sau mỗi lần sửa file bằng script. Trước khi đổ lỗi cho bên khác, kiểm lại phần việc của mình trước.

#### #16: Lần chạy thử đè evidence thật, bộ đếm mới bỏ sót lần chạy cũ
- **Chuyện xảy ra**:
   - Khi review code test RB-101, reviewer chạy thử với server giả (stub) với `EVIDENCE=1` bật, nên ghi thẳng vào `qa-runs/restful-booker-auth-api/evidence/`, đè evidence thật của TC-004 lúc 14h35.
   - Thư mục chưa commit, không có bản sao, nên mất.
   - Cùng đợt, AI thêm bộ đếm "≤ 30 lần đăng nhập sai mỗi ngày UTC" nhưng không ghi bù khoảng 30 lần của lần chạy 14h35: code vẫn cho gửi thêm 30 lần nữa trong ngày, trái tinh thần TD-27 (server dùng chung).

- **Phát hiện**: AI thấy evidence TC-004 chứa dữ liệu giả trước khi commit; qa-reviewer phát hiện file đếm của ngày chưa tồn tại khi được hỏi nên chạy lại lúc nào.
- **Xử lý**: không commit `evidence/` và `run-results/` của RB-101; executor chạy lại toàn bộ ở ngày UTC mới; ghi bù bộ đếm của ngày bằng 30; thêm luật vào `qa-orchestrator.md` và `qa-reviewer.md` (nguyên tắc 12, bài học L19): chỉ executor được ghi vào `qa-runs/`, chạy thử ghi ra thư mục nháp, sao lưu evidence chưa commit trước khi chạy.
- **Bài học**: trước khi chạy một lệnh, biết rõ nó **ghi vào đâu**. Thêm một cơ chế kiểm soát mới thì phải tính cả những gì đã xảy ra trước khi có nó.

#### #18: Mong đợi hẹp hơn câu trả lời đã duyệt
- **Chuyện xảy ra**: Q7 (f) đã được duyệt: tham số lọc dạng object / mảng / toán tử → "400 (hoặc `[]`), không bao giờ trả toàn bộ, không 5xx". BUG-48 và TC-038 chỉ ghi "400". Nếu dev sửa bằng `200 []` (đúng Q7) thì TC-038 vẫn đỏ: bug "đã sửa" mà test báo chưa.
- **Phát hiện**: qa-reviewer so mong đợi của 20 bug với nguồn: 20/20 có nguồn, riêng BUG-48 hẹp hơn oracle (`reviews/review-defects.md` D1).
- **Xử lý**: người dùng chốt 2026-11-29 theo đề xuất: TC-038 nhận 400 hoặc `200 []` (không bao giờ toàn bộ, không 5xx), sửa `test-cases.csv` (title, expected, notes), `restful-booker-booking-api.spec.ts` (oracle + bước), `defects.md`.
- **Bài học**: khi tóm tắt câu trả lời Q&A vào expected, sao chép **nguyên văn** điều kiện, kể cả "hoặc". Expected hẹp hơn quyết định gây báo động giả khi bug đã sửa (bài học L20).

#### #21: Điều phối agent: ghi đè nháp, chạm hạn mức, phiếu HITL tự tóm tắt
- **Chuyện xảy ra**: Bài 10 chạy phân tích RB-101 và RB-102 song song. Agent RB-102 ghi đè script nháp của RB-101; Bài 10 chạm hạn mức chi tiêu giữa chừng. Phiếu HITL do orchestrator gộp và rút gọn câu hỏi có nguy cơ sót câu, ý con hoặc đề xuất lệch bản gốc.
- **Xử lý** (`.claude/commands/qa-orchestrator.md`):
   - Mặc định chạy tuần tự từng feature (người dùng chốt 2026-11-27)
   - Chạy song song thì mỗi agent một thư mục nháp, số bug tạm riêng (`BUG-A*`, `BUG-B*`), orchestrator chốt quyết định chung
   - Phiếu HITL do orchestrator tóm tắt phải qua qa-reviewer đối chiếu với `q-and-a.md` (người dùng chốt 2026-11-26)
   - Lượt review 2 chỉ chạy khi lượt 1 còn 🔴 / 🟠, ngược lại orchestrator tự kiểm và ghi `## Orchestrator tự kiểm` (2026-11-27).

- **Bài học**: song song tiết kiệm thời gian nhưng tốn hạn mức và dễ giẫm chân nhau: chia thư mục, chia số tạm, chốt quyết định chung trước khi chạy. Bản tóm tắt của người điều phối cũng là sản phẩm phải được soát.
- **Bổ sung (2026-11-28 → 29, theo nhật ký phiên làm việc, không có file riêng)**:
   - (1) phiếu HITL #3 do orchestrator viết, qa-reviewer bắt 3 chỗ: chưa nêu đích danh bug cần đăng nhập sai (BUG-37 → BUG-40, 8 lần), ý orchestrator tự thêm chưa ghi là đề xuất, thiếu phương án B của Q13
   - (2) agent sửa review script-gen RB-102 **bị treo** (không tiến triển 600 giây), dừng giữa chừng: orchestrator đối chiếu `git diff` với từng mục review, giao agent mới làm nốt
   - (3) đợt A bug report RB-102 gửi **822 request** vì chạy lại nhiều lần: đợt B đặt trần dưới 400 (thực tế 422), viết xong code mới chạy một lần.
   - Từ đó: chia việc lớn thành đợt, agent tự soát checklist trước khi nộp, `npm run check:docs` trước review.

#### #22: Ghi tài liệu bằng script làm hỏng ký hiệu đặc biệt
- **Chuyện xảy ra**:
   - Khi xử lý review cuối Bài 10 và làm Bài 11, AI sửa tài liệu bằng script Node để thay chuỗi hàng loạt.
   - Ba lỗi cùng họ: (1) ký hiệu gạch chéo ngược + `n` / `r` trong bài học #19 bị ghi thành ký tự xuống dòng thật, dòng bảng tổng hợp bị cắt đôi
   - (2) regex viết trong chuỗi mất dấu gạch chéo ngược trước `|`, thành biểu thức khớp chuỗi rỗng ở vị trí 0, nên toàn bộ ghi chú bị chèn lên **đầu** file `review-final.md` của RB-102 thay vì vào bảng
   - (3) tên bước workflow `Run Playwright tests (PR: smoke)` có dấu `:` làm YAML không hợp lệ.

- **Phát hiện**: (1) qa-reviewer (review cuối Bài 10, A1) bằng cách đếm dấu backtick lẻ; (2) orchestrator đọc lại file sau khi ghi; (3) orchestrator parse workflow bằng thư viện `yaml` trước khi push. `check:docs` không bắt được (1) vì chỉ quét `qa-runs/<feature>`.
- **Xử lý**: nối lại dòng, gỡ phần chèn và điền bảng bằng công cụ Edit; đổi tên bước; thêm bài học L21 cho qa-reviewer; Bài 11 backlog: mở rộng `check:docs` sang `docs/`, README và kiểm dòng bảng bị cắt.
- **Bài học**: chữ có ký hiệu thoát (gạch chéo ngược, `|`, `:` trong YAML) ghi bằng công cụ sửa chính xác, và **đọc lại sau khi ghi**. Công cụ "im lặng ghi sai" nguy hiểm hơn công cụ báo lỗi.

#### #23: Chọn phiên bản gói khi cài ESLint
- **Chuyện xảy ra**: lệnh `npm install` đầu tiên ghi khoảng phiên bản `^` nên npm lấy bản mới nhất (`eslint` 10.16.0, `typescript-eslint` 8.74.0), trái quy tắc "chỉ dùng bản phát hành ít nhất 2 tuần" (giảm rủi ro gói độc vừa phát hành). Hạ về bản đủ 2 tuần thì `npm audit` báo 7 lỗ hổng mức trung bình (minimatch, tấn công từ chối dịch vụ) đi qua `typescript-eslint` 8.72.2.
- **Xử lý**: `eslint` 10.15.0 và `eslint-plugin-playwright` 2.12.2 giữ quy tắc 2 tuần; riêng `typescript-eslint` dùng 8.74.0 (phát hành 2026-11-23) vì bản này đã vá lỗ hổng, `npm audit` còn 0. Gói chỉ dùng khi phát triển (không chạy trong sản phẩm).
- **Bài học**: quy tắc an toàn chuỗi cung ứng có thể xung đột nhau ("đủ cũ" và "đã vá"). Khi đó so rủi ro cụ thể, chọn một phía và **ghi lý do ngoại lệ**, không im lặng bỏ quy tắc.

#### #24: Priority chép từ severity, severity bị hạ vì "web demo"
- **Chuyện xảy ra**: severity và priority do bug-reporter đề xuất, người duyệt chốt ở HITL #3. Hai nhãn tách về tên nhưng không tách về nội dung:
   - **61/64** report theo đúng cặp High → P1, Medium → P2, Low → P3 (chỉ BUG-06, BUG-09, BUG-12 khác)
   - mỗi `defects.md` có quy tắc priority riêng, viết khác nhau
   - severity bị hạ vì là web demo: BUG-29 (tổng tiền gấp đôi, in cả biên nhận) chỉ High, ghi "Critical nếu là hệ thống thật", trong khi BUG-14 (sai giá) là Critical
   - BUG-35 có đơn trùng có tiền nhưng P2, trái chính quy tắc "sai tiền = P1" của file.
- **Phát hiện**: review QC lead (2026-12-03, phát hiện W4, X1, X2), đếm lại cặp severity / priority của 64 report bằng script.
- **Quyết định của chủ dự án** (B1, 2026-12-03):
   1. BUG-29 High → **Critical** (cùng mức BUG-14); các severity khác giữ như HITL #3.
   2. BUG-35 priority → **P1** (sai tiền = P1).
   3. Một bộ tiêu chí P1 / P2 / P3 chung, ghi ở [kế hoạch kiểm thử §5.1](ke-hoach-kiem-thu.md#51-quản-lý-bug-severity-và-priority); chấm lại cả 64 report, chỉ đổi khi tiêu chí nói rõ, mỗi lần đổi ghi một lý do.
- **Kết quả**: 10 report đổi priority (BUG-35, BUG-25, BUG-57 lên P1; BUG-24, BUG-52, BUG-53, BUG-55 lên P2; BUG-46 xuống P2; BUG-18, BUG-40 xuống P3); nay **13/64** khác cặp mặc định. Tổng: 2 Critical · 21 High · 21 Medium · 20 Low; 23 P1 · 23 P2 · 18 P3. Mỗi `defects.md` có mục "Lịch sử thay đổi".
- **Bài học**: severity trả lời "nặng tới đâu" và chấm như hệ thống thật; priority trả lời "sửa gấp tới đâu" theo tiêu chí viết sẵn. Hai cột luôn trùng nhau là dấu hiệu chỉ có một quyết định được chép hai lần.
- **Bổ sung 2026-12-04** (backlog mục 11, chủ dự án uỷ quyền "qa đánh giá và quyết"): QA xét BUG-02 và BUG-40 bằng một tiêu chí Critical chung với BUG-14 / BUG-29 (sai tiền với mọi người dùng ở luồng chính, hoặc vào chức năng cần bảo vệ không cần mật khẩu, công sức gần như bằng 0, không có cách khác).
   - BUG-02 High → **Critical** ở cả 3 report: một dòng cookie với tên tài khoản in sẵn, mọi tài khoản, đặt được hàng. Priority giữ P1.
   - BUG-40 **giữ Medium** / P3: HTTPS chạy đúng, khai thác cần nghe lén mạng và client lỡ dùng `http://`.
   - Tổng mới: 5 Critical · 18 High · 21 Medium · 20 Low (57 bug riêng: 3 / 16 / 20 / 18); priority không đổi (23 P1 · 23 P2 · 18 P3, vẫn 13/64 khác cặp mặc định).

