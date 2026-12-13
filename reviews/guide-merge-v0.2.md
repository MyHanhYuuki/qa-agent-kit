# Bản gộp hướng dẫn v0.2 của PM và QA (bản lưu)

Bản lưu bản gộp hai hướng dẫn đợt 7, đã sửa theo lượt soát duy nhất của project-manager.

- **Ngày**: 2026-12-13
- **Đổi khi lưu**: tên file, đường dẫn máy thành mô tả, tên thiết bị riêng thành mô tả
- **Chỉ ở kit**: không copy sang đồ án
- **Người viết bản gốc**: người giữ kit

## Bản gốc: Gộp hướng dẫn v0.2 của PM và QA (guide-merge-v0.2)

Gộp `guide-v0.2-pm.md` (1.096 dòng) và `guide-v0.2-qa.md` (1.623 dòng), viết ngày 2026-12-13. Khi hai bản nói khác nhau, chốt theo quyết định chủ kit 16:

- Cấu trúc, mã định danh, sơ đồ và kế hoạch cụm theo PM.
- Quy trình test, oracle, quy tắc và checklist theo QA.
- Quyết định của chủ kit thắng cả hai.

Bản này đã sửa theo lượt soát duy nhất của PM (`review-guide-merge-v0.2-pm.md`, PM-M-01 → PM-M-17, kết luận Cần sửa). Theo quyết định 23 không có lượt soát thứ hai; bảng đối chiếu sửa ở mục 6. Những điểm cần chủ kit quyết nằm ở mục 4. Số quy tắc trong bản này (SEC-01, K-02…) là số tạm của hai bản hướng dẫn; người viết từng cụm cấp số chính thức.

## 1. Hai bản cùng nói

| Việc | PM | QA | Chốt |
|---|---|---|---|
| Agent chung dính Playwright (BL-23) | PM-20261213-1, Nghiêm trọng | K-11: tách trước topic thứ hai | Sửa ở cụm 8-0, trước 8a |
| Cổng "được phép test đích này" | PM-20261213-2, Nghiêm trọng: HITL #0 + máy kiểm đích | K-02, SEC-01, SEC-02, PF-02, S-1 → S-9 | Quy tắc core mới "chỉ tác động hệ thống được phép". Cổng phạm vi ở security và performance; chatbot có cổng kế hoạch tấn công (không phải cổng phạm vi). Bảng cổng đầy đủ ở G-05 |
| Mã chuẩn ghi kèm năm hoặc phiên bản | K23 (máy kiểm) | K-05, SEC-11 | Luật ở `doc-standard-core.md` và máy kiểm K23 |
| Mặc định trỏ localhost | K22 | SEC-02, PF-02 | K22 |
| Không chép nhãn `flaky` và PW-21 sang chatbot | Bảng không chép | K-04: 1/N là bug, kết quả x/N kèm khoảng Wilson | Quy tắc core K-04; chatbot cấm `flaky` |
| Nhãn `flaky` ở mobile | 2.4 (e), (j): cho phép theo PW-21 | Q-13: cho phép theo PW-21 | Mobile được dùng; nguyên nhân phía thiết bị chưa loại trừ thì ghi `real-bug` x/N |
| Không dùng `LLM-` làm tiền tố | Có | Có | Tiền tố chatbot là `AI-` / `LAI-` |
| Nguồn A thêm 4–5 repo, vẫn chỉ lấy ý | PM-20261213-8 | K-01 | Thêm commit vào dòng A ở `sources-core.md` §1 |

## 2. Hai bản nói khác, đã chốt

| # | Việc | PM | QA | Chốt | Vì sao |
|---|---|---|---|---|---|
| G-01 | Tiền tố mobile | `MOB-` / `LMOB-` | `MB-` | `MOB-` | Mã định danh theo PM; 3 chữ vẫn hợp chuẩn |
| G-02 | Mã nguồn của ai-chatbot-testing | `B` | `T` (tạm) | `B` | Mã định danh theo PM; QA đổi `T` thành `B` khi chép sang |
| G-03 | Thứ tự viết | 8-0 → security → performance ∥ database → mobile → chatbot | chatbot → security → database → performance → mobile; K-11 trước topic thứ hai | Theo PM | Kế hoạch cụm theo PM. 8-0 làm K-11 trước 8a, nên ý của QA vẫn giữ. Chatbot để cuối để lấy nguồn B ở mốc mới nhất |
| G-04 | Cổng của chatbot | 2.5 (i): 7 cổng (HITL #1, HITL #2 = khoá bộ đo, chốt ngưỡng chính thức, chấm kappa, kế hoạch tấn công, HITL #3, commit) | 7.1: 3 HITL của kit + cổng kế hoạch tấn công, ánh xạ G0 → G3 của B | Theo ánh xạ QA 7.1. Thêm: chốt ngưỡng chính thức sau baseline là quyết định của người theo K-03, ghi ở phiếu HITL #3 của lần baseline, theo tiêu chí viết trước ở kế hoạch test. Chấm kappa là việc của người chấm, không phải cổng. Uỷ quyền duyệt không vào kit | Quy trình theo QA; chỗ ngưỡng chính thức là thay đổi oracle sau khoá nên phải có chỗ ghi rõ |
| G-05 | Mô hình cổng | HITL #0 cho security, performance; cổng môi trường; cổng ma trận thiết bị, nhận build của mobile | K-08: core giữ ít nhất 3 HITL, topic được thêm cổng; PF-10 pre-flight | Bảng cổng theo topic, dưới bảng này. Core: 3 HITL, topic chỉ được thêm cổng, không bỏ. Cổng của topic là Bắt buộc khi quy tắc topic tạo ra nó là Bắt buộc | Hai ý bổ sung nhau; người viết pipeline cần biết vị trí và người quyết của từng cổng |
| G-06 | Bug riêng theo thiết bị | Nhãn `device-specific` | 6.6, CK-MB-13: ghi các ô ma trận lỗi và không lỗi như biến thể C-06 | Theo QA: bỏ nhãn `device-specific`, ghi ô ma trận | Phân loại theo QA |
| G-07 | Hồi quy hiệu năng | 2.2 (f) ý 4: baseline 3 lần, kết luận theo trung vị và độ lệch; ngưỡng do người duyệt chốt | Q-11: 3 lần mỗi bản; hồi quy khi trung vị p95 tệ hơn baseline quá dải max – min và quá 10 % | 3 lần, trung vị, dải max – min theo cả hai. Con số 10 % là mặc định Khuyến nghị của QA, chưa có nguồn đo; đồ án xác nhận ở HITL #1 cùng SLO | Hai bản cùng hướng; chỉ con số 10 % chưa có nguồn |
| G-08 | Bài học chéo topic từ B | không nói | K-10: LPF-01, LPF-02, LSEC-03, LAI-15 (tóm tắt theo trí nhớ), LAI-16 (phiên đứt) vào core; ghi B vào LPW-15, LC-17 như lần lặp (CRLF, `\n`), làm quy tắc tương ứng thành Bắt buộc | Theo QA. 8-0 viết các bài học core này từ B (ghi commit lúc đọc); mã tạm thành mã `LC-` mới, không xuất hiện ở file topic. Bài học còn lại ở topic nơi xảy ra (LSEC-02 ở chatbot, LDB-02 ở database, LPF-03, LPF-04 ở performance) | Mỗi sự cố giữ một mã; bài học core phải có trước 8e |
| G-09 | Tên topic thiếu công cụ (Q-01 của QA) | Giữ tên, công cụ ghi ở `tooling-<topic>.md` | Có thể đổi tên | Giữ tên đã chốt; công cụ ghi ở `tooling-` | Chủ kit đã chốt 5 tên topic; đổi tên tốn mà không thêm gì |
| G-11 | CSDL mẫu | Pagila hoặc Chinook | Chinook trên PostgreSQL; Sakila khi cần trigger | Chinook trên PostgreSQL cho truy vấn, đối soát, migration. Pagila (bản PostgreSQL của Sakila) cho function, trigger, view nếu cụm 8c kiểm được giấy phép; không được thì Sakila trên MySQL là cấu hình tuỳ chọn ngoài starter v0.2, ghi BACKLOG | Chinook không có function, trigger; Sakila kéo thêm engine thứ hai. Giấy phép Pagila là việc đầu của 8c |
| G-12 | Đánh số bước | Mỗi topic tự đánh số; bước phụ `0b`, `4z`, `4k`, `R1` → `R3` | 2.3, 8.1: khung `[0]` → `[9]` cho mọi topic | Khung `[0]` → `[9]` là xương sống chung. Topic chỉ thêm bước phụ có hậu tố chữ (`[0b]`, `[4z]`, `[4k]`); nhánh red team đánh `[R1]` → `[R3]`; không đổi nghĩa số chính. Luật ghi ở `pipeline-principles-core.md` (8-0) | Giữ được cả hai; số bước dùng ở pipeline, lệnh, agent, tên file review và K15 |
| G-13 | Checklist qa-reviewer theo topic | `checklist-<topic>.md`; họ riêng topic có tiền tố công cụ, không trùng họ chung; `CK-CI` ở họ chung | K-11: tách cả phần riêng web của họ chung (TD, TI, DEF) và `CK-CI` sang file topic; tên `checklist-review-<topic>.md` | (a) Tên file `checklist-<topic>.md`. (b) Mục cũ chuyển sang file topic giữ nguyên mã; ngoại lệ chỉ có ở `web-api-playwright`, K6 chấp nhận mã họ chung ở file checklist của topic web. (c) Topic mới chỉ dùng họ riêng (`CK-SCOPE`, `CK-PFSG`…), không thêm mục vào họ chung. (d) `CK-CI` giữ ở họ chung; phần QA chỉ ra là riêng Playwright thì chuyển | Mục đã có mã không được đổi số (CLAUDE.md của kit); nội dung 72 mục CK mới theo QA, họ mã theo PM |

**Bảng cổng theo topic (G-05).** Cổng của người là hình thoi trong sơ đồ pipeline; luật do orchestrator áp là hình lục giác.

| Topic | Cổng | Vị trí | Người quyết | Loại |
|---|---|---|---|---|
| Mọi topic | HITL #1 hỏi đáp, #2 duyệt TC, #3 duyệt bug | như v0.1 | chủ đồ án | Cổng của người |
| security-web-api | HITL #0 RoE (phạm vi, đích, giờ, giới hạn) | trước bước `[1]` | chủ đồ án | Cổng của người |
| security-web-api | Luật đích (máy chặn host ngoài danh sách) | mọi lần chạy | orchestrator | Luật |
| performance-k6 | HITL #0 cho phép tải | lúc mở đồ án | chủ đồ án | Cổng của người |
| performance-k6 | HITL pre-flight (PF-10) | trước lần chạy đầu lớn hơn smoke | chủ đồ án | Cổng của người |
| performance-k6 | Luật đích, cổng môi trường | mọi lần chạy | orchestrator | Luật |
| mobile-appium | HITL ma trận thiết bị | bước `[0b]` | chủ đồ án | Cổng của người |
| mobile-appium | Nhận build | trước mỗi lần chạy trên build mới | người cấp build | Cổng của người |
| ai-chatbot-llm | HITL #2 = khoá bộ đo | trước lần đo đầu | chủ đồ án | Cổng của người |
| ai-chatbot-llm | Cổng kế hoạch tấn công | trước `[R2]` | chủ đồ án | Cổng của người |
| ai-chatbot-llm | Chốt ngưỡng chính thức | phiếu HITL #3 của baseline | chủ đồ án | Cổng của người (G-04) |

## 3. Việc của cụm 8-0

8-0 giữ mọi file chung, kể cả file chỉ QA đề xuất sửa. Cụm topic không sửa file chung; mỗi cụm ghi `handoff-<topic>.md` cho chủ 8-0 áp (PM 5.3).

- **Nội dung:** gói PM (mục 1.7, 1.8, 3.1 lớp công cụ, 3.2 giao thức điều phối, 3.7 sửa agent có sẵn, 3.8 khung agent mới) và QA K-01 → K-12.
- **File giữ:** `core/*` (gồm `rules-core.md`, `lessons-learned-core.md`, `glossary-core.md`, `template-test-plan-core.md`, `pipeline-principles-core.md`, `doc-standard-core.md`, `sources-core.md`, `kickoff-checklist-core.md`), 4 agent chung, `commands/`, `AGENTS.md`, `tools/check-kit.mjs`, `tools/kickoff-copy.mjs` (mới), `BACKLOG.md`, `CHANGELOG.md`, và hai file của topic web: `rules-web-api-playwright.md` (K-03 nâng PW-07 lên core: giữ khối PW-07, thêm dòng trỏ mã C mới, không xoá, không đổi số), `lessons-learned-web-api-playwright.md` (LPW-15 thêm lần lặp từ B).
- **Hiệu lực:** quy tắc core mới mặc định Khuyến nghị, trừ luật an toàn theo D-2.
- **Ước tính (chưa đo):** 8-0 khoảng 0,9–1,2 triệu token, 2 phiên. Tổng v0.2 khoảng 4,8–5,7 triệu token, 11–12,5 phiên.

## 4. Cần chủ kit quyết

| # | Câu hỏi | Phương án | Đề xuất |
|---|---|---|---|
| D-1 | Phạm vi cụm nền 8-0 trước security | Gói PM: tách phần Playwright khỏi agent chung, ghép công cụ topic lúc copy (kèm `tools/kickoff-copy.mjs`, đóng BL-19), mỗi topic một lệnh điều phối mỏng, `security-web-api` dùng `web-api-playwright` làm topic nền. Cộng QA K-01 → K-12, gồm sửa quy tắc core đã soát ở v0.1 (nâng PW-07 lên core, mở rộng C-05, C-42, thêm luật kết quả x/N, nhóm nhãn kết quả chung) | Có, cả gói (mục 3) |
| D-2 | Mức hiệu lực của quy tắc lấy từ đồ án chatbot (nguồn B, chưa đóng) | (a) PM: Bắt buộc khi dòng Nguồn trỏ được hồ sơ cổng của B (`approvals/`, `reviews/`), còn lại Khuyến nghị; nâng mức khi B đóng đợt, ghi CHANGELOG. (b) QA: nhãn mới "Bắt buộc (đề xuất)" tới khi B đóng; nhãn này chưa có trong chuẩn và máy kiểm, nên 8-0 phải định nghĩa nó và K6 phải nhận nó | (a), không thêm nhãn thứ ba. Riêng ba luật an toàn ("RoE viết và duyệt trước mọi request bảo mật", "payload chỉ từ nguồn chính thức, lành tính, ghi nguồn", "chỉ tác động hệ thống được phép, không bao giờ bên thứ ba") chốt Bắt buộc ngay bằng quyết định chủ kit (nguồn K) |
| D-3 | Agent lấy từ đồ án chatbot | (a) PM: nhận `project-manager` (chung, đã dùng thật nhiều lần ở B và để soát kit), `red-teamer-llm`, `script-gen-llm`, `executor-llm`, viết ở 8e; security lập kế hoạch tấn công bằng test-design (mô hình đe doạ, viewpoint), test-impl (TC, payload theo luật payload), executor-zap (kế hoạch quét chủ động), duyệt ở HITL #2. (b) QA: một `red-teamer` chung cho security và chatbot; hoãn mọi agent khác của B, kể cả `project-manager`, tới khi B đóng. Chọn (b) thì red-teamer phải viết ở 8a từ nguồn B, kéo một phần việc của 8e lên trước. Cả hai: hoãn `approval-advisor` (BL-10), không nhận `product-owner`, `bot-dev` ở v0.2 | (a). Phương án red-teamer cho web vào BACKLOG, điều kiện nhận: đồ án security thật cho thấy test-design và test-impl không đủ để lập kế hoạch tấn công nhiều bước |
| D-4 | Stack và hệ thống được test | Security: Juice Shop local, Playwright + ZAP chạy Docker. Performance: k6 v2 trên QuickPizza local nếu giấy phép ổn, không thì Juice Shop. Database: PostgreSQL + pytest + Chinook, thêm Pagila nếu giấy phép ổn (G-11). Mobile: chỉ Android, Appium 4 + WebdriverIO + TypeScript, app native-demo-app (MIT), chạy trên máy Android thật của chủ kit (ghi ở setup-env của đồ án, không ghi vào kit) hoặc emulator. Chatbot: runner Python của B + promptfoo chỉ chạy tại máy | Có |
| D-5 | Phiên bản | Một tag `kit-v0.2.0` khi đủ 5 topic, mỗi topic xong có tag chú thích `kit-v0.2.0-<topic>`; sửa `AGENTS.md` §5 thành "một đợt topic tăng số phụ" | Có |

Không cần chủ kit quyết: đọc PDF giáo trình ISTQB bằng `pypdf` như đợt v0.1 (không cài thêm gì); chỉ hỏi nếu cần cài thêm (C-44).

## 5. Việc còn Nghi ngờ và cụm kiểm lại

| Cụm | Việc |
|---|---|
| 8a | Mã `WSTG-<nhóm>-nn` ở trang con (QA trích theo số mục 4.x.y, PM dùng `WSTG-ATHZ-02`); phiên bản OWASP Top 10 web; CWE; nội dung giáo trình CT-SEC (đang ngừng, thay bằng CT-STA v1.0 và CT-STE v1.0.1); STRIDE |
| 8b | Giấy phép và tên ảnh Docker của QuickPizza; tên ảnh Docker của k6; k6 exit code 99; Little's Law; SRE Book; nội dung giáo trình CT-PT |
| 8c | Giấy phép Pagila; ISO/IEC 25012 |
| 8d | API level tối thiểu của UiAutomator2 bản 10.x và Appium 4 so với máy thật (không đạt thì dùng emulator); trang WebdriverIO; hướng dẫn chất lượng Android; WCAG 2.2; trang Google Play Console Help và chính sách Google Play; MCP cho Appium; nội dung giáo trình CT-MAT |
| 8e | Ngày công bố OWASP LLM Top 10 2026 (B ghi 03/08/2026, trang OWASP ghi 1–2/09/2026); ngày phát hành CT-AI v2.0 (B ghi 17/04/2026, trang không ghi); chi tiết promptfoo; nội dung giáo trình CT-AI |

Đã giải nhờ bản kia kiểm: Appium 4.1.0, MASVS v2.1.0 và MASTG v2.0.0, Chinook MIT. Lỗi nguồn A đã thấy: `multi-platform-and-store-testing` xếp yêu cầu IPv6 của Apple vào 2.1; mục đúng là 2.5.5.

## 6. Bước tiếp

1. Chủ kit trả lời D-1 → D-5; ghi vào `kit-decisions.md` và `core/sources-core.md` §6 (quyết định 24 trở đi).
2. Cụm 8-0 theo mục 3.
3. Mỗi topic viết theo dàn ý PM và nội dung QA: 8a = PM 2.1 + QA 3; 8b = PM 2.2 + QA 4; 8c = PM 2.3 + QA 5; 8d = PM 2.4 + QA 6; 8e = PM 2.5 + QA 7.
4. Mỗi topic: 1 lượt soát PM + QA, 1 lần chạy thử kickoff (copy, K21, 10 câu kiểm hiểu, smoke bước 0 trên hệ thống thật cục bộ), 1 vòng sửa (quyết định 23).

**Đối chiếu sửa theo soát PM**

| Mã | Sửa ở |
|---|---|
| PM-M-01 | Mục 1 dòng cổng; G-05 và bảng cổng |
| PM-M-02 | G-04 |
| PM-M-03 | G-11, D-4 |
| PM-M-04 | G-12 |
| PM-M-05 | Mục 3 "File giữ" |
| PM-M-06 | G-13 |
| PM-M-07 | D-1; mục 3 "Ước tính" |
| PM-M-08 | D-2 hai phương án |
| PM-M-09 | Bỏ G-10, chuyển vào D-3 hai phương án |
| PM-M-10 | Mục 1 dòng flaky mobile; G-06 viết lại |
| PM-M-11 | G-07 |
| PM-M-12 | G-08 |
| PM-M-13 | Bỏ D-6; dòng "Không cần chủ kit quyết"; mục 5 "Đã giải" |
| PM-M-14 | Mục 5 bảng theo cụm |
| PM-M-15 | D-4 mobile; mục 5 dòng 8d |
| PM-M-16 | Mục 3 "Nội dung"; mục 6 bước 3; D-2 ghi luật theo nội dung; câu số tạm ở đầu bản |
| PM-M-17 | D-3 (a) và dòng BACKLOG |
