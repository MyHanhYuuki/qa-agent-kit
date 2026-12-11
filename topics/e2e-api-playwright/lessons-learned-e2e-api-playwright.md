# Bài học riêng web E2E và API bằng Playwright (lessons-learned-e2e-api-playwright)

Các mục nhật ký AI chỉ đúng với Playwright, web và API, giữ nguyên văn và số mục gốc.

- **Nguồn**: playwright-ai-qa-portfolio `docs/ai-log.md`
- **Số mục**: 11 (#2, #4, #5, #7, #9, #10, #11, #14, #17, #19, #20)
- **Bài học chung**: `lessons-learned-core.md`

## Nguồn A1: nhật ký AI (playwright-ai-qa-portfolio)

### Tổng hợp

| # | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người |
|---|---|---|---|---|---|
| 2 | 2026-11-24 | Script hướng dẫn agent | Viết hướng dẫn cho agent `script-gen` | Hướng dẫn gọi `npx tsc` khi dự án **chưa cài TypeScript** | Phát hiện khi chạy thử, sửa hướng dẫn |
| 4 | 2026-11-24 | Khám phá web (Bài 2) | Khám phá SauceDemo bằng trình duyệt, khoảng 20 tình huống | Lần đầu **báo nhầm 3 user không đăng nhập được** (script-issue) | Chạy lại với phiên sạch, xác nhận không phải bug |
| 5 | 2026-11-24 | Seed test | – | Test seed mặc định **rỗng nhưng vẫn pass**, làm CI xanh giả | Đổi thành smoke check, **chứng minh test fail được** khi đổi URL sai |
| 7 | 2026-11-24 | Chạy evidence trên Windows | Viết script chạy evidence | Lệnh có `-g "A\|B"` bị cmd cắt ở dấu `\|`, **0 test chạy** mà vẫn tạo mục lục | Đối chiếu số test đã chạy; script gọi Playwright không qua shell |
| 9 | 2026-11-25 | Code test SD-102 | Viết Page Object + 45 test | Test **chỉ chờ URL**: trên CI bấm Back khi trang chưa đổi (TC-043 fail), test đọc nhầm nút của trang cũ mà vẫn pass (TC-022) | Tái hiện bằng CPU giả lập chậm; Page Object tự chờ phần tử riêng của trang đích |
| 10 | 2026-11-25 | Test bug đã biết (`test.fail()`) | – | `test.fail()` tính **mọi lỗi** là "fail như mong đợi": test hết giờ (TC-024), lỗi biến chưa khai báo (TC-025), ảnh evidence treo 120 giây (TC-018) đều bị che | Đọc từng dòng lỗi; thêm `typecheck`, cảnh báo tự động trong `test:run` và evidence (đã thử bằng lỗi cố tình) |
| 11 | 2026-11-25 | Lưu thêm dữ liệu vào kết quả chạy | Thêm `annotations` vào run JSON | Playwright tự gắn **đường dẫn máy** (`location.file`) vào mỗi annotation, suýt bị commit | Quét thông tin cá nhân trước khi commit; script chỉ giữ trường cần, thay đường dẫn repo bằng `<repo>` |
| 14 | 2026-11-25 | Test BUG-01 (SD-101 TC-028) | Viết assertion kiểm ô bị đánh dấu lỗi | Kiểm class `input_error`, class này **luôn có sẵn** trên ô nhập: bước kiểm ô lỗi luôn đúng, bước kiểm ô không lỗi luôn sai, test fail "đúng như dự kiến" vì lý do sai suốt từ Bài 4 | qa-reviewer phát hiện khi review test case SD-103; người dùng cho sửa; đổi sang class `error` + đếm icon, thêm bước đối chứng, bài học L15 |
| 17 | 2026-11-27 | Script test API RB-102 (TC-023, BUG-58) | Viết biến thể "body rỗng" bằng `data: ''` | Playwright đổi thành chuỗi JSON `""` (**2 byte**), không phải body rỗng thật: test bỏ lọt BUG-58 biến thể 4; AI còn đề xuất "cập nhật known-issues: biến thể 4 nay là 400", **sai** | qa-reviewer thử trên API thật cả 0 byte và `""`; sửa thành `Buffer.alloc(0)`, giữ nguyên BUG-58; reviewer đề xuất (E1) đưa quy tắc kiểm request **thật sự gửi đi** vào checklist khám phá |
| 19 | 2026-11-29 | `defects.md` RB-101 và file tái hiện | Tạo file bằng công cụ trên Windows | Lưu **CRLF** (197 / 344 dòng), `build-rtm.mjs` tách theo `\n` nên đọc **0/4** trạng thái bug mà không báo lỗi (RB-102: 20/20) | qa-reviewer phát hiện; đổi sang LF; thêm `npm run check:docs` (8 kiểm tra tự động, chạy trước khi nộp review), bài học L20 |
| 20 | 2026-11-27 → 28 | Ước lượng request RB-102 | Ước lượng ~864 request (cả `@full`), ~778 mặc định | Chạy thử script-gen thực tế **1015** request (+17 %, ngoài biên ±15 %): dọn dẹp lấy token mới cho **từng** booking (157 booking), TC tốn request chưa gắn `@full` | qa-reviewer (D1, B2); dùng chung 1 token cho cả lượt dọn, tag `@full` cho TC-013, TC-067 và mặc định bỏ nhóm này; đo lại lần chính thức: 977 (cả `@full`), ~889 mặc định |

### Chi tiết

#### #2: AI dùng công cụ chưa được cài
- **Chuyện xảy ra**: hướng dẫn của `script-gen` bảo kiểm tra code bằng `npx tsc`. Dự án không cài TypeScript compiler, nên `npx` tải nhầm một package tên `tsc` đã bị bỏ, không liên quan.
- **Xử lý**: đổi sang `npx playwright test --list`, lệnh này tự biên dịch TypeScript.
- **Bài học**: AI hay giả định môi trường có sẵn công cụ. Luôn **chạy thử** hướng dẫn AI viết ra.

#### #4: Báo nhầm bug khi khám phá
- **Chuyện xảy ra**: script khám phá dùng **chung một phiên trình duyệt** cho mọi tình huống và chờ cố định 300 ms. Kết quả: `performance_glitch_user`, `error_user`, `visual_user` "không đăng nhập được", và thông báo lỗi cũ dính sang bước sau.
- **Kiểm chứng**: chạy lại, mỗi tình huống một phiên sạch, chờ theo điều kiện (URL đổi hoặc lỗi hiện ra). Cả 5 user đều đăng nhập được. `performance_glitch_user` chỉ chậm (khoảng 5,1 giây).
- **Phân loại**: `script-issue` (false positive), **không** phải bug của web.
- **Bài học**: test phải độc lập (lời dặn số 7). Trước khi báo bug, nghi script của mình trước.

#### #5: Test xanh mà không kiểm tra gì
- **Chuyện xảy ra**: `tests/seed.spec.ts` do Playwright tạo sẵn không có bước nào nhưng vẫn **pass**, nên CI xanh mà không test gì.
- **Xử lý**: đổi thành smoke check (mở trang, kiểm tra tiêu đề và nút Login). Chạy với `BASE_URL=https://example.com` thì test **fail đúng như mong đợi**.
- **Bài học**: lời dặn số 4: test không thể fail là test vô dụng.

#### #7: Lệnh chạy evidence không chạy test nào mà không ai để ý
- **Chuyện xảy ra**: `npm run test:evidence -- -g "TC-028|TC-033"` trên Windows bị cmd cắt ở dấu `|` (hiểu là "nối lệnh"), nên **0 test chạy**. Script vẫn tạo lại mục lục evidence như bình thường, AI chỉ đọc vài dòng cuối nên suýt báo "đã chụp lại xong".
- **Nguyên nhân gốc**: script gọi `npx` qua shell (`shell: true`). Ký tự đặc biệt `| & < > ^` bị shell xử lý trước khi tới Playwright.
- **Xử lý**: gọi thẳng Playwright bằng Node, **không qua shell**, nên tham số đi nguyên vẹn trên mọi hệ điều hành. Thêm cảnh báo khi exit code khác 0 (có test fail hoặc không có test nào chạy).
- **Bài học**: sau mỗi lần chạy, **đối chiếu số test đã chạy với số dự kiến** (chọn 2 TC thì phải thấy "2 passed"). Không thấy dòng đó thì chưa được kết luận gì.

#### #9: Test chỉ chờ URL, đọc nhầm trang cũ
- **Chuyện xảy ra**: SD-102 TC-043 pass trên máy nhưng fail cả 3 lần trên CI. Ảnh lúc fail cho thấy trang giỏ vẫn còn, menu còn mở. qa-reviewer tìm thêm: TC-022 sau khi bấm "Back to products" đọc nút Add/Remove **của trang chi tiết** (trang cũ còn trên màn hình), nên test pass mà không kiểm được gì.
- **Nguyên nhân gốc**: SauceDemo đổi trang phía trình duyệt: URL đổi trước, trang mới hiện sau một chút. Test chỉ chờ URL. Thêm nữa `data-test="inventory-item"` có ở **cả 3 trang**, nên dùng nó làm mốc thì trang nào cũng "đúng".
- **Kiểm chứng**: giả lập CPU chậm 8 lần: không chờ trang đích thì 5/10 lần lỗi, có chờ thì 0/10.
- **Xử lý**: mọi method đổi trang trong Page Object tự chờ phần tử **chỉ trang đích mới có** (`cart-list`, `inventory-list`, nút Login). Quy tắc ghi vào `script-gen.md`, `CLAUDE.md`, `qa-reviewer.md`. Cũng sửa SD-101 TC-006: ngưỡng chờ 10 giây áp cho cả bước chờ tiêu đề, không chỉ bước chờ URL.
- **Bài học**: "pass trên máy mình" chưa đủ. Test có chuyển trang phải chạy lặp nhiều lần, và tự hỏi "nếu web sai thì test này có đỏ không?".

#### #10: `test.fail()` che lỗi của chính code test
- **Chuyện xảy ra**: test bug đã biết được đánh dấu `test.fail()`. Playwright coi **mọi** lỗi là "fail như mong đợi", kể cả lỗi của code test. Ba lần bị che: TC-024 hết giờ nên 5/12 biến thể chưa từng chạy; sau khi sửa, một biến bị xóa sót gây `ReferenceError` ở TC-025; khi chụp evidence, TC-018 chờ khoanh đỏ một nút không tồn tại tới hết 120 giây, chỉ chụp được 1/12 ảnh.
- **Phát hiện**: đọc **từng dòng lỗi** trong kết quả chạy, không chỉ con số "16 bug fail như dự kiến".
- **Xử lý**: cài TypeScript, thêm `npm run typecheck` (cả trên CI); `test:run` và chế độ evidence tự cảnh báo khi test bug đã biết có lỗi giống lỗi code test (đã thử bằng cách cố tình gây lỗi); evidence chờ phần tử cần khoanh tối đa 1 giây. Sửa lại ghi chú ở #2: nay dự án đã cài TypeScript nên `npx tsc` dùng được.
- **Bài học**: con số tổng có thể đúng mà lý do sai. Với test bug đã biết, phải đọc **lỗi nằm ở đâu**.

#### #11: Dữ liệu mới kéo theo đường dẫn máy
- **Chuyện xảy ra**: để triage trích được giá trị thật (Expected / Received) và thời gian BUG-17, AI cho `run-tests.mjs` lưu thêm `annotations`. Playwright tự thêm `location.file` vào mỗi annotation: đường dẫn tuyệt đối trên máy đang chạy, có cả tên người dùng của máy.
- **Phát hiện**: bước quét thông tin cá nhân trước khi commit (36 chỗ trong 1 file kết quả).
- **Xử lý**: script chỉ giữ `type` và `description`, thay đường dẫn repo trong nội dung lỗi bằng `<repo>`; làm sạch file kết quả đã tạo.
- **Bài học**: mỗi khi lưu **thêm trường** từ công cụ bên ngoài, giả định nó có thể chứa thông tin máy. Chỉ giữ trường cần, và luôn quét trước khi commit.

#### #14: Oracle luôn đúng / luôn sai mà không ai thấy
- **Chuyện xảy ra**:
   - Từ Bài 4, TC-028 (BUG-01) kiểm ô bị đánh dấu lỗi bằng class `input_error`.
   - Thực tế ô nhập của SauceDemo **luôn** có class này, kể cả khi chưa lỗi; trạng thái lỗi thêm class `error` và icon ✕.
   - Vì vậy bước "ô thiếu bị đánh dấu" luôn đúng (vô nghĩa), bước "ô đã nhập không bị đánh dấu" luôn sai: test fail đúng như dự kiến nhưng **vì lý do sai**, và sẽ fail mãi kể cả khi bug được sửa.
   - Cả bug report, triage, ảnh tái hiện và ví dụ trong `script-gen.md` đều ghi theo.

- **Phát hiện**: qa-reviewer khi review test case SD-103 (cùng kiểu form) so class **trước và sau** khi bấm.
- **Xử lý**: TC-028 kiểm class `error` (nguyên từ) + số icon ✕, có bước đối chứng "trước khi bấm: không ô nào bị đánh dấu"; sửa tài liệu SD-101 và ví dụ trong agent; bài học L15. BUG-01 vẫn là bug thật.
- **Bài học**: assertion fail chưa chắc đã đúng. Oracle phải được chứng minh là **phân biệt được** đúng / sai (có trường hợp đối chứng), nhất là với test `test.fail()`.

#### #17: "Body rỗng" mà thư viện tự đổi thành 2 byte
- **Chuyện xảy ra**:
   - TC-023 biến thể 4 (BUG-58: `POST /booking` với `Content-Type: application/json` và body rỗng trả 500 thay vì 400) được script-gen viết bằng `data: ''`.
   - Playwright đổi `''` thành chuỗi JSON `""` (2 byte), server trả 400: test pass và AI đề xuất "biến thể 4 nay là 400, cập nhật known-issues".
   - Công cụ khám phá thủ công cũng tự thêm `Accept: */*` nên hiện trạng ghi ở O-02, O-08 lệch khi gửi request thật sự không có header.

- **Phát hiện**: qa-reviewer thử trực tiếp trên API thật bằng `node:https`: body 0 byte vẫn 500, body `""` mới 400 (`reviews/review-script-gen.md` A1, E1).
- **Xử lý**: `restful-booker-booking-api.spec.ts:903-904` gửi `Buffer.alloc(0)`; `rb-client.ts:232` đổi `data === ''` thành buffer rỗng; BUG-58 giữ nguyên. Cùng đợt phát hiện BUG-60 (không gửi `Accept` trả 418 / 500), viết request thô trên socket cho BUG-58, BUG-60.
- **Bài học**: assertion của test API chỉ có nghĩa khi request **đúng là thứ định thử**. Kiểm header và độ dài body thật sự gửi đi, không tin tham số truyền vào (bài học L15).

#### #19: File CRLF làm RTM đọc thiếu mà không báo lỗi
- **Chuyện xảy ra**: `qa-runs/restful-booker-auth-api/defects.md` (197 dòng) và `tests/repro/restful-booker-auth-api.repro.ts` (344 dòng) lưu CRLF, trong khi mọi file khác của 2 feature là LF (`.gitattributes`: `* text=auto eol=lf`). `build-rtm.mjs` tách dòng theo `\n` rồi so `| ([^|]+) |$`: dòng tổng hợp kết thúc bằng `\r` nên **0/4** bug được đọc trạng thái, RTM không báo lỗi.
- **Phát hiện**: qa-reviewer (`reviews/review-defects.md` D1), nhờ đối chiếu RTM của 2 feature (RB-102 đọc 20/20).
- **Xử lý**: đổi sang LF; thêm `scripts/check-docs.mjs` (`npm run check:docs`: CRLF, link, cột CSV, TC id, AC, BUG id, đọc trạng thái bug theo đúng luật của `build-rtm.mjs`, riêng tư) để agent chạy **trước** khi nộp review (một lượt review tốn khoảng 150–350 nghìn token); bài học L20.
- **Bài học**: công cụ tổng hợp im lặng bỏ qua dữ liệu đọc không được là dạng lỗi nguy hiểm nhất. Máy kiểm trước (thứ đo được), người soát sau (thứ cần phán đoán).

#### #20: Ước lượng số request thấp hơn thực tế
- **Chuyện xảy ra**: ước lượng RB-102 là ~864 request cho cả `@full` (~778 mặc định). Lần chạy thử của script-gen: **1015** request (+17 %, ngoài biên ±15 %). Nguyên nhân chính: `cleanupTracked` lấy token mới cho mỗi booking (157 booking trong sổ, khoảng 157 `POST /auth` thêm) trong khi bảng ước lượng chỉ tính 2 request mỗi booking.
- **Phát hiện**: qa-reviewer cộng annotation `requests` theo từng `describe` (`reviews/review-script-gen.md` D1).
- **Xử lý**: dùng chung 1 token cho cả lượt dọn (`rb-run.ts`); tag `@full` cho TC-013 và TC-067, mặc định bỏ nhóm này; đo lại: lần chính thức `run-20261128-052139` là 962 request + 15 teardown = 977 (cả `@full`), khoảng 889 mặc định, đã ghi vào bảng "Ước lượng số request" của `test-data.md`.
- **Bài học**: trên server dùng chung, số request là tài nguyên của người khác. Ước lượng phải được đo lại sau lần chạy đầu và có biên sai số; dọn dẹp cũng tốn request.

