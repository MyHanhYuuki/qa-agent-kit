# Công cụ của repo kit (tools)

Script của repo kit: máy kiểm chạy trước mỗi commit và script copy kit sang đồ án mới theo bảng copy.

- **Script**: `check-kit.mjs`, `kickoff-copy.mjs` (Node, không cần cài gói)
- **Chạy**: `node tools/check-kit.mjs` trước mỗi commit; còn Lỗi thì không commit
- **Chỉ ở kit**: thư mục này không copy sang đồ án; đồ án dùng máy kiểm tài liệu của topic
- **Mã kiểm**: K1 → K21 (bảng dưới)

## Mục tiêu

- Bắt bằng máy những lỗi đã gặp khi hợp nhất kit: số liệu lệch, mã trỏ tới không có, link gãy sau khi copy, ký hiệu trang trí, tên cũ còn sót.
- Máy kiểm trước, người soát sau: qa-reviewer và người giữ kit chỉ soát phần máy không kiểm được.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `check-kit.mjs` | Máy kiểm của kit, in tóm tắt Lỗi / Cảnh báo theo từng mã, thoát mã khác 0 khi còn Lỗi | Trước mỗi commit vào kit; sau khi đưa bài học về kit | Người giữ kit, agent sửa kit | Người giữ kit |
| `kickoff-copy.mjs` | Copy kit sang đồ án theo bảng copy của một topic: agent (`intake` + "Agent tham gia"), ghép lớp công cụ của topic vào `tools:` của agent chung, lệnh đổi tên `qa-orchestrator.md`, README thành `readme-*.md`, điền khung bản đồ, topic nền, code mẫu gồm file ẩn; in danh sách file (đường dẫn tương đối) | Mở đồ án, sau HITL #0 (CK-KICKOFF-07, 21) | AI mở đồ án | Người giữ kit |

## Cách chạy

```bash
node tools/check-kit.mjs --help               # in cách dùng
node tools/check-kit.mjs                      # kiểm K1 → K20
node tools/check-kit.mjs --stats              # in thêm số đếm: quy tắc, bài học, mục checklist theo họ, sổ xung đột, agent, sơ đồ
node tools/check-kit.mjs --verbose            # in mọi cảnh báo (mặc định 10 cảnh báo đầu mỗi mã)
node tools/check-kit.mjs --mermaid=<node_modules>   # phân tích cú pháp mọi khối Mermaid (cần gói mermaid và jsdom)
node tools/check-kit.mjs --source-p=<repo P>  # K13: so câu nguyên văn của nguồn P (--verbose in dòng thiếu kèm file:dòng của P)
node tools/check-kit.mjs --project=<thư mục đồ án>  # K21: kiểm một bản copy thật của đồ án (chỉ chạy K21, không chạy K1 → K20)
# --source-p, --project thiếu giá trị (=<thư mục>): báo lỗi, exit 2
```

- Cờ lạ thì script dừng và nhắc `--help` (trước v0.1.0 cờ lạ bị bỏ qua).

```bash
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án> --dry-run   # in kế hoạch, không ghi
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án>             # copy; file đã có thì dừng và liệt kê
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án> --force     # ghi đè file đã có
node tools/check-kit.mjs --project=<thư mục đồ án>                                       # kiểm bản copy (K21)
```

- `kickoff-copy.mjs` không ghi đường dẫn máy vào file nào; bản đồ `docs/qa-kit/README.md` lấy phiên bản kit ở nhãn "Phiên bản hiện tại" của `CHANGELOG.md`.
- Thư mục đồ án không được nằm trong repo kit. Lần đầu, thư mục đồ án đã có `qa-runs/<feature>/intake.md` của bước `[0a]`; script không đụng file ngoài bảng copy.

- `--mermaid` nhận thư mục `node_modules` có sẵn `mermaid` và `jsdom` (hoặc đặt biến môi trường `KIT_MERMAID_MODULES`); repo kit không cài gói, không ghi đường dẫn máy vào repo.
- Số trong `CHANGELOG.md` (bảng "Mục / Số") lấy từ `--stats`; K8 báo Lỗi khi lệch.

## Các mã kiểm

| Mã | Kiểm | Mức |
|---|---|---|
| K1 | Mở đầu: `# Tiêu đề`, 1 câu một dòng, 3–6 nhãn (miễn `CLAUDE.md`); chuẩn ~80 từ, máy cho dung sai tới 85 từ rồi mới Cảnh báo | Lỗi / Cảnh báo |
| K2 | File văn bản có CRLF | Lỗi |
| K3 | Emoji trong md ngoài ✅ ❌ ⚠️ (mũi tên, ký hiệu chữ không tính) | Lỗi |
| K4 | Link và anchor: file chỉ ở kit kiểm tại kit; file được copy kiểm trên bản copy giả lập (agent → `.claude/agents/`, md core và topic → `docs/qa-kit/`, README → `readme-*.md`) | Lỗi |
| K5 | Đường dẫn máy, email ngoài `users.noreply.github.com` / `example.*`, chuỗi giống khoá | Lỗi |
| K6 | Mã `C-`, `PW-`, `LC-`, `LPW-`, `CK-<bước>-` trùng; khối quy tắc thiếu Quy tắc / Hiệu lực / Nguồn, khối bài học thiếu Quy tắc liên quan / Nguồn; mã được trỏ tới mà không có; số nhảy (Cảnh báo) | Lỗi |
| K7 | Tiêu đề khung cũ theo nguồn ("Nguồn A1", "Nguồn bổ sung", "nguyên văn từ") | Lỗi |
| K8 | Số trong nhãn mở đầu (dải mã, "Số mục", "Sổ xung đột", "Agent") và bảng số liệu của `CHANGELOG.md` khớp số đếm | Lỗi |
| K9 | Agent trong "Agent tham gia" của pipeline có file; frontmatter `name` = tên file, có `description`, `tools`; bảng `mcp-<topic>.md` mục 3 khớp `tools:` của agent gắn công cụ; agent chung không có `mcp__`, không chép dòng tiêu đề CSV; tiêu đề CSV ở agent khác trùng `tooling-<topic>.md` mục 5 | Lỗi |
| K10 | Dòng bảng lệch số ô; ô > 300 ký tự (trừ ô nguyên văn đã cho phép trong script; bỏ qua `reviews/`, là biên bản giữ nguyên) | Cảnh báo |
| K11 | Thân bài agent (`## Vai trò` tới trước `## Nguồn`; lệnh: từ mục `##` đầu) dài hơn thân bài P quá 20%, trừ trần đã duyệt (`APPROVED`); không có bản P (`intake`, `project-manager`, lệnh topic mới): trần 150 dòng; khối đầu quá ~30 dòng | Cảnh báo |
| K12 | Phủ nguồn: R1–R31, 12 lời dặn, ai-log #1–#24, L1–L21 có trong `sources-core.md` mục 2 | Lỗi |
| K13 | Câu nguyên văn của P có trong kit (chỉ khi có `--source-p`); trước khi so bỏ ô `[ ]` ở cả hai phía, tiền tố `- **Nhãn**:`, mã `CK-`, đổi tên agent mới về tên cũ | Cảnh báo |
| K14 | Mermaid: loại sơ đồ của chuẩn (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`), flowchart đủ 4 `classDef`, không quá ~20 nút; với `--mermaid`: phân tích được | Cảnh báo; Lỗi khi không phân tích được |
| K15 | Mức phát hiện viết bằng chữ ở `qa-reviewer.md` mục 7; không còn Major / Minor ở qa-reviewer và lệnh của các topic; câu luật lượt 2 ở `pipeline-principles-core.md` có "Nghiêm trọng" và "Lớn"; danh sách bước review có `intake`, `healer`, `final`, `completion` | Lỗi |
| K16 | Thư mục `agents/`, `commands/`, `core/`, `topics/`, `topics/<topic>/`, `topics/<topic>/starter/`, `tools/`, `reviews/` có README; bảng "File" khớp file thật | Lỗi |
| K17 | Đích copy sang đồ án không trùng (lệnh `qa-orchestrator-<topic>.md` thành `.claude/commands/qa-orchestrator.md` chỉ cho topic đó); không README nào vào `.claude/`; bảng copy của `AGENTS.md` trùng từng dòng với `kickoff-checklist-core.md` mục 2 | Lỗi |
| K18 | Không còn tên topic cũ ngoài 2 chỗ lịch sử ở `sources-core.md`; không gọi agent bằng tên cũ thiếu hậu tố `-playwright` (trừ dòng Nguồn, file bài học, sổ nguồn) | Lỗi |
| K19 | Mọi "quyết định chủ kit n" được trích có dòng ở `sources-core.md` mục 6; mọi mã soát, đề xuất (`F-`, `D-`, `PM-`, `ADD-`, `AGT-`, `TPL-`, `SQ-`, `SP-`, `ST-`) có dòng ở mục 7 (bỏ qua `reviews/`) | Lỗi |
| K20 | File md được copy vào `docs/qa-kit/` không làm máy kiểm tài liệu của đồ án cảnh báo: dòng văn xuôi > 400 ký tự, bước đánh số viết liền, khối **Nhãn** dính dòng trước (cùng luật kiểm 11 của `check-docs.mjs`) | Cảnh báo |
| K21 | Chỉ với `--project`: đủ file theo bảng copy (`intake` luôn có), agent ngoài topic, `tools:` = gốc + lớp của topic, README trong `.claude/`, bản đồ còn `<…>`, file kit bị sửa (Cảnh báo), link gãy, link ra ngoài gốc đồ án, đường dẫn máy, nhắc file chỉ ở kit mà không ghi "chỉ ở kit" (Cảnh báo) | Lỗi / Cảnh báo |

## Liên hệ với thư mục khác

- `kickoff-copy.mjs` và K21 đọc cùng bảng lớp công cụ (`mcp-<topic>.md` mục 3, hoặc `tooling-<topic>.md` mục 7) theo cùng cách; sửa cách đọc thì sửa cả hai cùng commit.
- Đọc mọi thư mục của kit; quy tắc copy giả lập lấy theo bảng copy ở [kickoff-checklist-core.md](../core/kickoff-checklist-core.md) mục 2 và quyết định chủ kit 22.
- [CLAUDE.md](../CLAUDE.md) của kit: chạy máy kiểm trước mỗi commit; [CHANGELOG.md](../CHANGELOG.md): số liệu lấy từ `--stats`.
- Mã K1 → K15 theo hướng dẫn hợp nhất v0.1 của PM (mục 6.3, "Quyết định mức phát hiện"); K16 → K18 theo quyết định chủ kit 18, 22; K19 → K21 và đổi K10, K11, K13, K14, K17 theo soát v0.1 (SP-01, SP-05, SP-13 → SP-16, ST-02; `reviews/response-kit-v0.1.md`); lượt 2: K11 thân với thân và trần đã duyệt, K13 bỏ `[ ]` hai phía, K21 link ra ngoài đồ án, cờ thiếu giá trị, `--project` chỉ in K21, K19 nhận họ mã `R2-nn` (SP-16, SP-21 → SP-23, ST-25).

## Giới hạn

- K12 chỉ kiểm mã gốc (R, lời dặn, ai-log, L); phủ tiêu đề mục của từng file nguồn P, L cần repo nguồn, chưa làm (BL-17 ở `BACKLOG.md`).
- K11 so với số dòng cả file P (gồm frontmatter), nên phần trăm thật của thân bài cao hơn một chút.
- K13 cần bản repo nguồn P trên máy; không có thì bỏ qua và in một dòng nhắc.
- `reviews/` là biên bản giữ nguyên (bản lưu hướng dẫn còn tên cũ, mã của bản gom): K6 (mã trỏ tới), K8, K10, K18, K19 bỏ qua thư mục này; K1, K2, K3, K5 vẫn kiểm.
- Cụm 8-0 phần B chỉ sửa máy kiểm cho file đổi tên và file mới (đích copy của lệnh, `intake`, K9, K11, K15, K21); đọc mã topic từ pipeline, K8 theo từng topic, K16 kiểm `checklist-<topic>.md`, K17 giả lập topic nền, K22, K23 làm ở phần C (hướng dẫn PM v0.2 mục 1.8).
- K18 nhận tên agent cũ theo mẫu (`agents/<tên>.md`, "agent <tên>"); tên bước review (`review-executor.md`) không tính.
