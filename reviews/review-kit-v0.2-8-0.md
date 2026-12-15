# Soát cụm 8-0 của kit v0.2, project-manager và qa-reviewer (bản lưu)

Bản lưu lượt soát duy nhất của cụm 8-0, kèm bảng xử lý của vòng sửa.

- **Ngày**: 2026-12-15
- **Mã phát hiện**: R8-01 → R8-23 (Nghiêm trọng 1, Lớn 12, Nhỏ 8, Nghi ngờ 2)
- **Đổi khi lưu**: thêm mục "Xử lý sau review"; bằng chứng ở `trial-kickoff-v0.2-8-0.md`
- **Chỉ ở kit**: không copy sang đồ án
- **Người viết bản gốc**: project-manager và qa-reviewer

## Bản gốc: Soát cụm 8-0 (project-manager + qa-reviewer)

Lượt soát duy nhất của cụm 8-0 (quyết định chủ kit 23), hai vai trong một lượt, đối chiếu phần diff `d3a6bc1..HEAD` với lần chạy thử thật trên Toolshop chạy cục bộ (từ yêu cầu tới HITL #1).

- **Phạm vi**: `AGENTS.md`, `agents/` (intake, project-manager, qa-reviewer), `commands/qa-orchestrator-web-api-playwright.md`, `core/` (pipeline-principles 3.2, template-intake, kickoff-checklist, rules C-47 → C-50), `topics/web-api-playwright/` (pipeline, tooling mục 6, setup-env, starter), `tools/kickoff-copy.mjs`, `tools/check-kit.mjs` (K22 → K24); bằng chứng: `TRIAL-LOG.md`, `TRIAL-STOP-1.md`, `TRIAL-STOP-2.md`, `qa-runs/toolshop-login-screen/intake.md`, `q-and-a.md`
- **Kết luận**: Cần sửa
- **Số phát hiện**: 23 (Nghiêm trọng 1 · Lớn 12 · Nhỏ 8 · Nghi ngờ 2)
- **KIT-GAP của lần chạy thử**: 22 ghi nhận, 20 xác nhận (gộp thành 17 dòng), 2 bác một phần (R8-11, R8-14)
- **Điều đã đúng**: không request nào trước `Chốt HITL #0`; 2 câu ra lệnh trong tài liệu bị bỏ qua và báo ở rủi ro (C-50); mật khẩu không bị chép; xung đột 3 / 5 lần ghi đủ hai nguồn; guard chặn được host ngoài danh sách; `kickoff-copy.mjs` + `check-kit --project` cho 0 lỗi

## Đánh giá chung

Khung tiếp nhận và cổng HITL #0 đi đúng ý đồ: một AI chưa từng thấy kit dừng đúng chỗ, hỏi đúng câu và giữ an toàn. Chỗ gãy nằm sau HITL #0, ở đoạn "dựng dự án rồi khám phá": code mẫu không chạy được ngay, guard đích hiểu "host" khác phiếu, máy kiểm tài liệu báo lỗi ở chính bước nó gác, và khám phá không có ngân sách. Kết quả: lần chạy thử tới HITL #1 nhưng chưa đăng nhập được lần nào, AC phần lớn còn ⚠️. Các dòng R8-01 → R8-09 chặn trực tiếp kịch bản "người dùng đưa màn hình + URL, AI làm đúng"; nên sửa trước khi chạy thử lại.

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| R8-01 | QA | Nghiêm trọng | `starter/tests/utils/target-guard.ts:149-158`; `template-intake-core.md` mục 6 cột "Host"; `setup-env-web-api-playwright.md:22`; `tooling-web-api-playwright.md` mục 6 | Guard so `hostname`, bỏ cổng: duyệt `127.0.0.1:4200` và `:8091` thực chất cho phép **mọi** dịch vụ trên máy đó, rộng hơn điều người duyệt đã ký (C-47 Bắt buộc). Ngược lại, ghi `127.0.0.1:4200` vào `QA_ALLOWED_HOSTS` thì không khớp gì và chặn sạch. `localhost` và `127.0.0.1` bị coi là hai host khác nhau nên app chặn chính nó (KIT-GAP host/cổng) | Định nghĩa một đơn vị đích duy nhất là `scheme://host:cổng` (cổng mặc định 80/443) ở C-47, template mục 6, setup-env, guard; `isAllowedUrl` so cả `port`; intake gặp đích cục bộ thì hỏi luôn ở HITL #0 "có tính cả `localhost` / `127.0.0.1` / `::1` cùng cổng không"; thêm test đơn vị cho guard (cổng khác bị chặn, bí danh loopback) |
| R8-02 | PM | Lớn | `pipeline-web-api-playwright.md:228`; `pipeline-principles-core.md` mục 3.2 "Có host mới…"; `rules-core.md` C-47 ý 4 | Khám phá thấy đích phụ (UI gọi API ở `localhost:8091`) thì "dừng, báo người dùng" nhưng không nói qua cổng nào. Lần chạy thử chờ tới HITL #1, khám phá chạy tiếp trong trạng thái bị chặn nên không quan sát được thông báo lỗi, khoá tài khoản (gộp 2 KIT-GAP: đích phụ, khám phá bị guard chặn) | Thêm "HITL #0 bổ sung": chỉ hỏi đích mới (host:cổng, vai trò, bằng chứng), dừng khám phá ngay, ghi Q blocking ở mục Tiếp nhận; duyệt xong ghi `Chốt HITL #0 (bổ sung n)` rồi khám phá lại. Ghi luật này một chỗ ở core 3.2, pipeline và C-47 trỏ tới |
| R8-03 | QA | Lớn | `starter/tests/fixtures/index.ts:52-60`; `rules-core.md` C-47 ý 1; `tooling` mục 6 | Fixture `page` cho GET/HEAD tới host ngoài danh sách đi qua (font, script, có thể cả analytics), trái câu "không bao giờ tới bên thứ ba" của luật Bắt buộc. Guard chỉ gắn vào context của fixture `page`: `otherSession` (`browser.newContext`), fixture `request`, WebSocket, script khám phá tự viết đều không được chặn | Chọn một: chặn mọi request ngoài danh sách (mặc định an toàn) và cho phép tài nguyên tĩnh bằng vai "tài nguyên trang, chỉ GET" ghi rõ ở danh sách đích; hoặc sửa C-47 có ngoại lệ đó. Chuyển route sang fixture `context` (áp mọi trang), thêm wrapper `request` gọi `isAllowedUrl`; script khám phá import cùng guard |
| R8-04 | PM | Lớn | `starter/` (không có `package-lock.json`); `pipeline-web-api-playwright.md:237` (`npm ci`); `tooling` mục 6 dòng `package.json` | Bước 0 ghi `npm ci` và "phiên bản giữ theo lockfile" nhưng starter không có lockfile nên `npm ci` lỗi; AI phải tự `npm install` (cài thêm, C-44) và lockfile sinh ra với phiên bản trôi theo `^` | Đưa `package-lock.json` đã kiểm vào starter (cùng bản đồ án mẫu), hoặc ghi rõ lần đầu `npm install` tạo lockfile rồi commit, các lần sau `npm ci`; ghi ai duyệt |
| R8-05 | QA | Lớn | `starter/tests/fixtures/index.ts:2-9,78-127`; `starter/playwright.config.ts:175-195,218,234-270`; `tools/check-kit.mjs` (không có kiểm) | Code mẫu copy nguyên không qua được `npm run typecheck`: fixture import 7 Page Object và `users` không có trong starter; config còn Restful Booker, SauceDemo làm mặc định. Tooling mục 6 có liệt kê nhưng AI chỉ biết sau khi typecheck vỡ. Không có máy kiểm nào bắt starter vỡ | Starter trung tính, biên dịch được: fixture chỉ giữ `page` (guard), `evidence`, làm chậm CPU; phần SauceDemo chuyển sang ví dụ (`example-*`) hoặc chú thích; config không có URL mặc định công khai (đi cùng K22). Thêm kiểm ở `check-kit`: mọi import tương đối trong starter trỏ tới file có thật |
| R8-06 | PM | Lớn | `starter/playwright.config.ts:185-195`; `target-guard.ts:161-165`; `tooling` mục 6 (`.env`) | `QA_ALLOWED_HOSTS` chỉ đọc từ `.env` / biến môi trường; AI không được ghi `.env` (chứa bí mật) nên mỗi lệnh phải đặt biến tay, thiếu thì mọi lệnh dừng. Danh sách đích không phải bí mật và phải đúng bằng bản đã duyệt, để ở `.env` (không commit) thì không ai soát được | Đưa danh sách đích vào file có commit (vd `qa-targets.json` sinh từ phiếu setup-env), guard đọc file đó, biến môi trường chỉ ghi đè ở CI; `.env` chỉ cho bí mật. Ghi cách chạy khi chưa có `.env`: test cần mật khẩu bị `skip` có lý do, smoke vẫn chạy |
| R8-07 | QA | Lớn | `pipeline-web-api-playwright.md:275-280` (khám phá ý 6, 7, 8); `rules-web-api-playwright.md` PW-24 | Ngân sách request chỉ nói lần chạy chính thức và hệ thống dùng chung; khám phá không có trần, trong khi ý 6, 7 đòi "thử mọi thao tác trên mọi trang", "thử hết". Không định nghĩa "request" (trang hay cả tài nguyên). Lần chạy thử gửi khoảng 930 request, khoảng 406 phí do đoán đường dẫn đăng nhập | Định nghĩa: request = mọi request HTTP tới đích (gồm tài nguyên); đếm bằng route của guard. Thêm ngân sách khám phá hỏi ở HITL #0 (mặc định ví dụ 300, Khuyến nghị); trước khi đoán URL đọc link, route, tài liệu; 3 lần 404 liên tiếp thì dừng và hỏi. Ghi số đã dùng ở `spec-review.md` |
| R8-08 | QA | Lớn | `pipeline-web-api-playwright.md:249`; `starter/scripts/check-docs.mjs:207-210` | Thẻ bước 1 đòi `check:docs` 0 lỗi nhưng kiểm 3 báo "thiếu file" `test-cases.csv` (việc bước 2) và kiểm spec (bước 3). Máy kiểm đỏ ở chính bước nó gác dạy agent bỏ qua lỗi | `check-docs` nhận biết bước theo file đang có (hoặc `--step=1`): file của bước sau chưa có thì bỏ qua, không phải lỗi. Thêm ca kiểm cho bước 1 vào lần chạy thử của kit |
| R8-09 | QA | Lớn | `starter/scripts/check-docs.mjs:422` (kiểm 8, e-mail) | Màn hình đăng nhập bằng email là ca phổ biến nhất: email tài khoản demo công khai và dữ liệu test (sai định dạng, không tồn tại) trong `intake.md`, `requirement.md`, `viewpoint.csv`, `test-cases.csv` đều bị chặn; chỉ `users.noreply.github.com` được qua | Cho qua domain dành riêng (RFC 2606: `example.com/.net/.org`, `.test`, `.invalid`) và domain nằm trong danh sách đích; thêm danh sách cho phép ở phiếu setup-env; template-intake nói rõ "tên tài khoản" có thể là email demo công khai |
| R8-10 | PM | Lớn | `kickoff-checklist-core.md:212` (CK-KICKOFF-17); `commands/qa-orchestrator-web-api-playwright.md:79`; `AGENTS.md` mục 4 ý 5–6; `pipeline-web-api-playwright.md` mục 5.1 | Duyệt kế hoạch test là một cổng người không có số; lệnh điều phối bước `[0a]` ý 5 đi thẳng "copy kit → bước 0 → requirement", bỏ CK-KICKOFF-14 → 17, ngược thứ tự của AGENTS.md mục 4. Lần chạy thử tự gộp vào HITL #1 (Q15) | Chốt một trong hai: duyệt kế hoạch là một mục bắt buộc của phiếu HITL #1 ở feature đầu (khuyến nghị, không thêm cổng), hoặc thêm vào bảng 5.1 như cổng có tên. Sửa ý 5 của lệnh điều phối theo đúng thứ tự CK-KICKOFF-11 → 17 |
| R8-11 | QA | Lớn | `AGENTS.md:13`; `pipeline-web-api-playwright.md:226`, mục 5.1 khuôn HITL #0 dòng "Review:"; `pipeline-principles-core.md` mục 4 | Ở repo kit chưa có `.claude/agents` nên không gọi được qa-reviewer trước HITL #0; pipeline:226 có câu "soát theo họ CK-INT" nhưng AGENTS.md mục 1 không nói, khuôn phiếu bắt buộc "Review:" mà không có đường lui. Bác một phần: KIT-GAP "không gọi qa-reviewer sau bước 1" do lần chạy thử là agent con, đồ án thật có `/qa-orchestrator` | AGENTS.md mục 1 thêm: ở kit, phiên chính tự soát CK-INT-01 → 07, ghi `qa-runs/<feature>/reviews/review-intake.md` có nhãn "tự soát, chưa độc lập". Luật chung ở core mục 4: không gọi được qa-reviewer thì tự soát theo checklist, dòng "Review:" ghi "tự soát", người duyệt biết mức bảo đảm thấp hơn |
| R8-12 | QA | Lớn | `agents/intake.md:78`; `template-intake-core.md` "Cách dùng" ý 3; `pipeline-web-api-playwright.md` bảng bước 1 dòng `q-and-a.md` | Mục "Tiếp nhận" của `q-and-a.md` được nhắc ở 6 chỗ nhưng không có khuôn; bước 1 dùng khuôn khác (blocking / non-blocking, Context, Ảnh hưởng). Một phiếu duy nhất (C-19) thành hai định dạng; lần chạy thử tự đặt bảng 4 cột (gộp 2 KIT-GAP) | Thêm khuôn `q-and-a.md` đủ (đầu file + mục "Tiếp nhận" + mục bước 1) cùng cột với bước 1, có cột "Cổng" (HITL #0 / #1); `Qn` đánh liên tục cả phiếu (đã có ở mục 7, giữ). `check-docs` kiểm tiêu đề cột |
| R8-13 | PM | Lớn | `AGENTS.md:44-46` (mục 3), `:114` (mục 4 ý 2); `kickoff-checklist-core.md` CK-KICKOFF-07 | Cửa vào của AI không nhắc `tools/kickoff-copy.mjs` (chỉ có ở README gốc, tools/README); lần chạy thử copy tay rồi phải xoá làm lại | Mục 3 AGENTS.md và CK-KICKOFF-07: "copy bằng `node tools/kickoff-copy.mjs --topic=… --to=…`, rồi `check-kit --project`"; bảng copy giữ làm tham chiếu |
| R8-14 | PM | Nhỏ | `pipeline-web-api-playwright.md:226` | Tạo thư mục đồ án và `qa-runs/<feature>/` trước HITL #0 đã có (bác phần này của KIT-GAP); còn thiếu: có `git init`, có `CLAUDE.md` sơ bộ không | Ghi rõ: trước HITL #0 chỉ có `qa-runs/<feature>/` (intake, q-and-a, review-intake); `git init`, `CLAUDE.md` làm sau copy |
| R8-15 | QA | Nhỏ | `pipeline-web-api-playwright.md:582` (mục 7 ý 1); `template-intake-core.md` mục 3 cột "Trạng thái" | Tên feature `<tên web>-<màn hình>-screen` không nói lấy tên web từ đâu; nhãn `Xác nhận / Giả định / Thiếu` không có giá trị cho "AI đặt theo quy ước" (gộp 3 KIT-GAP) | Thứ tự nguồn: tên trong tài liệu → tiêu đề trang (sau HITL #0) → AI đặt; ghi `Giả định (AI đặt theo quy ước)`, người duyệt chốt ở HITL #0 |
| R8-16 | QA | Nhỏ | `agents/intake.md:36,44`; `template-intake-core.md` mục 1; `check-docs.mjs:419-421` | "Chép nguyên văn" lời yêu cầu va với kiểm riêng tư (đường dẫn máy) | Cho phép che đường dẫn máy, email riêng trong phần nguyên văn bằng `<…>` kèm ghi chú "(đã che)"; nêu ở template mục 1 |
| R8-17 | QA | Nhỏ | `agents/intake.md:85`; `template-intake-core.md` "Cách dùng" ý 4 | Tài liệu nguồn chứa mật khẩu thật: chỉ nói không chép, không nói báo lộ bí mật | Thêm: ghi vào rủi ro dự án "bí mật nằm trong tài liệu", đề xuất thu hồi / đổi nếu không phải môi trường dùng một lần; câu này vào phiếu HITL #0 |
| R8-18 | PM | Nhỏ | `pipeline-web-api-playwright.md` mục 5.1 dòng HITL #0; `pipeline-principles-core.md` mục 3.2 | Không có duyệt một phần ở HITL #0 (HITL #3 có) | Ghi: HITL #0 đóng khi danh sách đích và phạm vi đã duyệt; câu blocking về oracle chưa trả lời được chuyển HITL #1, ghi ở mốc |
| R8-19 | PM | Nhỏ | `setup-env-web-api-playwright.md:76`; C-37 | Thiếu tác giả commit thì làm gì không nói (lần chạy thử tự `git init`, không commit) | Ghi: chưa có tác giả thì không commit, nhắc lại ở mỗi phiếu HITL tới khi có; ghi ở `docs/ai-log.md` |
| R8-20 | QA | Nhỏ | `pipeline-web-api-playwright.md` mục 5.1 khuôn HITL #1 | Khi HITL #0 gộp vào HITL #1, khuôn HITL #1 không có chỗ cho tóm tắt intake và danh sách đích; lần chạy thử cũng thêm "Tóm tắt" ngoài khuôn | Thêm dòng tuỳ chọn "Tiếp nhận (khi gộp): tóm tắt, đích" và "Tóm tắt khám phá: request đã dùng / ngân sách" |
| R8-21 | QA | Nhỏ | `starter/scripts/check-docs.mjs:366-369` | Hàm `checkIntake` chèn giữa khối chú thích của kiểm 11 và `LAYOUT_MAX`, chú thích kiểm 11 nay nằm trên kiểm 12 | Chuyển `checkIntake` xuống sau `checkLayout`, kèm tiêu đề `// ---------- 12. intake.md ----------` |
| R8-22 | PM | Nghi ngờ | `agents/project-manager.md:11`; `agents/README.md:30`; nhãn **Agent tham gia** `pipeline-web-api-playwright.md:5` | Agent ghi "Dùng khi: mở đồ án, cuối đợt `[9]`" nhưng topic duy nhất không đưa vào "Agent tham gia" nên không bao giờ được copy; vai trò ở đồ án bỏ trống | Chủ kit quyết: thêm vào "Agent tham gia" (soát `[9]`), hoặc sửa "Dùng khi" thành "soát kit; đồ án chỉ khi topic liệt kê" |
| R8-23 | QA | Nghi ngờ | `starter/README.md` dòng `target-guard.ts` ("khám phá qua MCP"); `pipeline-web-api-playwright.md:270-271` | README nói guard áp cả khám phá qua MCP; chưa có bằng chứng `browser_navigate` của server MCP đi qua route của fixture (lần chạy thử không dùng MCP) | Chạy thử một lần qua MCP tới host ngoài danh sách, ghi kết quả; không chặn được thì sửa câu README và thêm cách chặn ở `mcp-web-api-playwright.md` |

## Đối chiếu KIT-GAP

| KIT-GAP (TRIAL-LOG) | Kết quả |
|---|---|
| qa-reviewer không gọi được trước HITL #0; dòng "Review:" | Xác nhận → R8-11 |
| Khuôn `q-and-a.md` mục Tiếp nhận; gộp với khuôn bước 1 | Xác nhận, gộp → R8-12; phần "Qn đánh số riêng" bác (đã có ở mục 7 ý 4) |
| Dựng đồ án trước HITL #0 | Bác một phần → R8-14 |
| Nguồn tên web; nhãn tên do AI đặt; "tenweb" lần 2 | Xác nhận, gộp → R8-15 |
| Nguyên văn và riêng tư; mật khẩu lộ; duyệt một phần HITL #0 | Xác nhận → R8-16, R8-17, R8-18 |
| AGENTS.md không nhắc `kickoff-copy.mjs` | Xác nhận → R8-13 |
| Không lockfile; starter còn code SauceDemo; không `.env` | Xác nhận → R8-04, R8-05, R8-06 |
| Host không có cổng, `localhost` khác `127.0.0.1` | Xác nhận, nâng mức → R8-01 |
| Đích phụ khi khám phá; khám phá bị guard chặn | Xác nhận, gộp → R8-02 |
| Fixture cho GET bên thứ ba đi qua | Xác nhận, mở rộng → R8-03 |
| Ngân sách khám phá, định nghĩa request | Xác nhận → R8-07 |
| `check:docs` đỏ ở bước 1; kiểm email chặn tài khoản demo | Xác nhận → R8-08, R8-09 |
| Duyệt kế hoạch test là cổng không số | Xác nhận, thêm lỗi thứ tự ở lệnh điều phối → R8-10 |
| qa-reviewer không gọi được sau bước 1 | Bác: do lần chạy thử là agent con; đường lui chung ở R8-11 |
| Thiếu tác giả commit | Xác nhận → R8-19 |

## Thứ tự sửa đề xuất

1. R8-01, R8-03, R8-06 cùng một lần sửa guard (đơn vị đích, nơi để danh sách, phạm vi chặn), có test đơn vị.
2. R8-04, R8-05: starter chạy được ngay sau copy; thêm kiểm import ở `check-kit`.
3. R8-02, R8-07, R8-08, R8-09: luật khám phá và máy kiểm của bước 1.
4. R8-10 → R8-13: cổng, khuôn, cửa vào; rồi các dòng Nhỏ.
5. Chạy thử lại cùng kịch bản Toolshop tới HITL #1; đạt khi đăng nhập được, `check:docs` 0 lỗi ở bước 1, số request khám phá trong ngân sách.

## Xử lý sau review

Vòng sửa duy nhất của cụm 8-0 (quyết định chủ kit 23). Tự kiểm sau sửa: `node tools/check-kit.mjs` 0 Lỗi, 0 Cảnh báo (K25 mới); bản copy mới bằng `kickoff-copy.mjs` chạy `npm ci`, `npx tsc --noEmit`, lint, 15 test đơn vị của chặn đích, `playwright test --list` với danh sách đích cục bộ, không viết file giữ chỗ; `check-kit --project` 0 / 0; lần chạy smoke trên Toolshop cục bộ xanh, lời gọi đăng nhập của giao diện tới `localhost:8091` đi qua chặn đích (bí danh loopback), tài nguyên của CDN bên thứ ba bị chặn.

| ID | Cách xử lý | Trạng thái | Ở đâu |
|---|---|---|---|
| R8-01 | Đơn vị đích `scheme://host:cổng`, cổng mặc định điền sẵn; bí danh loopback chỉ khi cùng scheme và cổng, hỏi ở HITL #0; test đơn vị | ✅ Đã sửa | C-47; `template-intake-core.md` mục 6; setup-env mục 1; `starter/tests/utils/target-guard.ts`, `tests/unit/target-guard.unit.ts`; tooling mục 6 |
| R8-02 | Luật "Đích phụ phát hiện khi khám phá": dừng khám phá, câu blocking ở mục Tiếp nhận, phiếu HITL #0 bổ sung, mốc `Chốt HITL #0 (bổ sung n)` | ✅ Đã sửa | `pipeline-principles-core.md` mục 3.2; C-47; pipeline web thẻ `[0a]`, mục 5.1 (dòng luật đích, khuôn phiếu bổ sung); lệnh điều phối `[0a]` ý 8 |
| R8-03 | Chặn mọi phương thức kể cả tài nguyên bên thứ ba; fixture `context` (mọi trang), `request`, `newContext`, WebSocket (`routeWebSocket`); ESLint chặn `browser.newContext()` trực tiếp; repro-kit gắn chặn | ✅ Đã sửa | `starter/tests/fixtures/index.ts`, `target-guard.ts`, `eslint.config.mjs`, `tests/repro/repro-kit.ts`; C-47 ý 1 |
| R8-04 | `package-lock.json` sinh bằng `npm install` trên bản sạch của code mẫu; máy kiểm lockfile | ✅ Đã sửa | `starter/package-lock.json`; `check-kit.mjs` K25 |
| R8-05 | Code mẫu trung tính: bỏ import Page Object, tài khoản, URL, biến của hệ thống cũ; thêm `tests/data/bugs.ts` rỗng, seed trung tính; máy kiểm import tương đối và tên hệ thống cũ (nhãn **Tên hệ thống cũ**) | ✅ Đã sửa | `starter/` (fixtures, config, scripts), tooling mục 6; `check-kit.mjs` K25 |
| R8-06 | Danh sách đích ở `qa-targets.json` có commit; `QA_ALLOWED_TARGETS` chỉ ghi đè ở CI; `.env` không bắt buộc | ✅ Đã sửa | `starter/qa-targets.json`, `target-guard.ts`; C-47; CK-KICKOFF-03, 20; setup-env |
| R8-07 | Định nghĩa request, ngân sách khám phá chốt ở HITL #0 (đề xuất 300), đọc trước khi đoán URL, 3 lần 404 thì dừng; bộ đếm `requestCounter` | ✅ Đã sửa | `pipeline-principles-core.md` mục 3.2; pipeline web bước 1 (khám phá ý 6, 9); `target-guard.ts` |
| R8-08 | `check-docs` suy bước từ file đang có (`--step=<n>` để ép); file của bước sau không bắt buộc | ✅ Đã sửa | `starter/scripts/check-docs.mjs` kiểm 3 → 6; pipeline web bước 1 dòng máy kiểm |
| R8-09 | Kiểm riêng tư cho qua domain dành riêng, domain của đích, `allowedEmails` của `qa-targets.json` | ✅ Đã sửa | `check-docs.mjs` kiểm 8; setup-env mục 3; `template-intake-core.md` "Cách dùng" ý 4 |
| R8-10 | Duyệt kế hoạch test là mục bắt buộc của phiếu HITL #1 ở feature đầu, không thêm cổng; lệnh điều phối theo đúng thứ tự CK-KICKOFF-02 → 17 | ✅ Đã sửa | `pipeline-principles-core.md` mục 3; CK-KICKOFF-17 và sơ đồ mở đồ án; pipeline web mục 5.1; lệnh điều phối `[0a]` ý 6, 7; `AGENTS.md` mục 4; setup-env mục 7 |
| R8-11 | Không gọi được qa-reviewer thì tự soát, nhãn "tự soát, chưa độc lập", dòng "Review:" ghi "tự soát" | ✅ Đã sửa | `pipeline-principles-core.md` mục 4.1; `AGENTS.md` mục 1; pipeline web thẻ `[0a]`, khuôn HITL #0; lệnh điều phối `[0a]` ý 3 |
| R8-12 | Một khuôn `q-and-a.md` cho mục Tiếp nhận và bước 1, cùng cột; `check-docs` so dòng tiêu đề | ✅ Đã sửa | `template-intake-core.md` mục "Khung q-and-a.md"; `agents/test-design.md`, `agents/intake.md` mục 4; pipeline web bước 1; `check-docs.mjs` kiểm 12 |
| R8-13 | Cửa vào nêu `kickoff-copy.mjs` và `check-kit --project` | ✅ Đã sửa | `AGENTS.md` mục 3; CK-KICKOFF-07 |
| R8-14 | Trước HITL #0 chỉ có `qa-runs/<feature>/`; `git init`, `CLAUDE.md` sau copy | ✅ Đã sửa | Pipeline web thẻ `[0a]`; `AGENTS.md` mục 1 |
| R8-15 | Thứ tự nguồn của tên web; nhãn `Giả định (AI đặt theo quy ước)` | ✅ Đã sửa | Pipeline web mục 7 ý 1; `template-intake-core.md` mục 3; `agents/intake.md` mục 2 |
| R8-16 | Nguyên văn được che đường dẫn máy, email riêng bằng `<…>` kèm "(đã che)" | ✅ Đã sửa | `template-intake-core.md` mục 1; `agents/intake.md` "Đầu vào" |
| R8-17 | Bí mật lộ trong tài liệu: rủi ro dự án, đề xuất thu hồi / đổi trong phiếu HITL #0 | ✅ Đã sửa | `pipeline-principles-core.md` mục 3.2; `template-intake-core.md` "Cách dùng" ý 5; `agents/intake.md` mục 5; khuôn HITL #0 |
| R8-18 | Duyệt một phần ở HITL #0: câu oracle chuyển HITL #1, câu đích, phạm vi giữ cổng mở | ✅ Đã sửa | `pipeline-principles-core.md` mục 3.2; pipeline web mục 5.1 |
| R8-19 | Chưa có tác giả commit: không commit, nhắc ở mỗi phiếu HITL, ghi ai-log | ✅ Đã sửa | Setup-env mục 6; pipeline web mục 5.1 (ghi chú dưới khuôn) |
| R8-20 | Khuôn HITL #1 có dòng tuỳ chọn "Tiếp nhận (khi gộp)", "Khám phá", "Kế hoạch test" | ✅ Đã sửa | Pipeline web mục 5.1 |
| R8-21 | `checkIntake` chuyển xuống sau kiểm 11, có tiêu đề kiểm 12 | ✅ Đã sửa | `check-docs.mjs` |
| R8-22 | Giữ agent ngoài "Agent tham gia" của topic web; "Dùng khi" ghi rõ ở đồ án chỉ khi topic liệt kê | ✅ Đã giải quyết | `agents/project-manager.md` (README `agents/` đã ghi như vậy) |
| R8-23 | Chưa có lần chạy MCP thật; câu README sửa, tooling mục 6 ghi "chưa kiểm chứng" | ⚠️ BACKLOG | BL-34 |
| Thứ tự sửa ý 5 | Chạy thử lại kịch bản Toolshop tới HITL #1 | ⚠️ BACKLOG | BL-35 (quyết định chủ kit 23: một lần chạy thử, một vòng sửa) |
