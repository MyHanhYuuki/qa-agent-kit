# Công cụ của repo kit (tools)

Script của repo kit: máy kiểm chạy trước mỗi commit và script copy kit sang đồ án mới theo bảng copy.

- **Script**: `check-kit.mjs`, `kickoff-copy.mjs` (Node, không cần cài gói)
- **Chạy**: `node tools/check-kit.mjs` trước mỗi commit; còn Lỗi thì không commit
- **Chỉ ở kit**: thư mục này không copy sang đồ án; đồ án dùng máy kiểm tài liệu của topic
- **Mã kiểm**: K1 → K25 (bảng dưới); việc riêng từng topic đọc từ nhãn của topic, thêm topic không sửa script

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
node tools/check-kit.mjs                      # kiểm K1 → K20, K22 → K25
node tools/check-kit.mjs --stats              # in thêm số đếm: quy tắc, bài học, agent, họ checklist, sơ đồ theo từng topic; mục checklist theo họ, sổ xung đột
node tools/check-kit.mjs --verbose            # in mọi cảnh báo (mặc định 10 cảnh báo đầu mỗi mã)
node tools/check-kit.mjs --mermaid=<node_modules>   # phân tích cú pháp mọi khối Mermaid (cần gói mermaid và jsdom)
node tools/check-kit.mjs --source-p=<repo P>  # K13: so câu nguyên văn của nguồn P (--verbose in dòng thiếu kèm file:dòng của P)
node tools/check-kit.mjs --project=<thư mục đồ án>  # K21: kiểm một bản copy thật của đồ án (chỉ chạy K21)
# --source-p, --project thiếu giá trị (=<thư mục>): báo lỗi, exit 2
```

- Cờ lạ thì script dừng và nhắc `--help` (trước v0.1.0 cờ lạ bị bỏ qua).

```bash
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án> --dry-run   # in kế hoạch, không ghi
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án>             # copy; file đã có thì dừng và liệt kê
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án> --force     # ghi đè file đã có
node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án> --name=<tên-gói>   # đặt tên gói npm (mặc định: tên thư mục đồ án đã chuẩn hoá)
node tools/check-kit.mjs --project=<thư mục đồ án>                                       # kiểm bản copy (K21)
```

- `kickoff-copy.mjs` không ghi đường dẫn máy vào file nào; bản đồ `docs/qa-kit/README.md` và ô `<vX.Y.Z>` của khuôn trạng thái trong `.claude/commands/qa-orchestrator.md` nhận **nhãn phiên bản kit** (`vX.Y.Z` khi HEAD đúng tag `kit-vX.Y.Z` và file nguồn sạch; ngược lại `<phiên bản đang làm>-dev+<sha7>`, thêm `.dirty` khi file nguồn có thay đổi chưa commit); script in nhãn đó ở dòng "Phiên bản kit:" để chép vào `CLAUDE.md` và mục #1 của ai-log. Luật nhãn: `pipeline-principles-core.md` mục 7. Script cần git để tính nhãn.
- `kickoff-copy.mjs` thay ô giữ chỗ `<ten-do-an>` của `package.json`, `package-lock.json` và `pyproject.toml` trong code mẫu bằng tên gói (`--name`, hoặc tên thư mục chuyển chữ thường, ký tự khác `a-z 0-9 - . _ ~` thành `-`); tên không hợp lệ thì dừng, exit 2.
- Thư mục đồ án không được nằm trong repo kit. Lần đầu, thư mục đồ án đã có `qa-runs/<feature>/intake.md` của bước `[0a]`; script không đụng file ngoài bảng copy.

- `--mermaid` nhận thư mục `node_modules` có sẵn `mermaid` và `jsdom` (hoặc đặt biến môi trường `KIT_MERMAID_MODULES`); repo kit không cài gói, không ghi đường dẫn máy vào repo.
- Số trong `CHANGELOG.md` (bảng "Mục / Số") lấy từ `--stats`; K8 báo Lỗi khi lệch. Tên dòng theo topic: "Quy tắc topic <topic>", "Bài học topic <topic>", "Agent theo topic <topic>", "Họ checklist theo topic <topic>", "Sơ đồ theo topic <topic>".

Nhãn và mục máy kiểm đọc ở mỗi topic:

| Ở đâu | Đọc gì | Mã kiểm |
|---|---|---|
| `pipeline-<topic>.md` nhãn **Mã topic** | Tiền tố quy tắc `XX-nn`, bài học `LXX-nn` | K6, K8, K23 |
| `pipeline-<topic>.md` nhãn **Agent tham gia**, **Topic nền** | Agent copy, topic nền | K8, K9, K15, K17, K21 |
| `pipeline-<topic>.md` nhãn **Tác động lên đích** | `có …`: bật K22 | K22 |
| `tooling-<topic>.md` mục 2 nhãn **Thư mục bỏ qua** | Thư mục kết quả chạy bỏ qua ở bản copy | K21 |
| `tooling-<topic>.md` mục 5 | Dòng đầu có dấu phẩy của mỗi khối code: tiêu đề khuôn máy đọc | K9 |
| `tooling-<topic>.md` mục 6 | File code mẫu của topic chép đè code mẫu của topic nền; nhãn **Tên hệ thống cũ** (tên không được còn trong code mẫu) | K17, K25 |
| `mcp-<topic>.md` mục 3, hoặc `tooling-<topic>.md` mục 7 | Bảng `Agent` / công cụ | K9, K21 |

## Các mã kiểm

| Mã | Kiểm | Mức |
|---|---|---|
| K1 | Mở đầu: `# Tiêu đề`, 1 câu một dòng, 3–6 nhãn (miễn `CLAUDE.md`); chuẩn ~80 từ, máy cho dung sai tới 85 từ rồi mới Cảnh báo | Lỗi / Cảnh báo |
| K2 | File văn bản (`.md`, `.mjs`, `.js`, `.ts`, `.json`, `.yml`, `.yaml`, `.txt`, `.py`, `.toml`, `.sql`, `.csv`, `.in`, `.lock`, `.conf`, `.ini`, `.gitignore`, `.gitattributes`, `.env.example`, `.python-version`) có CRLF; K5 quét cùng tập file | Lỗi |
| K3 | Emoji trong md ngoài ✅ ❌ ⚠️ (mũi tên, ký hiệu chữ không tính) | Lỗi |
| K4 | Link và anchor: file chỉ ở kit kiểm tại kit; file được copy kiểm trên bản copy giả lập (agent → `.claude/agents/`, md core và topic → `docs/qa-kit/`, README → `readme-*.md`); file của topic nền không copy theo topic (pipeline, setup-env, example) chỉ kiểm ở topic của nó | Lỗi |
| K5 | Đường dẫn máy, email ngoài `users.noreply.github.com` / `example.*`, chuỗi giống khoá, token JWT dài như token thật | Lỗi |
| K6 | Mã `C-`, `LC-`, mã topic, `CK-<bước>-` trùng; thiếu nhãn **Mã topic**; hai topic cùng tiền tố hay tiền tố trùng họ core, mã sản phẩm; khối ở file topic không mang tiền tố đã khai; một họ `CK-` ở hai file; khối thiếu nhãn bắt buộc; mã được trỏ tới mà không có; số nhảy (Cảnh báo) | Lỗi |
| K7 | Tiêu đề khung cũ theo nguồn (kiểu "Nguồn X1", "Nguồn bổ sung", "nguyên văn từ") | Lỗi |
| K8 | Số trong nhãn mở đầu (dải mã, "Số mục", "Sổ xung đột", "Agent") và bảng số liệu của `CHANGELOG.md` (dòng theo từng topic) khớp số đếm | Lỗi |
| K9 | Agent trong "Agent tham gia" của pipeline có file; frontmatter `name` = tên file, có `description`, `tools`; bảng công cụ của topic khớp `tools:` của agent gắn công cụ; agent chung không có `mcp__`, không chép dòng tiêu đề khuôn (tooling mục 5); agent khác chép thì trùng từng chữ | Lỗi |
| K10 | Dòng bảng lệch số ô; ô > 300 ký tự (trừ ô nguyên văn đã cho phép trong script; bỏ qua `reviews/`, là biên bản giữ nguyên) | Cảnh báo |
| K11 | Thân bài agent (`## Vai trò` tới trước `## Nguồn`; lệnh: từ mục `##` đầu) dài hơn thân bài P quá 20%, trừ trần đã duyệt (`APPROVED`); không có bản nguồn P hay B (`intake`, `project-manager`, agent và lệnh topic mới): trần 150 dòng; khối đầu quá ~30 dòng | Cảnh báo |
| K12 | Phủ nguồn: R1–R31, 12 lời dặn, ai-log #1–#24, L1–L21 có trong `sources-core.md` mục 2 | Lỗi |
| K13 | Câu nguyên văn của P có trong kit (chỉ khi có `--source-p`); trước khi so bỏ ô `[ ]` ở cả hai phía, tiền tố `- **Nhãn**:`, mã `CK-`, đổi tên agent mới về tên cũ | Cảnh báo |
| K14 | Mermaid: loại sơ đồ của chuẩn (`flowchart`, `sequenceDiagram`, `stateDiagram-v2`, `classDiagram`), flowchart đủ 4 `classDef`, không quá ~20 nút; với `--mermaid`: phân tích được | Cảnh báo; Lỗi khi không phân tích được |
| K15 | Mức phát hiện viết bằng chữ ở `qa-reviewer.md` mục 7; không còn Major / Minor ở qa-reviewer và lệnh của các topic; câu luật lượt 2 ở `pipeline-principles-core.md` có "Nghiêm trọng" và "Lớn"; danh sách bước review có `intake`, `final`, `completion`, và `healer` khi có topic dùng agent `healer-*` | Lỗi |
| K16 | Thư mục `agents/`, `commands/`, `core/`, `topics/`, `topics/<topic>/`, `topics/<topic>/starter/`, `tools/`, `reviews/` có README; bảng "File" khớp file thật; mỗi topic có `checklist-<topic>.md` | Lỗi |
| K17 | Giả lập copy từng topic, kể cả topic nền: đích không trùng (chép đè ghi ở tooling mục 6); có lệnh điều phối; quy tắc, bài học đủ; không README trong `.claude/`; bảng copy của `AGENTS.md` trùng `kickoff-checklist-core.md` mục 2; `kit_version` (ghi chú dưới bảng) | Lỗi |
| K18 | Không còn tên topic cũ ngoài 2 chỗ lịch sử ở `sources-core.md`; không gọi agent bằng tên cũ theo nguồn (P: `script-gen`, `executor`, `healer`; B: thêm `red-teamer`) thiếu hậu tố công cụ (trừ dòng Nguồn, file bài học, sổ nguồn, `BACKLOG.md`) | Lỗi |
| K19 | Mọi "quyết định chủ kit n" được trích có dòng ở `sources-core.md` mục 6; mọi mã soát, đề xuất (`F-`, `D-`, `PM-`, `ADD-`, `AGT-`, `TPL-`, `SQ-`, `SP-`, `ST-`) có dòng ở mục 7 (bỏ qua `reviews/`) | Lỗi |
| K20 | File md copy vào `docs/qa-kit/` không làm máy kiểm tài liệu của đồ án cảnh báo (kiểm 11 của `check-docs.mjs`): dòng văn xuôi > 400 ký tự, bước đánh số viết liền, khối **Nhãn** dính dòng trước, chữ hẹn theo số bước: Cảnh báo; biểu thức dùng chung (ghi chú dưới bảng): Lỗi | Lỗi / Cảnh báo |
| K21 | Chỉ với `--project` (bỏ qua **Thư mục bỏ qua**): đủ file theo bảng copy, agent ngoài topic, `tools:` = gốc + lớp, README ở `.claude/`, `<…>` ở bản đồ, link gãy, ra ngoài đồ án, đường dẫn máy: Lỗi; tên gói, `<…>` ở lệnh, file kit bị sửa, nhắc file chỉ ở kit: Cảnh báo; nhãn phiên bản kit (ghi chú) | Lỗi / Cảnh báo |
| K22 | Topic có `- **Tác động lên đích**: có …`: URL đích trong code mẫu (topic và topic nền; phần bỏ qua ở ghi chú dưới bảng) và ở dòng URL / đích / host của phiếu setup-env là `localhost`, `127.0.0.1`, `::1`, tên dịch vụ Docker hay ô giữ chỗ; code mẫu có `check-target.*` hay `check_target.*` | Lỗi |
| K23 | Tiền tố của kit trùng mã chuẩn ngoài (`LLM`, `API`, `ASI`, `WSTG`, `ASVS`, `MASVS`, `MASTG`, `CWE`, `CAPEC`): Lỗi; `LLM0n`, `ASI0n` không kèm năm (`:2026`) trên dòng không ghi năm: Cảnh báo | Lỗi / Cảnh báo |
| K24 | Văn phong và nguồn cấm, ở mọi file md, mjs, js, ts của kit kể cả `reviews/` (trừ chính `check-kit.mjs`): tên một nguồn ngoài đã gỡ và tên repo của nguồn đó, mã nguồn cũ trong thứ tự ưu tiên, các câu trích lời trò chuyện hay kể lại trao đổi đã biết; chữ hẹn theo số bước (ghi chú dưới bảng) | Lỗi |
| K25 | Code mẫu chạy được ngay sau copy (cả topic nền): lockfile (`package-lock.json`; khoá Python có hash cho `pyproject.toml`, `requirements.in`); import JS, TS, Python giải được (ghi chú); không còn tên của nhãn **Tên hệ thống cũ** (tooling mục 6), trừ README, lockfile | Lỗi |

- K17, quy tắc và bài học: bản copy giả lập của mỗi topic có `rules-` và `lessons-learned-` của core, của topic và của topic nền; mục "Đọc trước" của khung `CLAUDE.md` (`kickoff-checklist-core.md` mục 4) nêu đủ các file đó (quyết định chủ kit 34).
- K22 bỏ qua: chú thích (cả phần sau `  # ` cuối dòng của file Python, YAML, TOML, `.conf`, và dòng của docstring Python), lockfile npm hay Python (`requirements*.txt`, `requirements*.lock`), test đơn vị của máy kiểm đích (`*.unit.ts`, `*.test.mjs`, `test_*.py` có import module `check-target`, `check_target`, `target-guard` hay gọi máy kiểm đích), dòng tải có SHA-256 ghim cùng dòng (bản chụp dữ liệu, không phải đích). File `.conf` của code mẫu (cấu hình nginx) được quét như code.
- K25, file tải lúc chạy: import trỏ vào thư mục mà `.gitignore` của code mẫu ghi dạng `/<thư mục>/` (vd `sut/downloads/` của `api-contract-pact`, file tải theo URL và SHA-256 ghim) không tính là thiếu file; thư mục `<dir>/downloads/` có `<dir>/sources.json` thì file import phải là một `path` của danh sách tải đó (sai là Lỗi).
- K25 với code mẫu Python: file khoá là `requirements*.txt` hay `requirements*.lock` (mỗi gói ghim `==` và có `--hash=sha256:`), `uv.lock` hay `poetry.lock`; module cục bộ là tên tìm thấy ở gốc code mẫu, `scripts/`, `db/`, thư mục của file, thư mục trong `pythonpath` của `pytest.ini` / `pyproject.toml`, thư mục file tự thêm bằng `sys.path.insert(…, Path(__file__)…parent / "<thư mục>")`; thư mục không có file `.py` (như `sut/`) không phải package; tên khác phải là module của thư viện chuẩn Python 3.12 hay gói của file khoá (tên gói đổi `-` thành `_`, vài tên import khác tên gói ghi trong script), không thì Lỗi. Không có file khoá thì phần này bỏ qua.
- K5, token JWT: ba đoạn base64url, đoạn đầu và đoạn giữa bắt đầu `eyJ`, đoạn giữa và chữ ký từ 20 ký tự (độ dài của token thật); mẫu ngắn của test che bí mật (`evidence.unit.ts`) không tính. Cassette, báo cáo của lần chạy fuzz phải che token trước khi commit (topic `api-fuzzing-schemathesis`).
- K20, biểu thức dùng chung: `STEP_PLACEHOLDER` của `check-kit.mjs` trùng từng chữ với dòng cùng tên ở `starter/scripts/check-docs.mjs` của mỗi topic (code mẫu Python: chuỗi `r"…"` của dòng `STEP_PLACEHOLDER` ở `starter/scripts/check_docs.py`) và bắt được câu "Không đạt" đầu của `doc-standard-core.md` mục 15; sai một trong hai là Lỗi.
- K21, bộ mẫu của code mẫu (thư mục feature `example/` hay file `*_example.<đuôi>`, trừ `tests/unit/`): đồ án gỡ trọn bộ theo `tooling-<topic>.md` mục 6 thì K21 chỉ ghi thông tin; còn một phần thì mỗi file thiếu là Lỗi. Phiếu `docs/qa-kit/setup-env-<topic>.md` được điền ở bản copy (CK-KICKOFF-02) nên không so với kit. (Khuyến nghị; C bài học 10)
- K21, nhãn phiên bản kit (`pipeline-principles-core.md` mục 7): bản đồ và lệnh điều phối khác nhau là Lỗi, vì cả hai do `kickoff-copy.mjs` ghi từ một giá trị; nhãn sai dạng, dòng **Phiên bản kit** của `CLAUDE.md` hay mục #1 của `docs/ai-log.md` khác nhãn là Cảnh báo (AI viết hai file đó; Khuyến nghị).
- K17, khuôn trạng thái: `pipeline-principles-core.md` mục 7 và lệnh của mỗi topic ghi `"kit_version": "<vX.Y.Z>"`; số cứng là Lỗi vì đồ án mở từ bản kit sau sẽ mang số sai (bài học W2).
- K24, chữ hẹn theo số bước ("chờ bước n", "đợi bước n", "đợi lúc viết code", "sẽ … ở bước n"): chỉ kiểm ở file quyết định cách viết tài liệu của đồ án: khung `template-*`, file agent, lệnh điều phối, `pipeline-principles-core.md`, `rules-core.md`, `doc-standard-core.md`, `kickoff-checklist-core.md`, file `pipeline-`, `rules-`, `checklist-`, `tooling-`, `setup-env-`, `guide-`, `mcp-` của topic (`doc-standard-core.md` mục 15, bài học W15). K20 cảnh báo cùng mẫu ở file copy vào `docs/qa-kit/`, ngoài mục "Lịch sử thay đổi". Đoạn trong dấu `` ` `` không kiểm (câu trích làm ví dụ); tên cổng ("chờ HITL #0") không kiểm vì là giá trị trạng thái và lịch sử hợp lệ.

## Liên hệ với thư mục khác

- `kickoff-copy.mjs` và K21 đọc cùng bảng lớp công cụ (`mcp-<topic>.md` mục 3, hoặc `tooling-<topic>.md` mục 7) theo cùng cách, topic không có bảng thì lấy bảng của topic nền; sửa cách đọc thì sửa cả hai cùng commit.
- Đọc mọi thư mục của kit; quy tắc copy giả lập lấy theo bảng copy ở [kickoff-checklist-core.md](../core/kickoff-checklist-core.md) mục 2 và quyết định chủ kit 22.
- [CLAUDE.md](../CLAUDE.md) của kit: chạy máy kiểm trước mỗi commit; [CHANGELOG.md](../CHANGELOG.md): số liệu lấy từ `--stats`.
- Mã K1 → K15 theo hướng dẫn hợp nhất v0.1 của PM (mục 6.3, "Quyết định mức phát hiện"); K16 → K18 theo quyết định chủ kit 18, 22; K19 → K21 và đổi K10, K11, K13, K14, K17 theo soát v0.1 (SP-01, SP-05, SP-13 → SP-16, ST-02; `reviews/response-kit-v0.1.md`); lượt 2: K11 thân với thân và trần đã duyệt, K13 bỏ `[ ]` hai phía, K21 link ra ngoài đồ án, cờ thiếu giá trị, `--project` chỉ in K21, K19 nhận họ mã `R2-nn` (SP-16, SP-21 → SP-23, ST-25); v0.2 (cụm 8-0 phần B, C1): đọc theo topic ở K6, K8, K9, K15 → K18, K21; K22, K23 mới (hướng dẫn PM v0.2 mục 1.8); K24 mới ở đợt biên tập trước khi công bố (`CLAUDE.md` mục "Văn phong"); bài học đồ án W (chuẩn tài liệu và khung): K17 khuôn trạng thái, K20 và K24 chữ hẹn theo bước, K21 `<vX.Y.Z>` ở lệnh điều phối; v0.3 (bài học đồ án C): K21 bộ mẫu gỡ trọn, phiếu setup-env đã điền; v0.3 (cụm 9b, code mẫu Python khoá bằng uv): K2, K5 thêm đuôi `.in`, `.lock`, `.conf`, `.ini`, `.python-version`, K5 token JWT, K22 bỏ chú thích cuối dòng và docstring Python, K25 khoá requirements có hash, `requirements.in`, import Python theo `pythonpath` và `sys.path.insert`, tên không giải được.

## Giới hạn

- K12 chỉ kiểm mã gốc (R, lời dặn, ai-log, L); phủ tiêu đề mục của từng file nguồn P, L cần repo nguồn, chưa làm (BL-17 ở `BACKLOG.md`).
- K11 so với số dòng cả file P (gồm frontmatter), nên phần trăm thật của thân bài cao hơn một chút.
- K13 cần bản repo nguồn P trên máy; không có thì bỏ qua và in một dòng nhắc.
- `reviews/` là biên bản giữ nguyên (bản lưu hướng dẫn còn tên cũ, mã của bản gom): K6 (mã trỏ tới), K8, K10, K18, K19 bỏ qua thư mục này; K1, K2, K3, K5 vẫn kiểm.
- K22 nhận host theo mẫu URL và tên host trong dấu `…`; đích viết khác (chuỗi ghép, file cấu hình ngoài code mẫu) không bắt được; script `check-target` của topic là lưới chặn lúc chạy.
- K23 chỉ cảnh báo `LLM`, `ASI` thiếu năm; `API1` … `API10` còn dùng không năm trong câu đã ghi bản 2023 ở chỗ khác.
- K24 chỉ bắt các cụm đã có trong danh sách của script (dựng từ mảnh để script không tự khớp); câu trò chuyện viết kiểu khác vẫn cần người soát; gặp cụm mới thì thêm vào danh sách.
- K18 nhận tên agent cũ theo mẫu (`agents/<tên>.md`, "agent <tên>"); tên bước review (`review-executor.md`) không tính.
