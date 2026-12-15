# CLAUDE.md: qa-agent-kit

Repo này là bộ kit, không phải đồ án test. Đọc `AGENTS.md` trước khi làm bất cứ việc gì.

@AGENTS.md

## Khi sửa chính kit

- Tài liệu tiếng Việt, theo `core/doc-standard-core.md` (mở đầu 1 câu + 3–6 nhãn, mỗi ý một dòng, sơ đồ Mermaid theo mục 11, README thư mục theo mục 14).
- Tên file ghi rõ phạm vi: `<loại>-core.md` hoặc `<loại>-<topic>.md`; tên topic `<đối tượng>-<công cụ>`.
- Thêm, bớt, đổi tên file trong một thư mục thì sửa bảng "File" trong `README.md` của thư mục đó cùng commit.
- Soát một phiên bản kit tối đa 2 lượt: lượt 1 toàn bộ, lượt 2 chỉ phần đã sửa. Còn Lớn sau lượt 2 thì sửa đúng chỗ, tự kiểm bằng dữ liệu mẫu, không mở lượt mới; phần còn lại vào `BACKLOG.md` kèm lý do. Topic mới: 1 lượt soát PM + QA, 1 lần chạy thử kickoff, 1 vòng sửa (quyết định chủ kit 23). Luật này chỉ cho việc soát kit; luật lượt 2 trong pipeline của đồ án giữ nguyên.
- Mỗi thay đổi ghi vào `CHANGELOG.md`; đề xuất chưa nhận ghi vào `BACKLOG.md` kèm lý do và nguồn.
- Topic mới hay thay đổi lớn: chạy thử thật trước khi soát. Bản copy mới qua `kickoff-copy.mjs`, `npm ci` (hay lệnh tương đương của topic), typecheck, test đơn vị của code mẫu, smoke trên hệ thống được test chạy cục bộ; lượt soát dùng kết quả chạy thử làm bằng chứng. Máy kiểm của kit chỉ bắt lỗi hình thức; hành vi phải chứng minh bằng lần chạy.
- Thêm kiểm tra vào máy kiểm thì chứng minh nó báo lỗi bằng dữ liệu hỏng dựng tạm ngoài repo, rồi xoá dữ liệu đó.
- Hướng dẫn trước khi viết chỉ cho topic sắp viết, ngắn gọn; không soát tài liệu kế hoạch, chỉ soát nội dung kit.

## Máy kiểm trước mỗi commit

- Chạy `node tools/check-kit.mjs`; còn Lỗi thì sửa trước, không commit. Cảnh báo còn lại ghi lý do trong báo cáo của đợt sửa.
- Số liệu ghi vào `CHANGELOG.md`, nhãn "Số mục", dải mã: lấy từ `node tools/check-kit.mjs --stats`, không đếm tay.
- Sửa sơ đồ thì chạy thêm `--mermaid=<thư mục node_modules có mermaid và jsdom>`; đường dẫn đó chỉ gõ ở dòng lệnh, không ghi vào repo.

## Nguồn và mã

- Thứ tự ưu tiên khi trùng hoặc trái nhau: P → L → O; quyết định của chủ kit (K) thắng cả hai; quy tắc topic thắng quy tắc core, lý do ghi trong quy tắc topic. Chọn bên nào thì thêm một dòng vào sổ xung đột (`core/sources-core.md` mục 3).
- Nguồn P, L, B trích nguyên văn; nguồn O diễn giải, ghi mục, không chép bảng (`core/sources-core.md` mục 5).
- Tài liệu ngoài không có giấy phép rõ ràng: chỉ lấy ý, viết lại hoàn toàn bằng lời của kit, không trích dẫn, không ghi tên tác giả hay repo, không chép câu, bảng, số minh họa; nội dung đó là ý của kit (K), hiệu lực Khuyến nghị.
- Hiệu lực: Bắt buộc khi nguồn P, L hoặc K; Khuyến nghị khi chỉ có nguồn O, ý của kit chưa chạy thật hoặc đề xuất chưa chốt.
- Mã `C-`, `PW-`, `LC-`, `LPW-`, `CK-<bước>-`: không đổi số, không dùng lại số, không chèn; mã mới lấy số trống tiếp theo; quy tắc bỏ thì giữ khối với dòng **Trạng thái** "đã bỏ ở vX.Y" thay vì xoá. Mã gốc ghi ở dòng **Nguồn**.
- Một sự thật một nơi: chỗ khác trỏ bằng mã hoặc tên file + mục, không chép lại câu.

## Văn phong

- Viết cho nhiều người đọc: tiếng Việt kỹ thuật chuẩn, câu trung tính, rõ chủ ngữ; không dùng lối nói chuyện.
- Không trích lời nhắn của chủ kit hay kể lại cuộc trao đổi (không đặt lời nói trong ngoặc kép, không kể ai đã dặn gì); quyết định viết thành quy tắc kèm lý do, trích bằng số quyết định.
- Máy kiểm K24 chặn tên nguồn đã gỡ và các câu trích trò chuyện đã biết; gặp cụm mới thì thêm vào danh sách của K24.

## Ký hiệu và riêng tư

- Không emoji trang trí; mức phát hiện viết bằng chữ (Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ), không dùng ký hiệu màu. Ký hiệu có chức năng được giữ: ✅ ❌ ⚠️ trong checklist và bảng "Xử lý sau review".
- Không ghi đường dẫn máy, tên máy, email (ngoài email noreply của GitHub), tên người dùng máy hay khoá vào file của kit.
- File văn bản lưu LF; ghi bằng script thì đọc lại file sau khi ghi.

## Git

- Hỏi người dùng trước mỗi commit và push; tác giả commit là định danh đã cấu hình trong repo (email noreply của GitHub); không thêm dòng đồng tác giả.
- Message theo Conventional Commits: loại bằng tiếng Anh (`docs`, `feat`, `fix`, `chore`…), phạm vi khi rõ, mô tả bằng tiếng Việt; thân có ba phần **Trước**, **Sau**, **Vì sao**.

```text
docs(core): thêm README thư mục và khung bản đồ dự án

Trước: thư mục core không có README, đồ án không có bản đồ file đã copy.
Sau: core/README.md có bảng file, sơ đồ quan hệ; khung template-qa-kit-map-core.md.
Vì sao: quyết định chủ kit 22.
```

- Phiên bản: tag có chú thích `kit-vX.Y.Z`, chỉ thêm, không xoá hay dời tag.
