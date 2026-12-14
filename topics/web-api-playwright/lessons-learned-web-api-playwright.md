# Bài học riêng web và API bằng Playwright (lessons-learned-web-api-playwright)

Các sự cố đã xảy ra ở đồ án thật mà bài học chỉ đúng với web, API và Playwright, giữ nguyên văn nhật ký gốc, mỗi sự cố một mã `LPW-nn`.

- **Số mục**: 15 (`LPW-01` → `LPW-15`), theo ngày xảy ra
- **Bài học chung**: [lessons-learned-core.md](lessons-learned-core.md) (quy ước, vòng đưa bài học về kit)
- **Dùng khi**: qa-reviewer, script-gen-playwright, executor-playwright, healer-playwright đọc trước khi làm
- **Nguồn**: nguồn P: `docs/ai-log.md`; bảng L1–L21 của qa-reviewer; nguồn P: `docs/audit-test-fail-l18.md`

## Quy ước

- Cùng quy ước với [lessons-learned-core.md](lessons-learned-core.md) mục "Quy ước".
- Dòng **Quy tắc liên quan** trích quy tắc bằng mã (`C-nn` ở `rules-core.md`, `PW-nn` ở [rules-web-api-playwright.md](rules-web-api-playwright.md)); quy tắc chưa có mã thì trích như lời dặn: "luật vận hành n", "chuẩn tài liệu mục n"; "chưa" là bài học chưa thành quy tắc. (soát PM v0.1 SP-08)

## 1. Tổng hợp

| Mã | Ngày | Việc | AI đóng góp | Sai sót / rủi ro phát hiện | Kiểm soát của người | Lần sau soi chỗ nào |
|---|---|---|---|---|---|---|
| LPW-01 | 2026-11-24 | Script hướng dẫn agent | Viết hướng dẫn cho agent `script-gen` | Hướng dẫn gọi `npx tsc` khi dự án **chưa cài TypeScript** | Phát hiện khi chạy thử, sửa hướng dẫn | Lệnh trong hướng dẫn agent: đã chạy thử chưa, công cụ đã cài chưa (C-01) |
| LPW-02 | 2026-11-24 | Khám phá web (Bài 2) | Khám phá SauceDemo bằng trình duyệt, khoảng 20 tình huống | Lần đầu **báo nhầm 3 user không đăng nhập được** (script-issue) | Chạy lại với phiên sạch, xác nhận không phải bug | Báo bug khi khám phá: mỗi tình huống một phiên sạch, chờ theo điều kiện; nghi script của mình trước |
| LPW-03 | 2026-11-24 | Seed test | – | Test seed mặc định **rỗng nhưng vẫn pass**, làm CI xanh giả | Đổi thành smoke check, **chứng minh test fail được** khi đổi URL sai | Test mới, test seed: cố tình làm sai một lần, phải đỏ (C-02) |
| LPW-04 | 2026-11-24 | Chạy evidence trên Windows | Viết script chạy evidence | Lệnh có `-g "A\|B"` bị cmd cắt ở dấu `\|`, **0 test chạy** mà vẫn tạo mục lục | Đối chiếu số test đã chạy; script gọi Playwright không qua shell | Mỗi lần chạy: số test đã chạy bằng số dự kiến (C-04); script gọi công cụ không qua shell |
| LPW-05 | 2026-11-25 | Code test SD-102 | Viết Page Object + 45 test | Test **chỉ chờ URL**: trên CI bấm Back khi trang chưa đổi (TC-043 fail), test đọc nhầm nút của trang cũ mà vẫn pass (TC-022) | Tái hiện bằng CPU giả lập chậm; Page Object tự chờ phần tử riêng của trang đích | L2: Mọi chỗ đổi trang: chờ phần tử chỉ trang đích mới có; ngưỡng chờ áp cho mọi bước · L3: Mốc chờ phải là phần tử riêng của trang (`inventory-list`, `cart-list`…) |
| LPW-06 | 2026-11-25 | Test bug đã biết (`test.fail()`) | – | `test.fail()` tính **mọi lỗi** là "fail như mong đợi": test hết giờ (TC-024), lỗi biến chưa khai báo (TC-025), ảnh evidence treo 120 giây (TC-018) đều bị che | Đọc từng dòng lỗi; thêm `typecheck`, cảnh báo tự động trong `test:run` và evidence (đã thử bằng lỗi cố tình) | L4: Đọc từng lỗi; lỗi hết giờ / code test là script-issue; ước lượng thời gian chạy · L5: `npm run typecheck` phải sạch |
| LPW-07 | 2026-11-25 | Lưu thêm dữ liệu vào kết quả chạy | Thêm `annotations` vào run JSON | Playwright tự gắn **đường dẫn máy** (`location.file`) vào mỗi annotation, suýt bị commit | Quét thông tin cá nhân trước khi commit; script chỉ giữ trường cần, thay đường dẫn repo bằng `<repo>` | Trường mới lưu từ công cụ ngoài: có đường dẫn máy, tên máy không; quét trước commit (C-39) |
| LPW-08 | 2026-11-25 | Test BUG-01 (SD-101 TC-028) | Viết assertion kiểm ô bị đánh dấu lỗi | Kiểm class `input_error`, class này **luôn có sẵn** trên ô nhập: bước kiểm ô lỗi luôn đúng, bước kiểm ô không lỗi luôn sai, test fail "đúng như dự kiến" vì lý do sai suốt từ Bài 4 | qa-reviewer phát hiện khi review test case SD-103; người dùng cho sửa; đổi sang class `error` + đếm icon, thêm bước đối chứng, bài học L15 | Trước khi dùng class / thuộc tính làm oracle: so **trước và sau** khi xảy ra lỗi; test có bước đối chứng "chưa lỗi thì không có dấu hiệu" |
| LPW-09 | không ghi (SD-103) | Thử luồng đặt đơn SD-103 | – | Thao tác tạo / gửi (Finish, Submit) chỉ thử một lần, một tab (SD-103: 2 tab đặt được 2 đơn) | (không ghi) | Với mọi thao tác tạo dữ liệu: thử **2 tab**, **Back rồi gửi lại**, **bấm 2 lần**, gửi sau khi dữ liệu nguồn đã đổi |
| LPW-10 | không ghi (SD-103) | Oracle "0 lỗi" của SD-103 TC-048 | – | TC dương tính đi **qua trang của feature khác** đặt oracle "0 lỗi suốt test" mà không đối chiếu bug đã biết của trang đó (SD-103 TC-048: `error_user` mở trang chi tiết dính BUG-21 của SD-102; lọt qua test-design, test-impl và 2 lần review, tới lúc chạy mới lộ) | (không ghi) | TC đi qua trang của feature khác: liệt kê bug đã biết của trang đó (`known-issues.md` / `defects.md` feature gốc) **theo từng tài khoản**; oracle lỗi console / mạng chỉ tính trên trang của feature đang test, lỗi ở trang kia ghi tham khảo |
| LPW-11 | không ghi (RB-102) | Khám phá API RB-102 (BUG-51) | – | Trên hệ thống **dùng chung** (API công khai), thử trường định danh (`bookingid` trong body…) với booking của người khác: lỗi của web làm hỏng dữ liệu người khác (RB-102 BUG-51: test-design lỡ tạo bản ghi trùng id 1) | (không ghi) | Mọi thử nghiệm có thể ghi / xóa: chỉ dùng đối tượng **mình tạo**, kiểm chủ sở hữu ngay trước request, dọn sạch sau đó; dữ liệu có thể bị đặt lại giữa chừng nên kiểm lại chủ sở hữu, không dựa vào id cũ |
| LPW-12 | 2026-11-27 | Script test API RB-102 (TC-023, BUG-58) | Viết biến thể "body rỗng" bằng `data: ''` | Playwright đổi thành chuỗi JSON `""` (**2 byte**), không phải body rỗng thật: test bỏ lọt BUG-58 biến thể 4; AI còn đề xuất "cập nhật known-issues: biến thể 4 nay là 400", **sai** | qa-reviewer thử trên API thật cả 0 byte và `""`; sửa thành `Buffer.alloc(0)`, giữ nguyên BUG-58; reviewer đề xuất (E1) đưa quy tắc kiểm request **thật sự gửi đi** vào checklist khám phá | Test API: header và độ dài body thật sự gửi đi, không tin tham số truyền vào |
| LPW-13 | không ghi (RB-101); rà soát 2026-11-29 | Test bug đã biết có phần đang đúng (RB-101 review-test-impl D1) | – | (Biến thể web hợp lệ: assertion phần đúng mang `CORRECT` "(dự kiến đúng)" + `gateThenFail()` ở cuối test, `tests/utils/known-bug.ts`: cổng chỉ lọc lỗi `CORRECT`, không phải `toHaveLength(0)`) `test.fail()` gọi **ở đâu trong test cũng đánh dấu cả test** là "dự kiến fail": lỗi `expect.soft` của phần **đang đúng** ghi trước đó (vd đăng nhập sai mà được cấp token) cũng thành "fail như dự kiến", test xanh (RB-101 review-test-impl D1) | (không ghi) | Test bug có phần kiểm đang đúng: gửi mọi biến thể → `expect.soft` phần đang đúng → **cổng cứng** `expect(test.info().errors).toHaveLength(0)` → `test.fail()` → `expect.soft` phần bug. Hoặc tách phần đang đúng thành TC dương tính riêng |
| LPW-14 | 2026-11-27 → 28 | Ước lượng request RB-102 | Ước lượng ~864 request (cả `@full`), ~778 mặc định | Chạy thử script-gen thực tế **1015** request (+17 %, ngoài biên ±15 %): dọn dẹp lấy token mới cho **từng** booking (157 booking), TC tốn request chưa gắn `@full` | qa-reviewer (D1, B2); dùng chung 1 token cho cả lượt dọn, tag `@full` cho TC-013, TC-067 và mặc định bỏ nhóm này; đo lại lần chính thức: 977 (cả `@full`), ~889 mặc định | Ước lượng số request: đo lại sau lần chạy đầu, có biên sai số, tính cả dọn dẹp |
| LPW-15 | 2026-11-29 | `defects.md` RB-101 và file tái hiện | Tạo file bằng công cụ trên Windows | Lưu **CRLF** (197 / 344 dòng), `build-rtm.mjs` tách theo `\n` nên đọc **0/4** trạng thái bug mà không báo lỗi (RB-102: 20/20) | qa-reviewer phát hiện; đổi sang LF; thêm `npm run check:docs` (8 kiểm tra tự động, chạy trước khi nộp review), bài học L20 | Chạy `npm run check:docs` trước khi nộp và trước khi review |

## 2. Chi tiết

### LPW-01. AI dùng công cụ chưa được cài

- **Chuyện xảy ra**: hướng dẫn của `script-gen` bảo kiểm tra code bằng `npx tsc`. Dự án không cài TypeScript compiler, nên `npx` tải nhầm một package tên `tsc` đã bị bỏ, không liên quan.
- **Xử lý**: đổi sang `npx playwright test --list`, lệnh này tự biên dịch TypeScript.
- **Bài học**: AI hay giả định môi trường có sẵn công cụ. Luôn **chạy thử** hướng dẫn AI viết ra.
- **Quy tắc liên quan**: C-01
- **Nguồn**: P ai-log #2

### LPW-02. Báo nhầm bug khi khám phá

- **Chuyện xảy ra**: script khám phá dùng **chung một phiên trình duyệt** cho mọi tình huống và chờ cố định 300 ms. Kết quả: `performance_glitch_user`, `error_user`, `visual_user` "không đăng nhập được", và thông báo lỗi cũ dính sang bước sau.
- **Kiểm chứng**: chạy lại, mỗi tình huống một phiên sạch, chờ theo điều kiện (URL đổi hoặc lỗi hiện ra). Cả 5 user đều đăng nhập được. `performance_glitch_user` chỉ chậm (khoảng 5,1 giây).
- **Phân loại**: `script-issue` (false positive), **không** phải bug của web.
- **Bài học**: test phải độc lập (lời dặn số 7). Trước khi báo bug, nghi script của mình trước.
- **Quy tắc liên quan**: lời dặn 7; PW-09
- **Nguồn**: P ai-log #4

### LPW-03. Test xanh mà không kiểm tra gì

- **Chuyện xảy ra**: `tests/seed.spec.ts` do Playwright tạo sẵn không có bước nào nhưng vẫn **pass**, nên CI xanh mà không test gì.
- **Xử lý**: đổi thành smoke check (mở trang, kiểm tra tiêu đề và nút Login). Chạy với `BASE_URL=https://example.com` thì test **fail đúng như mong đợi**.
- **Bài học**: lời dặn số 4: test không thể fail là test vô dụng.
- **Quy tắc liên quan**: C-02
- **Nguồn**: P ai-log #5

### LPW-04. Lệnh chạy evidence không chạy test nào mà không ai để ý

- **Chuyện xảy ra**: `npm run test:evidence -- -g "TC-028|TC-033"` trên Windows bị cmd cắt ở dấu `|` (hiểu là "nối lệnh"), nên **0 test chạy**. Script vẫn tạo lại mục lục evidence như bình thường, AI chỉ đọc vài dòng cuối nên suýt báo "đã chụp lại xong".
- **Nguyên nhân gốc**: script gọi `npx` qua shell (`shell: true`). Ký tự đặc biệt `| & < > ^` bị shell xử lý trước khi tới Playwright.
- **Xử lý**: gọi thẳng Playwright bằng Node, **không qua shell**, nên tham số đi nguyên vẹn trên mọi hệ điều hành. Thêm cảnh báo khi exit code khác 0 (có test fail hoặc không có test nào chạy).
- **Bài học**: sau mỗi lần chạy, **đối chiếu số test đã chạy với số dự kiến** (chọn 2 TC thì phải thấy "2 passed"). Không thấy dòng đó thì chưa được kết luận gì.
- **Quy tắc liên quan**: C-04; PW-10
- **Nguồn**: P ai-log #7

### LPW-05. Test chỉ chờ URL, đọc nhầm trang cũ

- **Chuyện xảy ra**: SD-102 TC-043 pass trên máy nhưng fail cả 3 lần trên CI. Ảnh lúc fail cho thấy trang giỏ vẫn còn, menu còn mở. qa-reviewer tìm thêm: TC-022 sau khi bấm "Back to products" đọc nút Add/Remove **của trang chi tiết** (trang cũ còn trên màn hình), nên test pass mà không kiểm được gì.
- **Nguyên nhân gốc**: SauceDemo đổi trang phía trình duyệt: URL đổi trước, trang mới hiện sau một chút. Test chỉ chờ URL. Thêm nữa `data-test="inventory-item"` có ở **cả 3 trang**, nên dùng nó làm mốc thì trang nào cũng "đúng".
- **Kiểm chứng**: giả lập CPU chậm 8 lần: không chờ trang đích thì 5/10 lần lỗi, có chờ thì 0/10.
- **Xử lý**: mọi method đổi trang trong Page Object tự chờ phần tử **chỉ trang đích mới có** (`cart-list`, `inventory-list`, nút Login). Quy tắc ghi vào `script-gen.md`, `CLAUDE.md`, `qa-reviewer.md`. Cũng sửa SD-101 TC-006: ngưỡng chờ 10 giây áp cho cả bước chờ tiêu đề, không chỉ bước chờ URL.
- **Bài học**: "pass trên máy mình" chưa đủ. Test có chuyển trang phải chạy lặp nhiều lần, và tự hỏi "nếu web sai thì test này có đỏ không?".
- **Lỗi đã lọt (L2 của qa-reviewer)**: Test chỉ chờ URL, bấm Back khi trang đăng nhập chưa hiện → chập chờn trên CI (SD-102 TC-043, SD-101 TC-006)
- **Lỗi đã lọt (L3 của qa-reviewer)**: `inventory-item` có ở cả 3 trang của SauceDemo → test đọc nhầm trang cũ mà vẫn pass (SD-102 TC-022)
- **Quy tắc liên quan**: PW-03
- **Nguồn**: P ai-log #9; P qa-reviewer L2, L3

### LPW-06. `test.fail()` che lỗi của chính code test

- **Chuyện xảy ra**: test bug đã biết được đánh dấu `test.fail()`. Playwright coi **mọi** lỗi là "fail như mong đợi", kể cả lỗi của code test. Ba lần bị che: TC-024 hết giờ nên 5/12 biến thể chưa từng chạy; sau khi sửa, một biến bị xóa sót gây `ReferenceError` ở TC-025; khi chụp evidence, TC-018 chờ khoanh đỏ một nút không tồn tại tới hết 120 giây, chỉ chụp được 1/12 ảnh.
- **Phát hiện**: đọc **từng dòng lỗi** trong kết quả chạy, không chỉ con số "16 bug fail như dự kiến".
- **Xử lý**: cài TypeScript, thêm `npm run typecheck` (cả trên CI); `test:run` và chế độ evidence tự cảnh báo khi test bug đã biết có lỗi giống lỗi code test (đã thử bằng cách cố tình gây lỗi); evidence chờ phần tử cần khoanh tối đa 1 giây. Sửa lại ghi chú ở #2: nay dự án đã cài TypeScript nên `npx tsc` dùng được.
- **Bài học**: con số tổng có thể đúng mà lý do sai. Với test bug đã biết, phải đọc **lỗi nằm ở đâu**.
- **Lỗi đã lọt (L4 của qa-reviewer)**: Test "bug đã biết" hết giờ giữa chừng, bị tính là "fail như mong đợi", 5/12 biến thể không được kiểm (SD-102 TC-024)
- **Lỗi đã lọt (L5 của qa-reviewer)**: Biến chưa khai báo chỉ lộ khi chạy, bị tính nhầm là bug (SD-102 TC-025)
- **Quy tắc liên quan**: PW-19, PW-04
- **Nguồn**: P ai-log #10; P qa-reviewer L4, L5

### LPW-07. Dữ liệu mới kéo theo đường dẫn máy

- **Chuyện xảy ra**: để triage trích được giá trị thật (Expected / Received) và thời gian BUG-17, AI cho `run-tests.mjs` lưu thêm `annotations`. Playwright tự thêm `location.file` vào mỗi annotation: đường dẫn tuyệt đối trên máy đang chạy, có cả tên người dùng của máy.
- **Phát hiện**: bước quét thông tin cá nhân trước khi commit (36 chỗ trong 1 file kết quả).
- **Xử lý**: script chỉ giữ `type` và `description`, thay đường dẫn repo trong nội dung lỗi bằng `<repo>`; làm sạch file kết quả đã tạo.
- **Bài học**: mỗi khi lưu **thêm trường** từ công cụ bên ngoài, giả định nó có thể chứa thông tin máy. Chỉ giữ trường cần, và luôn quét trước khi commit.
- **Quy tắc liên quan**: C-39, C-42
- **Nguồn**: P ai-log #11

### LPW-08. Oracle luôn đúng / luôn sai mà không ai thấy

- **Chuyện xảy ra**:
   - Từ Bài 4, TC-028 (BUG-01) kiểm ô bị đánh dấu lỗi bằng class `input_error`.
   - Thực tế ô nhập của SauceDemo **luôn** có class này, kể cả khi chưa lỗi; trạng thái lỗi thêm class `error` và icon ✕.
   - Vì vậy bước "ô thiếu bị đánh dấu" luôn đúng (vô nghĩa), bước "ô đã nhập không bị đánh dấu" luôn sai: test fail đúng như dự kiến nhưng **vì lý do sai**, và sẽ fail mãi kể cả khi bug được sửa.
   - Cả bug report, triage, ảnh tái hiện và ví dụ trong `script-gen.md` đều ghi theo.

- **Phát hiện**: qa-reviewer khi review test case SD-103 (cùng kiểu form) so class **trước và sau** khi bấm.
- **Xử lý**: TC-028 kiểm class `error` (nguyên từ) + số icon ✕, có bước đối chứng "trước khi bấm: không ô nào bị đánh dấu"; sửa tài liệu SD-101 và ví dụ trong agent; bài học L15. BUG-01 vẫn là bug thật.
- **Bài học**: assertion fail chưa chắc đã đúng. Oracle phải được chứng minh là **phân biệt được** đúng / sai (có trường hợp đối chứng), nhất là với test `test.fail()`.
- **Lỗi đã lọt (L15 của qa-reviewer)**: Kiểm trạng thái bằng một class / thuộc tính mà phần tử **luôn có sẵn** (SD-101 TC-028 kiểm `input_error`; ô nào cũng có từ đầu) → bước kiểm luôn đúng hoặc luôn sai, bug đã sửa vẫn fail
- **Quy tắc liên quan**: C-11, C-02
- **Nguồn**: P ai-log #14; P qa-reviewer L15

### LPW-09. Thao tác tạo, gửi chỉ thử một lần, một tab

- **Lỗi đã lọt (L14 của qa-reviewer)**: Thao tác tạo / gửi (Finish, Submit) chỉ thử một lần, một tab (SD-103: 2 tab đặt được 2 đơn)
- **Quy tắc liên quan**: PW-14
- **Nguồn**: P qa-reviewer L14

### LPW-10. TC đi qua trang của feature khác mà không đối chiếu bug đã biết của trang đó

- **Lỗi đã lọt (L16 của qa-reviewer)**: TC dương tính đi **qua trang của feature khác** đặt oracle "0 lỗi suốt test" mà không đối chiếu bug đã biết của trang đó (SD-103 TC-048: `error_user` mở trang chi tiết dính BUG-21 của SD-102; lọt qua test-design, test-impl và 2 lần review, tới lúc chạy mới lộ)
- **Quy tắc liên quan**: PW-15
- **Nguồn**: P qa-reviewer L16

### LPW-11. Thử trường định danh trên dữ liệu của người khác ở hệ thống dùng chung

- **Lỗi đã lọt (L17 của qa-reviewer)**: Trên hệ thống **dùng chung** (API công khai), thử trường định danh (`bookingid` trong body…) với booking của người khác: lỗi của web làm hỏng dữ liệu người khác (RB-102 BUG-51: test-design lỡ tạo bản ghi trùng id 1)
- **Quy tắc liên quan**: PW-23
- **Nguồn**: P qa-reviewer L17

### LPW-12. "Body rỗng" mà thư viện tự đổi thành 2 byte

- **Chuyện xảy ra**:
   - TC-023 biến thể 4 (BUG-58: `POST /booking` với `Content-Type: application/json` và body rỗng trả 500 thay vì 400) được script-gen viết bằng `data: ''`.
   - Playwright đổi `''` thành chuỗi JSON `""` (2 byte), server trả 400: test pass và AI đề xuất "biến thể 4 nay là 400, cập nhật known-issues".
   - Công cụ khám phá thủ công cũng tự thêm `Accept: */*` nên hiện trạng ghi ở O-02, O-08 lệch khi gửi request thật sự không có header.

- **Phát hiện**: qa-reviewer thử trực tiếp trên API thật bằng `node:https`: body 0 byte vẫn 500, body `""` mới 400 (`reviews/review-script-gen.md` A1, E1).
- **Xử lý**: `restful-booker-booking-api.spec.ts:903-904` gửi `Buffer.alloc(0)`; `rb-client.ts:232` đổi `data === ''` thành buffer rỗng; BUG-58 giữ nguyên. Cùng đợt phát hiện BUG-60 (không gửi `Accept` trả 418 / 500), viết request thô trên socket cho BUG-58, BUG-60.
- **Bài học**: assertion của test API chỉ có nghĩa khi request **đúng là thứ định thử**. Kiểm header và độ dài body thật sự gửi đi, không tin tham số truyền vào (bài học L15).
- **Quy tắc liên quan**: C-11; PW-13
- **Nguồn**: P ai-log #17

### LPW-13. `test.fail()` che lỗi của phần đang đúng

- **Lỗi đã lọt (L18 của qa-reviewer)**: `test.fail()` gọi **ở đâu trong test cũng đánh dấu cả test** là "dự kiến fail": lỗi `expect.soft` của phần **đang đúng** ghi trước đó (vd đăng nhập sai mà được cấp token) cũng thành "fail như dự kiến", test xanh (RB-101 review-test-impl D1)
  - Biến thể web hợp lệ: assertion phần đúng mang `CORRECT` "(dự kiến đúng)" + `gateThenFail()` ở cuối test, `tests/utils/known-bug.ts`: cổng chỉ lọc lỗi `CORRECT`, không phải `toHaveLength(0)`.
- **Rà soát sau đó** (đồ án mẫu, `docs/audit-test-fail-l18.md`, 2026-11-29): 41 lời gọi `test.fail()` ở 3 spec web viết trước L18; A (an toàn) 9 · B (rủi ro che lỗi) 10 · C (rủi ro cao) 22; top 3 sửa 2026-11-30 bằng một hàm cổng dùng chung, còn 18 C.
- **Mẫu 5 bước đã dùng ở spec API**:
  1. gửi / chạy mọi biến thể;
  2. `expect.soft` phần đang đúng;
  3. **cổng cứng** `expect(test.info().errors…).toEqual([])`;
  4. **sau đó** mới `test.fail()`;
  5. `expect.soft` phần bug.
- **Đã kiểm trong mã nguồn Playwright 1.65.1**: `test.fail()` gọi giữa test có hiệu lực cho **cả test**; kết quả chấm lúc test kết thúc, nên lỗi `expect.soft` ghi **trước** `test.fail()` cũng thành "expected"; `expect` cứng ném lỗi **trước** `test.fail()` thì đỏ thật, đây là lý do cổng cứng có tác dụng.
- **Quy tắc liên quan**: PW-18
- **Nguồn**: P qa-reviewer L18; nguồn P: `docs/audit-test-fail-l18.md` mục 1, 2, 4

### LPW-14. Ước lượng số request thấp hơn thực tế

- **Chuyện xảy ra**: ước lượng RB-102 là ~864 request cho cả `@full` (~778 mặc định). Lần chạy thử của script-gen: **1015** request (+17 %, ngoài biên ±15 %). Nguyên nhân chính: `cleanupTracked` lấy token mới cho mỗi booking (157 booking trong sổ, khoảng 157 `POST /auth` thêm) trong khi bảng ước lượng chỉ tính 2 request mỗi booking.
- **Phát hiện**: qa-reviewer cộng annotation `requests` theo từng `describe` (`reviews/review-script-gen.md` D1).
- **Xử lý**: dùng chung 1 token cho cả lượt dọn (`rb-run.ts`); tag `@full` cho TC-013 và TC-067, mặc định bỏ nhóm này; đo lại: lần chính thức `run-20261128-052139` là 962 request + 15 teardown = 977 (cả `@full`), khoảng 889 mặc định, đã ghi vào bảng "Ước lượng số request" của `test-data.md`.
- **Bài học**: trên server dùng chung, số request là tài nguyên của người khác. Ước lượng phải được đo lại sau lần chạy đầu và có biên sai số; dọn dẹp cũng tốn request.
- **Quy tắc liên quan**: PW-24
- **Nguồn**: P ai-log #20

### LPW-15. File CRLF làm RTM đọc thiếu mà không báo lỗi

- **Chuyện xảy ra**: `qa-runs/restful-booker-auth-api/defects.md` (197 dòng) và `tests/repro/restful-booker-auth-api.repro.ts` (344 dòng) lưu CRLF, trong khi mọi file khác của 2 feature là LF (`.gitattributes`: `* text=auto eol=lf`). `build-rtm.mjs` tách dòng theo `\n` rồi so `| ([^|]+) |$`: dòng tổng hợp kết thúc bằng `\r` nên **0/4** bug được đọc trạng thái, RTM không báo lỗi.
- **Phát hiện**: qa-reviewer (`reviews/review-defects.md` D1), nhờ đối chiếu RTM của 2 feature (RB-102 đọc 20/20).
- **Xử lý**: đổi sang LF; thêm `scripts/check-docs.mjs` (`npm run check:docs`: CRLF, link, cột CSV, TC id, AC, BUG id, đọc trạng thái bug theo đúng luật của `build-rtm.mjs`, riêng tư) để agent chạy **trước** khi nộp review (một lượt review tốn khoảng 150–350 nghìn token); bài học L20.
- **Bài học**: công cụ tổng hợp im lặng bỏ qua dữ liệu đọc không được là dạng lỗi nguy hiểm nhất. Máy kiểm trước (thứ đo được), người soát sau (thứ cần phán đoán).
- **Lỗi đã lọt (L20 (phần 1) của qa-reviewer)**: File mới lưu **CRLF** làm RTM đọc 0/4 trạng thái bug (RB-101 `defects.md`)
- **Quy tắc liên quan**: chưa có mã; luật vận hành 2 (máy kiểm trước, người soát sau, `pipeline-principles-core.md` mục 2); chuẩn tài liệu mục 12 (file LF; Bắt buộc từ lần lặp dưới đây)
- **Lặp lại**: đồ án thứ hai (nguồn B ai-log #4, 2026-12-08): sửa hàng loạt tài liệu bằng `write_text` của Python trên Windows, file chuyển sang CRLF mà không báo; xử lý: thêm `.gitattributes` (`eol=lf`) và kiểm CRLF trong máy kiểm tài liệu. Sự cố không dùng Playwright nên bài học đúng cho mọi topic; mã giữ ở đây (một sự cố một mã), core trỏ từ `doc-standard-core.md` mục 12.
- **Nguồn**: P ai-log #19; P qa-reviewer L20 (phần 1); B ai-log #4

## Nguồn

- Mục 1, 2: nguồn P: `docs/ai-log.md` (commit `867d71c`) phần "Tổng hợp" và "Chi tiết", nguyên văn; nguồn P: `.claude/agents/qa-reviewer.md` mục 8 (bảng L1–L21), nguyên văn trong dòng "Lỗi đã lọt" và cột "Lần sau soi chỗ nào".
- Dòng **Lặp lại** của LPW-15: nguồn B: `docs/ai-log.md` #4 (commit `bbdc77a`), viết gọn (đề xuất QA v0.2 K-10, G-08).
- Cột "Lần sau soi chỗ nào" của mục không có dòng L: rút từ dòng "Bài học" hoặc "Xử lý" của cùng mục ai-log, trỏ mã quy tắc.
- LPW-13: thêm tóm tắt nguồn P: `docs/audit-test-fail-l18.md` mục 1, 2, 4 (số liệu và mẫu 5 bước giữ nguyên văn).
- Gộp cặp ai-log và L: #9 với L2, L3; #10 với L4, L5; #14 với L15; #19 với L20 (phần CRLF). Bảng đầy đủ ở [sources-core.md](sources-core.md) mục 2.
