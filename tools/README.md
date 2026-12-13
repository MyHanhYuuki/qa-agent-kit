# Công cụ của repo kit (tools)

Script kiểm chính kit trước mỗi commit: mở đầu, mã, số liệu, link, sơ đồ, README thư mục, đích copy sang đồ án.

- **Script**: `check-kit.mjs` (Node, không cần cài gói)
- **Chạy**: `node tools/check-kit.mjs` trước mỗi commit; còn Lỗi thì không commit
- **Chỉ ở kit**: thư mục này không copy sang đồ án; đồ án dùng máy kiểm tài liệu của topic
- **Mã kiểm**: K1 → K18 (bảng dưới)

## Mục tiêu

- Bắt bằng máy những lỗi đã gặp khi hợp nhất kit: số liệu lệch, mã trỏ tới không có, link gãy sau khi copy, ký hiệu trang trí, tên cũ còn sót.
- Máy kiểm trước, người soát sau: qa-reviewer và người giữ kit chỉ soát phần máy không kiểm được.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `check-kit.mjs` | Máy kiểm của kit, in tóm tắt Lỗi / Cảnh báo theo từng mã, thoát mã khác 0 khi còn Lỗi | Trước mỗi commit vào kit; sau khi đưa bài học về kit | Người giữ kit, agent sửa kit | Người giữ kit |

## Cách chạy

```bash
node tools/check-kit.mjs                      # kiểm K1 → K18
node tools/check-kit.mjs --stats              # in thêm số đếm: quy tắc, bài học, mục checklist theo họ, sổ xung đột, agent, sơ đồ
node tools/check-kit.mjs --verbose            # in mọi cảnh báo (mặc định 10 cảnh báo đầu mỗi mã)
node tools/check-kit.mjs --mermaid=<node_modules>   # phân tích cú pháp mọi khối Mermaid (cần gói mermaid và jsdom)
node tools/check-kit.mjs --source-p=<repo P>  # K13: so câu nguyên văn của nguồn P
```

- `--mermaid` nhận thư mục `node_modules` có sẵn `mermaid` và `jsdom` (hoặc đặt biến môi trường `KIT_MERMAID_MODULES`); repo kit không cài gói, không ghi đường dẫn máy vào repo.
- Số trong `CHANGELOG.md` (bảng "Mục / Số") lấy từ `--stats`; K8 báo Lỗi khi lệch.

## Các mã kiểm

| Mã | Kiểm | Mức |
|---|---|---|
| K1 | Mở đầu: `# Tiêu đề`, 1 câu một dòng, 3–6 nhãn (miễn `CLAUDE.md`); quá ~85 từ thì Cảnh báo | Lỗi / Cảnh báo |
| K2 | File văn bản có CRLF | Lỗi |
| K3 | Emoji trong md ngoài ✅ ❌ ⚠️ (mũi tên, ký hiệu chữ không tính) | Lỗi |
| K4 | Link và anchor: file chỉ ở kit kiểm tại kit; file được copy kiểm trên bản copy giả lập (agent → `.claude/agents/`, md core và topic → `docs/qa-kit/`, README → `readme-*.md`) | Lỗi |
| K5 | Đường dẫn máy, email ngoài `users.noreply.github.com` / `example.*`, chuỗi giống khoá | Lỗi |
| K6 | Mã `C-`, `PW-`, `LC-`, `LPW-`, `CK-<bước>-` trùng; khối quy tắc thiếu Quy tắc / Hiệu lực / Nguồn, khối bài học thiếu Quy tắc liên quan / Nguồn; mã được trỏ tới mà không có; số nhảy (Cảnh báo) | Lỗi |
| K7 | Tiêu đề khung cũ theo nguồn ("Nguồn A1", "Nguồn bổ sung", "nguyên văn từ") | Lỗi |
| K8 | Số trong nhãn mở đầu (dải mã, "Số mục", "Sổ xung đột", "Agent") và bảng số liệu của `CHANGELOG.md` khớp số đếm | Lỗi |
| K9 | Agent trong "Agent tham gia" của pipeline có file; frontmatter `name` = tên file, có `description`, `tools`; bảng công cụ `mcp-<topic>.md` mục 3 khớp dòng `tools:` | Lỗi |
| K10 | Dòng bảng lệch số ô; ô > 300 ký tự (trừ ô nguyên văn đã cho phép trong script) | Cảnh báo |
| K11 | Agent hay lệnh dài hơn bản nguồn P quá 20% | Cảnh báo |
| K12 | Phủ nguồn: R1–R31, 12 lời dặn, ai-log #1–#24, L1–L21 có trong `sources-core.md` mục 2 | Lỗi |
| K13 | Câu nguyên văn của P có trong kit (chỉ khi có `--source-p`) | Cảnh báo |
| K14 | Mermaid: loại sơ đồ GitHub hiển thị chắc, đủ 4 `classDef`, không quá ~20 nút; với `--mermaid`: phân tích được | Cảnh báo; Lỗi khi không phân tích được |
| K15 | Mức phát hiện viết bằng chữ ở `qa-reviewer.md` mục 7; không còn Major / Minor; câu luật lượt 2 có "Nghiêm trọng" và "Lớn"; danh sách bước review có `healer`, `final`, `completion` | Lỗi |
| K16 | Thư mục `agents/`, `commands/`, `core/`, `topics/`, `topics/<topic>/`, `topics/<topic>/starter/`, `tools/`, `reviews/` có README; bảng "File" khớp file thật | Lỗi |
| K17 | Đích copy sang đồ án không trùng; không README nào vào `.claude/` | Lỗi |
| K18 | Không còn tên topic cũ ngoài 2 chỗ lịch sử ở `sources-core.md`; không gọi agent bằng tên cũ thiếu hậu tố `-playwright` (trừ dòng Nguồn, file bài học, sổ nguồn) | Lỗi |

## Liên hệ với thư mục khác

- Đọc mọi thư mục của kit; quy tắc copy giả lập lấy theo bảng copy ở [kickoff-checklist-core.md](../core/kickoff-checklist-core.md) mục 2 và quyết định chủ kit 22.
- [CLAUDE.md](../CLAUDE.md) của kit: chạy máy kiểm trước mỗi commit; [CHANGELOG.md](../CHANGELOG.md): số liệu lấy từ `--stats`.
- Mã K1 → K15 theo hướng dẫn hợp nhất v0.1 của PM (mục 6.3, "Quyết định mức phát hiện"); K16 → K18 theo quyết định chủ kit 18, 22.

## Giới hạn

- K12 chỉ kiểm mã gốc (R, lời dặn, ai-log, L); phủ tiêu đề mục của từng file nguồn P, L cần repo nguồn, chưa làm (`BACKLOG.md`).
- K13 cần bản repo nguồn P trên máy; không có thì bỏ qua và in một dòng nhắc.
- K18 nhận tên agent cũ theo mẫu (`agents/<tên>.md`, "agent <tên>"); tên bước review (`review-executor.md`) không tính.
