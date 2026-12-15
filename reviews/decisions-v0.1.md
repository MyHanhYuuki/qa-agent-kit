# Quyết định chủ kit cho đợt hợp nhất v0.1 (bản lưu)

Bản lưu nguyên văn 23 quyết định của chủ kit cho đợt hợp nhất v0.1; kit trích chúng bằng "quyết định chủ kit n".

- **Ngày chốt**: 2026-12-11, 2026-12-12 (quyết định 22)
- **Tóm tắt trong kit**: `core/sources-core.md` mục 6 (đi theo bản copy)
- **Đổi khi lưu**: tên file, tên đồ án riêng thành mô tả, ký hiệu mức thành chữ
- **Chỉ ở kit**: không copy sang đồ án

## Bản gốc: Quyết định của chủ kit cho đợt hợp nhất v0.1

Các quyết định chủ kit đã chốt ngày 2026-12-11; người viết theo file này khi nó khác `guide-merge-v0.1-pm.md` hoặc `guide-merge-v0.1-qa.md`.

- **Mốc**: commit `ccf6531` (bản gom nguyên văn) trong repo qa-agent-kit
- **Hướng dẫn**: `guide-merge-v0.1-pm.md` (cấu trúc, quản trị, mục cuối có các quyết định bổ sung), `guide-merge-v0.1-qa.md` (quy trình kiểm thử, phát hiện), `additions-v0.1.md` (41 đề xuất)

## Quyết định

1. **Cách viết**: không viết lại câu chữ của nguồn đã chạy thật; hợp nhất các nguồn hài hòa, đủ ý, chuyên nghiệp; khi phân vân thì giữ nội dung thay vì cắt, vì nội dung đã chạy thật mất đi khó khôi phục; không lặp ý.
2. **Thứ tự ưu tiên khi trùng / trái nhau**: P playwright-ai-qa-portfolio → L learn-ai-automation-test → O nguồn uy tín khác. Câu chữ đã dùng thật của P giữ nguyên văn tối đa.
3. **Repo L**: được dùng toàn bộ, kể cả thư mục gốc, và trích nguyên văn (repo của chủ kit).
4. **Tài liệu tham khảo không có giấy phép**: chỉ lấy ý, viết lại bằng lời của kit.
5. **Hệ mã**: `C-` (quy tắc core), `PW-` (quy tắc topic e2e-api-playwright), `LC-` / `LPW-` (bài học), `CK-<bước>` (checklist). Mã gốc (R1–R31, lời dặn n, ai-log #n, L-n của qa-reviewer) ghi ở dòng Nguồn của từng khối. Không đổi số, không dùng lại số.
6. **Đề xuất bổ sung**: theo kết luận của QA (`guide-merge-v0.1-qa.md` mục 7: Nhận + Sửa, khoảng 39 mục). Mục chưa kiểm chứng gắn hiệu lực "Khuyến nghị", không phải "Bắt buộc". Mục hoãn / bác ghi vào `BACKLOG.md`.
7. **Tên agent gắn công cụ**: đổi ngay `script-gen` → `script-gen-playwright`, `executor` → `executor-playwright`, `healer` → `healer-playwright` (đổi `name:`, tên file và mọi chỗ gọi tên; thân bài giữ nguyên văn P). Agent không gắn công cụ giữ tên.
8. **Mức phát hiện của review**: đổi ký hiệu sang chữ ngay ở v0.1: ký hiệu tròn đỏ → **Nghiêm trọng**, ký hiệu tròn cam → **Lớn**, ký hiệu tròn vàng → **Nhỏ**, ký hiệu dấu hỏi → **Nghi ngờ**; ✅ đi cặp với dấu hỏi → "Đã kiểm chứng". Severity của bug (Critical / High / Medium / Low) giữ nguyên. Chi tiết: `guide-merge-v0.1-pm.md` mục "Quyết định mức phát hiện" và "Giải thích mức và luật chạy chính thức".
9. **Luật lượt review 2**: chỉ chạy khi lượt 1 còn Nghiêm trọng hoặc Lớn; chỉ còn Nhỏ hoặc Nghi ngờ thì orchestrator tự kiểm.
10. **Luật trước lần chạy chính thức** (sau review script-gen), nguyên văn: "Còn Nghiêm trọng hoặc Lớn: sửa xong, qa-reviewer kiểm lại phần đã sửa, rồi mới chạy chính thức. Còn Nghi ngờ: kiểm trước bằng lần chạy thử không ghi vào `qa-runs/` (`npx playwright test -g`), rồi xếp lại thành mức thật và áp luật theo mức đó. Chỉ còn Nhỏ: được chạy chính thức, ghi vào bảng 'Xử lý sau review' để sửa sau." Nghi ngờ không kiểm nhanh được mà liên quan oracle, `test.fail()` hay số test đã chạy thì coi như Lớn.
11. **Bug bị bác ở HITL #3 vì expected viết sai** (không phải bug, không phải lỗi script): chuyển về `test-impl` sửa expected của TC → người dùng duyệt lại riêng TC đó (HITL #2 thu nhỏ) → `script-gen-playwright` sửa code → chạy lại. Healer vẫn không được sửa expected.
12. **File sơ đồ HTML**: BỎ khỏi v0.1 (PM chọn a); Mermaid trong md là nguồn chuẩn duy nhất; BACKLOG "Sinh HTML từ Mermaid của md bằng script".
13. **Ký hiệu trong tài liệu**: không emoji trang trí; mức phát hiện viết bằng chữ.
14. **Agent mới**: v0.1 giữ 7 agent; project-manager, approval-advisor hoãn (BACKLOG).
15. **Mẫu file (template)**: theo danh sách của PM (`guide-merge-v0.1-pm.md` mục 1.2): `template-test-plan-core.md`, `template-test-completion-report-core.md`, `template-requirement-e2e-api-playwright.md`. Khuôn `q-and-a.md`, `defects.md`, `triage.md`, `test-cases.csv` giữ trong agent (một sự thật một nơi); mâu thuẫn khuôn giữa các nguồn (vd 3 khung `test-cases.csv`, `guide-merge-v0.1-qa.md`) giải bằng cách chốt MỘT khuôn trong agent tương ứng.
16. **Khi PM và QA khác nhau**: cấu trúc file, quản trị, mã, sơ đồ theo PM; nội dung quy trình kiểm thử, checklist, phát hiện theo QA; quyết định ở file này thắng cả hai.
17. **Nguyên tắc vòng đời kit (chốt 2026-12-11)**: "template có trước → làm đồ án thật → rút kinh nghiệm, sửa template". Thay cho câu "chỉ đưa vào kit thứ đã dùng thật". **Không gắn nhãn nháp / trạng thái cho topic**; mọi topic viết như bình thường. Trường Hiệu lực của từng quy tắc vẫn theo nguồn (`guide-merge-v0.1-pm.md` mục 2.4).
18. **Tên topic**: `web-api-playwright` (đổi từ `e2e-api-playwright`), `security-web-api`, `performance-k6`, `database-sql`, `mobile-appium`, `ai-chatbot-llm`. Quy ước `<đối tượng>-<công cụ>`.
19. **Nguồn của 5 topic mới, theo thứ tự**: (1) topic `web-api-playwright` đã hợp nhất và soát xong (khuôn trình bày, cấu trúc file, ý hay dùng lại được) → (2) đồ án của chủ kit (đồ án chatbot đang làm của chủ kit cho ai-chatbot-llm; P, L cho phần chung) → (3) tài liệu tham khảo cùng chủ đề (chỉ lấy ý, viết lại bằng lời của kit) → (4) nguồn uy tín (OWASP, tài liệu chính thức của công cụ, ISTQB đã kiểm trên istqb.org).
20. **Cách ghi**: PM và QA hướng dẫn trước khi viết (khuôn chung cho topic mới, dàn ý từng topic, sơ đồ cần có), rồi soát sau khi viết. Rõ ràng, đầy đủ, chuyên nghiệp, chia mục dễ đọc, dùng sơ đồ Mermaid khi giúp trực quan.
21. **Agent của topic mới**: vào kho chung như agent bình thường; agent gắn công cụ mang hậu tố công cụ. Agent của đồ án chatbot đang làm của chủ kit (project-manager, product-owner, approval-advisor, red-teamer, bot-dev…) được xét đưa vào theo hướng dẫn của PM / QA (thay quyết định 14 về phần này).
22. **README cho từng thư mục (chốt 2026-12-12)**: mỗi thư mục của kit (`agents/`, `commands/`, `core/`, `topics/`, `topics/<topic>/`, `topics/<topic>/starter/`, `tools/`, `reviews/`) có `README.md` nói rõ: mục tiêu thư mục, bảng các file (file là gì, dùng khi nào, ai đọc / ai ghi), mối liên hệ với file / thư mục khác, và sơ đồ Mermaid khi giúp hiểu (vd `agents/`: pipeline và agent nào gọi / đọc / ghi file nào; `core/`: quan hệ các file core với topic; `topics/<topic>/`: thứ tự đọc và file nào dẫn tới file nào). README thư mục CŨNG copy sang dự án khi kickoff, nhưng đổi tên để không trùng và không bị hiểu là agent: `agents/README.md` → `docs/qa-kit/readme-agents.md`, `commands/README.md` → `docs/qa-kit/readme-commands.md`, `core/README.md` → `docs/qa-kit/readme-core.md`, `topics/<topic>/README.md` → `docs/qa-kit/readme-<topic>.md`, `starter/README.md` → `docs/qa-kit/readme-starter-<topic>.md`; `tools/`, `reviews/`, `topics/README.md` chỉ ở kit. Không đặt README trong `.claude/agents/` / `.claude/commands/` của dự án. Ở dự án, `docs/qa-kit/README.md` (sinh lúc kickoff) là bản đồ: sơ đồ quan hệ file đã copy (dự án ↔ `.claude/agents` ↔ `docs/qa-kit`) và trỏ tới các `readme-*.md`. Link trong README thư mục viết sao cho đúng ở cả hai chỗ (trích tên file, không dùng đường dẫn tương đối nhiều tầng).
23. **Trần số lượt soát kit (chốt 2026-12-13)**: mỗi phiên bản kit soát tối đa 2 lượt (lượt 1 toàn bộ, lượt 2 chỉ phần đã sửa); còn Lớn sau lượt 2 thì sửa đúng chỗ và tự kiểm bằng dữ liệu mẫu, không mở lượt mới; phần còn lại vào BACKLOG. Topic mới: 1 lượt soát PM + QA, 1 lần chạy thử kickoff, 1 vòng sửa. Lỗi của code mẫu được kiểm thật khi làm đồ án thật (quyết định 17). Lượt 3 của v0.1 (đã chạy trước khi có luật) là lượt cuối.
