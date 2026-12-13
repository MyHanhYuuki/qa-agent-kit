# Việc hoãn và bác của qa-agent-kit (BACKLOG)

Danh sách đề xuất, agent, script và việc đã cân nhắc nhưng chưa đưa vào kit, mỗi mục ghi lý do, nguồn và điều kiện để nhận.

- **Phiên bản kit**: v0.1.0
- **Số mục**: 22 (`BL-01` → `BL-22`)
- **Trạng thái**: Hoãn (xét lại khi đủ điều kiện) hoặc Bác (không làm, ghi lý do để không đề xuất lại)
- **Chỉ ở kit**: file này không copy sang đồ án

## Quy ước

- Mã `BL-nn` của file này không đổi số, không dùng lại; mục đã nhận vào kit thì giữ dòng, đổi Trạng thái thành "Đã nhận ở vX.Y.Z" và ghi ở `CHANGELOG.md`.
- Cột **Mã gốc**: mã đề xuất bổ sung (`ADD-nn`, `TPL-nn`, `AGT-nn`) của đợt hợp nhất v0.1, mã quy tắc liên quan, hay số quyết định chủ kit, mã kiểm của `tools/check-kit.mjs`.
- Nguồn "PM" là hướng dẫn hợp nhất v0.1 của project-manager, "QA" là bản soát quy trình kiểm thử của qa-reviewer; khi khác nhau, quyết định chủ kit 6 và 16 chọn bên nào.
- Các đề xuất PM hoãn nhưng QA nhận (ADD-06, 08, 10–13, 18, 21, 25, 27–29, 32, 34, TPL-02, TPL-03, AGT-01 phần không thêm agent) đã vào kit theo quyết định chủ kit 6; đích từng mã ở `core/sources-core.md` mục 2.6.

## 1. Đề xuất bổ sung hoãn hoặc bác

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-01 | ADD-01 | Nhãn nguồn `CONFIRMED` / `INFERRED` / `OPEN` cho business rule trong `spec-review.md`; `[PENDING Qn]` cho TC phụ thuộc câu non-blocking; RTM tính TC `PENDING` là "Cần xem lại" | Hoãn | Đổi hợp đồng: `[PENDING Qn]` ở câu đầu `notes` va luật RTM đọc BUG id ở câu đầu; phải sửa `build-rtm.mjs`, `check-docs.mjs` cùng lúc | PM mục 7 (Hoãn); QA mục 7 (Sửa) | Hai script đã sửa và chạy thử ở một đồ án |
| BL-02 | ADD-09 | Đổi agent, prompt hay model thì chạy lại trên bộ feature chuẩn trước khi nhận | Hoãn | Cần bộ feature chuẩn và cách chấm; tốn token; là quản trị thay đổi kit | QA mục 7 (chuyển PM); PM mục 7 (Hoãn, hợp làm cổng v1.0) | Có bộ feature chuẩn và cách chấm; xét cùng cổng v1.0 (BL-20) |
| BL-03 | ADD-24; C-05 | Ghi commit SHA vào mỗi lần chạy; RTM cảnh báo khi lần chạy lệch phiên bản code (máy kiểm cho C-05) | Hoãn | Phải sửa `run-tests.mjs`, `build-rtm.mjs`; C-05 hiện kiểm bằng reviewer | PM mục 7 (Hoãn, làm ở v0.1.1 kèm thử); QA mục 7 (Nhận, Cao) | Sửa hai script, chạy thử một feature; nhận ở v0.1.1 |
| BL-04 | ADD-17; PW-30 | Tag `@mock` bắt buộc cho test có mock; RTM không tính test `@mock` là đạt | Hoãn | Đổi script RTM; PW-30 nhận phần nguyên tắc (mock chỉ cho thứ mình không kiểm soát) | PM mục 7 (Giữ một phần); QA mục 7; bàn giao cụm topic | `build-rtm.mjs` đọc tag `@mock`, có test cho luật đó |
| BL-05 | ADD-27 | RTM và máy kiểm tài liệu đọc nhãn `env-issue`, `spec-gap` của `triage.md` | Hoãn | Hai nhãn đang ở hiệu lực Khuyến nghị; chưa script nào đọc nhãn phân loại | QA mục 7 ("cập nhật triage mẫu, RTM, check-docs cùng lúc") | Một đồ án dùng hai nhãn và thấy cần đếm trong RTM |
| BL-06 | ADD-31 | Kiểm OWASP API4 (tiêu thụ tài nguyên), API6 (luồng nghiệp vụ nhạy cảm), API9 (quản lý tài sản API) | Hoãn | Cần ngân sách request lớn, không hợp máy chủ dùng chung; topic này chỉ giữ API3, API5 (PW-37) | QA mục 7 (ADD-31 Nhận, sửa) | Viết topic `security-web-api` (BL-21) |
| BL-07 | ADD-15; PW-28 | `.gitignore` của code mẫu có sẵn dòng cho file trạng thái đăng nhập (`storageState`) | Hoãn | Code mẫu chưa có `.gitignore` (đồ án tự tạo); PW-28 đã ghi file trạng thái không vào git | PM mục 7 (ADD-15) | Code mẫu có `.gitignore` riêng |
| BL-08 | TPL-04 | Bảng `quarantine.md` (test cách ly) và cột hạn dùng cho `knowledge-base/` | Hoãn | Đi cùng ADD-10, ADD-18 (đã nhận bản QA sửa, không đặt hạn cố định); quyết định chủ kit 15 không thêm mẫu ngoài danh sách | PM mục 7 (Hoãn); QA mục 7 (Sửa: chỉ thêm khi ADD-10, ADD-18 được nhận theo bản sửa) | Một đồ án dùng cách ly test (PW-31) và cần bảng theo dõi |
| BL-09 | AGT-02 | Agent `pr-qa-reviewer` soát PR từ góc nhìn QA | Bác | Topic không có PR của dev; chưa nguồn nào dùng thật; ưu tiên Thấp | PM mục 7 (Bỏ); QA mục 7 (Bác, để backlog) | Xét lại khi có topic cần soát PR của dev |

## 2. Agent

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-10 | quyết định 14, 21 | Agent `project-manager`, `approval-advisor` vào kho | Hoãn | Đang dùng ở đồ án chưa đóng, gắn với cổng và ủy quyền riêng của đồ án đó; pipeline `web-api-playwright` không có bước cần; kit vẫn dùng project-manager để soát chính kit (ngoài kho) | PM mục 4.3; quyết định chủ kit 14 | Đồ án nguồn đóng, đạt đủ 4 tiêu chí nhận agent (PM mục 4.3), hoặc PM / QA hướng dẫn nhận khi viết topic mới (quyết định chủ kit 21) |
| BL-11 | quyết định 21 | Agent `product-owner`, `bot-dev`, `red-teamer` | Hoãn | Thuộc kiểu test chatbot | PM mục 4.3; quyết định chủ kit 21 | Viết topic `ai-chatbot-llm` |
| BL-12 | AGT-01 | Agent `completion-reporter` soạn báo cáo hoàn tất | Hoãn | Chưa cần agent mới: số liệu sinh bằng script, orchestrator điền khung, qa-reviewer soát | PM mục 7 (Hoãn); QA mục 7 (Sửa) | Đồ án thứ hai cho thấy báo cáo hoàn tất tốn ngữ cảnh của orchestrator |
| BL-13 | | Agent `qa-chief`, `qa-verifier`, `qa-reporter`, `qa-reviewer-debugger` của nguồn A | Bác | Chưa chạy ở đồ án nào; vai đã có: orchestrator, qa-reviewer, tái hiện độc lập của bug-reporter | PM mục 4.3 | |
| BL-14 | check-kit K11 | Ngân sách độ dài agent: không dài hơn bản P quá 20% | Hoãn (PM soát) | Đang vượt 24–60% (healer-playwright +60%, test-impl +40%, executor-playwright và bug-reporter +37%, test-design +35%, script-gen-playwright +27%, qa-reviewer +25%, qa-orchestrator +24%) vì khối bắt buộc `## Phạm vi sử dụng`, `## Vai trò`, `## Nguồn` và nguyên tắc "thà dư hơn thiếu" | PM mục 4.1; bàn giao cụm agent; `tools/check-kit.mjs` K11 | PM quyết: chuyển phần vượt sang `rules-*` / `guide-*` và trỏ mã, hay nới ngân sách |

## 3. Script và máy kiểm

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-15 | quyết định 12 | Sinh HTML tương tác từ khối Mermaid của md bằng script | Hoãn | Bản HTML song song đã lệch bản md ở đồ án nguồn; Mermaid trong md là nguồn chuẩn duy nhất | Quyết định chủ kit 12; PM mục 5.4, "Quyết định file sơ đồ HTML" | Có script sinh; màu và hình khối lấy từ 4 `classDef` của md; `check-kit` báo lỗi khi HTML cũ hơn md |
| BL-16 | | Gỡ chi tiết đồ án mẫu khỏi code mẫu: URL mặc định của hệ thống cũ, biến `RB_*`, nhóm tag `@bad-login` / `@full`, mã TC / BUG trong chú thích, thành tùy chọn cấu hình | Hoãn | Không chỉ là chú thích: chạm giá trị mặc định và tên biến mà cấu hình, script dùng; cần chạy thử lại cả bộ | Bản gom `CHANGELOG.md` "Để sau"; PM mục 1.1; bàn giao cụm topic | Có một hệ thống thứ hai để chạy thử code mẫu sau khi gỡ |
| BL-17 | check-kit K12, K13 | Máy kiểm phủ tiêu đề mục của từng file nguồn P, L (K12 đầy đủ) và so câu nguyên văn của P (K13) chạy mặc định | Hoãn | Cần repo nguồn trên máy; K12 hiện chỉ kiểm mã gốc, K13 chỉ chạy với `--source-p` | PM mục 6.3 | Có cách tham chiếu repo nguồn không ghi đường dẫn máy vào kit |
| BL-18 | | Khung trống cho `q-and-a.md`, `defects.md`, `triage.md`, `test-cases.csv` thành file mẫu riêng | Bác | Khuôn của các file này giữ trong agent tương ứng (một sự thật một nơi) | Bản gom `CHANGELOG.md` "Để sau"; quyết định chủ kit 15; PM mục 1.2 | |
| BL-19 | | Script sinh `docs/qa-kit/README.md` và copy kit theo bảng copy | Hoãn | v0.1 copy và điền bản đồ bằng tay theo CK-KICKOFF-07; `check-kit` đã giả lập bảng copy (K4, K17) | Quyết định chủ kit 22 (bản đồ sinh lúc kickoff) | Mở đồ án thứ hai từ kit và thấy copy tay dễ sót |

## 4. Kiểm chứng và topic

| Mã | Mã gốc | Việc | Trạng thái | Lý do | Nguồn | Nhận khi |
|---|---|---|---|---|---|---|
| BL-20 | | Kiểm chứng kit: một AI mới chỉ đọc kit, mở đồ án trên hệ thống thứ hai không cần hỏi thêm ngoài phiếu setup-env | Hoãn | Là cổng của v0.2 / v1.0, không phải v0.1 | Bản gom `CHANGELOG.md` "Để sau"; PM mục 1.5, 6.4 | Có hệ thống thứ hai để thử |
| BL-21 | quyết định 18, 19 | Topic `security-web-api`, `performance-k6`, `database-sql`, `mobile-appium`, `ai-chatbot-llm` | Hoãn (v0.2) | PM, QA hướng dẫn khuôn và dàn ý trước khi viết; nguồn theo thứ tự ở quyết định chủ kit 19 | Quyết định chủ kit 18, 19, 20 | Hướng dẫn của PM, QA cho từng topic đã có |
| BL-22 | quyết định 22 | Thứ tự đọc trong khung `CLAUDE.md` của đồ án nhắc bản đồ `docs/qa-kit/README.md` và các `readme-*.md` | Hoãn (PM soát) | v0.1 chỉ sửa bảng copy của `kickoff-checklist-core.md`; mục 4 (khung `CLAUDE.md`) ngoài phạm vi đợt viết README | Bàn giao cụm điều hướng | PM / QA đồng ý thêm một dòng vào mục "Đọc trước" của khung |

## Nguồn

- Mục 1: `kit-additions.md` (41 đề xuất của đợt hợp nhất v0.1), kết luận ở PM mục 7 và QA mục 7; quyết định chủ kit 6.
- Mục 2: PM mục 4.1, 4.3; quyết định chủ kit 14, 21; số dòng agent đếm bằng `tools/check-kit.mjs` (K11).
- Mục 3, 4: quyết định chủ kit 12, 15, 18–22; bản gom `CHANGELOG.md` mục "Để sau" (commit mốc `ccf6531`); bàn giao giữa các cụm viết v0.1.
