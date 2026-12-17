# Soát bài học đồ án W của kit v0.2, project-manager và qa-reviewer

Lượt soát 1 của hai đợt đưa bài học đồ án W về kit (topic và code mẫu; chuẩn tài liệu và khung), hai vai trong một lượt, hai kết luận.

- **Ngày**: 2026-12-18
- **Mã phát hiện**: RW-01 → RW-11 (Nghiêm trọng 0, Lớn 3, Nhỏ 6, Nghi ngờ 2)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Cần sửa (Đi tiếp sau khi sửa)
- **Chỉ ở kit**: không copy sang đồ án
- **Lượt**: 1 / 2; lượt 2 chỉ soát phần sửa

## Phạm vi và bằng chứng

- **Phạm vi**: toàn bộ thay đổi chưa commit (`git diff`, không có file mới ngoài biên bản này) của hai mục `CHANGELOG.md` "Bài học đồ án W: topic và code mẫu" và "Bài học đồ án W: chuẩn tài liệu và khung"; đối chiếu danh sách bài học W1 → W18 của đồ án W và tài liệu của chính đồ án W (chỉ đọc).
- **Máy kiểm**: `node tools/check-kit.mjs`: Lỗi 0, Cảnh báo 0; `--stats` khớp `CHANGELOG.md` (quy tắc topic 42, bài học topic 21, mục checklist của qa-reviewer 100, `CK-SG` 17, `CK-EXEC` 12, `CK-FINAL` 6, mục mở và đóng đồ án 29, sơ đồ 19).
- **Chạy thử**: bản copy mới bằng `kickoff-copy.mjs --name=review-trial` ở thư mục tạm: 59 file, tên gói đúng ở `package.json` và `package-lock.json`; `check-kit --project` Lỗi 0, Cảnh báo 0; `npm ci`, typecheck, lint 0 lỗi; 16 test đơn vị pass (có test mới của `loadTargets`); `check:docs --repo` 0 lỗi, 0 cảnh báo; `run-tests.mjs` từ chối `--serial` ở feature `-api` và `--serial` thiếu tag (exit 2). Không chạy test trình duyệt. Bản copy đã xoá.
- **Riêng tư**: không thấy đường dẫn máy, tên máy, email thật, mật khẩu hay tên hệ thống được test của đồ án W trong phần thêm; cổng `4200` trong test đơn vị là cổng chung.
- **Văn phong**: không thấy lối nói chuyện, câu trích lời chủ kit hay kể ai đã dặn gì trong phần thêm; phiếu HITL #1 bỏ xưng hô.

## Đánh giá chung

Hai đợt sửa đưa đủ phần lớn bài học về đúng chỗ: mỗi bài học có đích ở `sources-core.md` mục 2.8, quy tắc và bài học mới có hiệu lực Khuyến nghị, mã mới lấy số trống tiếp theo, số liệu lấy từ máy. Code mẫu đạt: `--serial` gom hai nhóm vào một file kết quả, lần chạy có `--grep-invert` không còn làm gốc RTM, RTM so theo TC id, `loadTargets` báo lỗi rõ. Ba chỗ còn chặn: nhãn phiên bản kit của bản copy vẫn sai đúng như bài học 2 mô tả (RW-01), luật mới "không sửa `tests/` sau lần chạy chính thức" chặn chữ của bước 5 và 6 (RW-02), và dòng xác nhận cổng ủy quyền chỉ đặt được cho HITL #0, #1 trong khi đồ án W ủy quyền cả HITL #2 (RW-03).

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| RW-01 | QA | Lớn | `tools/kickoff-copy.mjs` hàm `kitVersion`; `pipeline-principles-core.md` mục 7; CK-KICKOFF-07, 12; K21 | Phiên bản điền lúc copy lấy nhãn "Phiên bản hiện tại" của `CHANGELOG.md` (v0.1.0). Bản copy hôm nay mang PW-39 → PW-42, `--serial`, mục 15 của chuẩn tài liệu, không có ở tag `kit-v0.1.0`, nhưng bản đồ và khuôn trạng thái ghi `v0.1.0`: đồ án không truy được về bản kit thật đã dùng. Đồ án W hiện ghi ba giá trị khác nhau (`CLAUDE.md` "v0.2.0 (đang hoàn thiện)", bản đồ `v0.1.0`, khuôn trạng thái `v0.2.0`); bản sửa chỉ làm hai chỗ do script điền thống nhất với nhau, vẫn sai, còn `CLAUDE.md` do AI tự viết nên vẫn lệch | Nhãn phiên bản là bản kit thật đã copy: (1) HEAD đúng tag `kit-vX.Y.Z` và cây sạch thì ghi `vX.Y.Z`; (2) ngược lại ghi `<phiên bản đang làm>-dev+<sha7>` (phiên bản đang làm đọc ở tiêu đề `## vA.B.C (đang làm)` của `CHANGELOG.md`), thêm `.dirty` khi file trong bảng copy có thay đổi chưa commit, hoặc dừng trừ khi có `--allow-dirty`; (3) script in nhãn này để ghi vào `CLAUDE.md` và mục #1 của `docs/ai-log.md`; K21 so dòng **Phiên bản kit** của `CLAUDE.md` (khi có) với khuôn trạng thái và bản đồ, chấp nhận dạng `vX.Y.Z(-dev+sha7(.dirty)?)?`; ghi luật một nơi ở `pipeline-principles-core.md` mục 7 |
| RW-02 | QA | Lớn | `rules-web-api-playwright.md` PW-20 ý "Sau lần chạy chính thức…"; pipeline web bước 5, 6; lệnh điều phối mục bước 6; `AGENTS.md` mục 1 thứ tự hiệu lực | Ý mới cấm sửa `tests/`, `playwright.config.ts`, `package*.json` sau lần chạy chính thức "cho tới khi RTM và review cuối xong". Theo thiết kế, sau lần chạy chính thức healer-playwright sửa spec (bước 5), script-gen-playwright đánh dấu test của bug đã duyệt và bug-reporter ghi `tests/data/bugs.ts`, `tests/repro/` (bước 6). File quy tắc đứng trước pipeline trong thứ tự hiệu lực, nên đọc đúng chữ thì luật Khuyến nghị này chặn hai bước của pipeline; câu "sửa ngay thì chạy lại theo thông báo của RTM" không nói tới bước 5, 6 | Giới hạn phạm vi: cấm sửa không có giao việc (chú thích, trình bày, đổi tên) sau lần chạy chính thức; sửa có giao việc của bước 5, 6 và mọi sửa khác đi kèm lần chạy lại theo thông báo của RTM (C-05). Ghi rõ `tests/data/bugs.ts` và `tests/repro/` không vào băm nên không làm hết hiệu lực. Câu lý do giữ ở PW-20, tooling mục 4 chỉ trỏ |
| RW-03 | PM | Lớn | `pipeline-principles-core.md` mục 3 ý "Ủy quyền cổng", 12.3; khung `intake.md`, `q-and-a.md`; CK-FINAL-06; khung kế hoạch test mục 10 | Luật ghi người được ủy quyền và dòng `Xác nhận của chủ đồ án` ở "file gốc của cổng (dòng mốc `Chốt HITL #n`)". Mốc HITL #2 là cột `status` của `test-cases.csv`, mốc HITL #3 là mục "Quyết định HITL #3" của `triage.md` (khuôn ở agent executor-playwright, chưa sửa): không có chỗ ghi. `q-and-a.md` có một dòng xác nhận cho cả HITL #0 và #1; HITL #0 bổ sung không có dạng. Đồ án W ủy quyền HITL #0 bổ sung, #1 và #2. "Chủ đồ án" nói là "ghi ở phiếu setup-env" nhưng phiếu không có ô này (phiếu dùng "người duyệt") | Một bảng "Cổng ủy quyền" ở một nơi (đề xuất `q-and-a.md`, mục cuối): cột cổng (gồm `HITL #0 (bổ sung n)`), người được ủy quyền, phạm vi, ngày, hạn xác nhận, ngày xác nhận của chủ đồ án. Dòng mốc của từng cổng chỉ ghi "ủy quyền, xem bảng Cổng ủy quyền". CK-FINAL-06, khung báo cáo hoàn tất, kế hoạch test trỏ bảng này. Định nghĩa "chủ đồ án" một lần (dòng **Người duyệt** của `CLAUDE.md` đồ án hay ô của phiếu setup-env) |
| RW-04 | QA | Nhỏ | `starter/scripts/check-docs.mjs` `STEP_PLACEHOLDER`; `tools/check-kit.mjs` cùng tên | Biểu thức chỉ bắt "chờ / đọc / bổ sung / quan sát / điền / xem lại / cập nhật (ở / tại / sau) bước n". Đã thử: không bắt "đợi bước 3 rồi sửa", "chờ HITL #2", "sau khi viết code"; không bắt cả câu "Không đạt" mẫu của `doc-standard-core.md` mục 15. Hai bản biểu thức nằm ở hai file, không máy nào kiểm chúng trùng nhau | Thêm động từ "đợi", "sẽ" và mốc cổng `HITL #n`; thêm vào K25 hay K20 một kiểm hai biểu thức trùng từng chữ; câu "Không đạt" của mục 15 làm ca thử của kiểm 11 |
| RW-05 | QA | Nhỏ | `tools/check-kit.mjs` K24 `DICTATES` | K24 chỉ kiểm khung `template-*`, file agent, lệnh, và `pipeline-`, `rules-`, `checklist-`, `tooling-`, `setup-env-` của topic; bỏ qua `pipeline-principles-core.md`, `rules-core.md`, `doc-standard-core.md` và `guide-`, `mcp-` của topic, cũng là file quyết định cách viết tài liệu của đồ án. Ở đó chữ hẹn theo bước chỉ được K20 cảnh báo | Thêm `core/(pipeline-principles\|rules\|doc-standard\|kickoff-checklist)-core.md` và `guide-`, `mcp-` của topic vào `DICTATES`; `tools/README.md` dòng K24 sửa cùng |
| RW-06 | QA | Nhỏ | `starter/scripts/lib/run-summary.mjs` `runPlaywright`; `run-evidence.mjs` dòng `scope` | (1) Tag của `--serial` khớp mọi test hay không khớp test nào thì một nhóm không có test, Playwright thoát mã 1 ("No tests found"), cả lần chạy báo thoát lỗi dù kết quả đủ; hiện chỉ có cảnh báo. (2) `run-evidence.mjs` vẫn ghi `scope: full` khi người gọi truyền `--grep-invert`, khác `run-tests.mjs` | (1) Nhóm 0 test: ghi `exit_code` của nhóm, không tính vào mã thoát chung, cảnh báo C-04 như hiện tại. (2) Tính `scope` bằng một hàm chung trong `run-summary.mjs` cho cả hai script |
| RW-07 | PM | Nhỏ | `BACKLOG.md`; PW-39 "Vì sao" | Bài học W14 ý 2 (dùng lần chạy sạch cuối sau review làm lần chạy chính thức khi code không đổi) bị bác bên trong PW-39 nhưng không có dòng Bác ở BACKLOG; W5 ý "ghi chú chuyển đổi khi nâng kit" cũng bỏ mà không ghi. `CLAUDE.md` của kit đòi đề xuất chưa nhận vào BACKLOG kèm lý do để không đề xuất lại | Thêm một dòng Bác cho W14 ý 2 (lý do đã có ở PW-39, dòng BACKLOG trỏ tới) và một dòng Hoãn cho ghi chú nâng kit (gắn với RW-01: khi có nhãn `-dev`, đồ án cần biết đổi gì khi nâng) |
| RW-08 | PM | Nhỏ | `doc-standard-core.md` mục 15 "Áp dụng cho"; LPW-17; khung kế hoạch test "Cách dùng" ý 5 | Mục 15 áp cho "ở kit: README, file core và file topic", nhưng chính các file đó dùng mã chưa giải thích ở lần đầu (quy tắc 3): `S-01` (mã phiên nội bộ của đồ án W) ở LPW-17, `R2-13` ở khung kế hoạch test. Áp phạm vi này thì kit tự vi phạm ngay khi phát hành | Ở kit chỉ áp quy tắc 1, 2, 4 của mục 15 (file của kit là danh mục mã, có `sources-core.md` để tra); bỏ `S-01` khỏi LPW-17 ("phiên khám phá đầu tiên" đủ nghĩa) |
| RW-09 | QA | Nhỏ | `kickoff-checklist-core.md` CK-KICKOFF-07 | Dòng Bắt buộc nhận thêm điều kiện mới từ một đồ án (tên gói, phiên bản kit trong lệnh điều phối) mà không ghi "(Khuyến nghị)" ở phần thêm; dòng **Nguồn** ghi "Khuyến nghị cho phần thêm", còn K21 chặn bằng Lỗi. Hiệu lực ở dòng và ở máy kiểm không cùng mức | Ghi "(Khuyến nghị cho tên gói, phiên bản kit; W bài học 2, 3)" trong ô "Xong khi", hoặc nêu lý do để Bắt buộc (máy làm, không tốn người) bằng quyết định chủ kit |
| RW-10 | QA | Nghi ngờ | `rules-web-api-playwright.md` vị trí PW-39 → PW-42 | Khối mới đặt theo chủ đề, giữa các mã cũ (PW-40 sau PW-12, PW-39 sau PW-20); đợt trước thêm mã ở cuối (mục 8). Luật "không chèn" của `doc-standard-core.md` mục 9 có thể chỉ nói về số, cũng có thể nói về vị trí; chưa kiểm được ý định | Chủ kit chốt một câu ở mục 9: "mã mới lấy số trống tiếp theo; khối đặt ở mục theo chủ đề" hay "khối đặt cuối"; K-check theo câu đã chốt |
| RW-11 | PM | Nghi ngờ | `CHANGELOG.md` "Cách đánh số"; hai mục bài học W | Cách đánh số xếp bài học và Khuyến nghị vào số vá (v0.1.1), còn hợp đồng pipeline vào số phụ; hai đợt W có cả hai loại (trường `groups`, `scope` mới của file kết quả là hợp đồng script) và nằm trong v0.2.0 đang làm. Chưa rõ có cần một bản vá trên v0.1.0 cho đồ án đang chạy không | Quyết khi sửa RW-01: nhãn `-dev+sha` đủ cho đồ án mở giữa đợt thì ghi một câu ở "Cách đánh số" là bài học giữa đợt topic đi vào số phụ đang làm |

## Đối chiếu bài học W1 → W18

| Bài học | Đã làm | Ghi chú của lượt soát |
|---|---|---|
| W1 | Có | `_example_targets`, lỗi có chỉ số, test đơn vị đã chạy |
| W2 | Một phần | Ô `<vX.Y.Z>` có, giá trị điền vẫn sai (RW-01) |
| W3 | Có | Đã chạy: tên gói ở cả hai file; K21 bắt ô giữ chỗ |
| W4 | Có | Smoke test id, ô phiếu điền trước khám phá |
| W5, W7 | Không đổi | Đúng; ý ghi chú nâng kit của W5 chưa có dòng BACKLOG (RW-07) |
| W6 | Có | Pipeline bước 1 ý 6 |
| W8 | Có | Core 3.2, phiếu setup-env, khung `intake.md`, phiếu HITL #0 |
| W9, W14 | Có, trừ W14 ý 2 | W14 ý 2 bác trong PW-39, thiếu dòng BACKLOG (RW-07) |
| W10 | Có | PW-42, bảng "Giá trị quan sát trên hệ thống" |
| W11 | Có | Kiểm 4 cảnh báo TC `draft` |
| W12 | Có | `--serial`, `groups`, `scope`, RTM theo TC id; RW-06 nhỏ |
| W13 | Có | PW-40, PW-41, CK-SG-15, 16 |
| W15 | Có | Mục 15, các khung; máy kiểm hẹp (RW-04, RW-05) |
| W16 | Có, trừ README gốc | Khung README gốc hoãn ở BL-39, lý do hợp lý |
| W17 | Có | Chọn luật thay cho bỏ chú thích (BL-37 Bác hợp lý); phạm vi luật quá rộng (RW-02) |
| W18 | Một phần | Chỉ dùng được cho HITL #0, #1 (RW-03) |

## Ý kiến về BACKLOG

- BL-37 (Bác bỏ chú thích khỏi băm): lý do đúng, rẻ hơn và chắc hơn; giữ.
- BL-38 (Hoãn `--serial` cho `run-stability.mjs`): hợp lý, có lệnh thay thế.
- BL-39, BL-40, BL-41 (Hoãn): điều kiện nhận cụ thể, đúng hướng "dựng máy kiểm khi có dữ liệu thật"; BL-40 nên trỏ bảng "Cổng ủy quyền" nếu RW-03 chọn dạng bảng (máy đọc bảng dễ hơn đọc dòng mốc).
- BL-36 tạo và nhận trong cùng phiên bản: chấp nhận được vì hai đợt tách nhau, đã ghi ở `CHANGELOG.md`.

## Thứ tự sửa đề xuất

1. RW-02 (một câu phạm vi ở PW-20), RW-03 (bảng "Cổng ủy quyền"), rồi RW-01 (nhãn phiên bản, có chạy thử copy từ cây chưa commit và từ tag).
2. RW-04 → RW-09 trong cùng vòng sửa; RW-10, RW-11 cần câu chốt của chủ kit.
3. Thêm dòng của biên bản này vào bảng "File" của `reviews/README.md` (K16 báo Lỗi cho tới khi có dòng); biên bản không sửa file khác theo phạm vi của lượt soát.

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-18; chi tiết và số liệu ở `CHANGELOG.md` mục "Vòng sửa sau soát bài học W".

| ID | Xử lý | Trạng thái |
|---|---|---|
| RW-01 | Luật nhãn phiên bản kit ở `pipeline-principles-core.md` mục 7: `vX.Y.Z` khi HEAD đúng tag `kit-vX.Y.Z` và file nguồn của bảng copy sạch; ngược lại `<phiên bản đang làm>-dev+<sha7>`, thêm `.dirty` khi file nguồn có thay đổi chưa commit (chọn `.dirty` thay cho dừng: lần chạy thử của kit chạy trên cây chưa commit). `kickoff-copy.mjs` tính một lần, ghi bản đồ và khuôn trạng thái, in ra; CK-KICKOFF-12, 13, khung `CLAUDE.md` và ai-log chép nhãn đó; K21 so bản đồ, lệnh điều phối, `CLAUDE.md`, mục #1 của ai-log. Chạy thử: in `v0.2.0-dev+01581a9.dirty`; bản clone tạm có tag cho `v9.9.9` | ✅ |
| RW-02 | PW-20 cấm sửa không có giao việc (chú thích, trình bày, đổi tên) sau lần chạy chính thức; sửa có giao việc của bước 5, 6 và vòng sửa testware vẫn làm, kèm lần chạy lại RTM yêu cầu; phạm vi băm ghi theo `run-summary.mjs` (`spec_hashes`, `code_hash`; `tests/data/bugs.ts`, `tests/repro/` ngoài băm); tooling mục 4 trỏ PW-20 | ✅ |
| RW-03 | Một bảng "Cổng ủy quyền" cuối khung `q-and-a.md` (cổng gồm HITL #0 bổ sung, #1, #2, #3; người được ủy quyền, phạm vi, ngày, hạn, ngày xác nhận của chủ đồ án); dòng mốc chỉ trỏ bảng; mục 3, 12.3, khung `intake.md`, CK-FINAL-06, khung kế hoạch test, báo cáo hoàn tất, pipeline web mục 11 trỏ bảng; "Chủ đồ án" định nghĩa ở `glossary-core.md`, ô ở phiếu setup-env mục 5; BL-40 trỏ bảng | ✅ |
| RW-04 | Một định nghĩa: K20 báo Lỗi khi `STEP_PLACEHOLDER` của `check-docs.mjs` khác từng chữ với `check-kit.mjs` hoặc không bắt câu "Không đạt" đầu của `doc-standard-core.md` mục 15 (ca thử). Biểu thức thêm "đợi", "lại", "đến / tới", "chờ / đợi lúc viết code", "sẽ … ở bước n"; đoạn trong dấu `` ` `` bỏ qua. Mốc cổng ("chờ HITL #2") không thêm: thử trên kit cho 11 dòng khớp, đều là giá trị trạng thái hay lịch sử hợp lệ; ghi BL-44 | ✅ |
| RW-05 | K24 kiểm thêm `pipeline-principles-core.md`, `rules-core.md`, `doc-standard-core.md`, `kickoff-checklist-core.md` và `guide-`, `mcp-` của topic; `tools/README.md` sửa cùng. Chứng minh bằng bản kit hỏng tạm ngoài repo (chữ hẹn ở `rules-core.md`, `mcp-web-api-playwright.md`), đã xoá | ✅ |
| RW-06 | Nhóm `--serial` không có test: cảnh báo, bỏ qua nhóm; mã thoát "No tests found" ghi ở `groups` kèm `exit_counted: false`, không tính vào mã thoát; nhóm rỗng có lỗi khác vẫn tính; hai nhóm rỗng thoát 1. `scopeOf` chung cho `run-tests.mjs` và `run-evidence.mjs`. Chạy thử spec giả: `--serial=@nope` và `--serial=@grp` thoát 0; `--grep-invert` ghi `subset:không <tag>` ở cả hai script | ✅ |
| RW-07 | BL-42 Bác W14 ý 2 (lý do từ PW-39, PW-20); BL-43 Hoãn ghi chú chuyển đổi khi nâng kit (W5): chưa đồ án nào nâng kit giữa chừng, nhãn `-dev+sha7` và `CHANGELOG.md` đã cho biết bản kit thật; `sources-core.md` mục 2.8 dòng 5, 9 và 14 trỏ hai dòng | ✅ |
| RW-08 | Sửa chỗ đã nêu: LPW-17 bỏ `S-01`, khung kế hoạch test giải thích R2-13. Phạm vi mục 15 thu về tài liệu của đồ án và khung `template-*` của kit; áp cho mọi README, file core, topic của kit ghi BL-45 (soát toàn kit là việc lớn ngoài vòng sửa) | ✅ |
| RW-09 | CK-KICKOFF-07 ghi "(Khuyến nghị, W bài học 2, 3)" cho tên gói và nhãn phiên bản; K21 báo Cảnh báo cho tên gói giữ chỗ, `<vX.Y.Z>` còn ở lệnh điều phối, nhãn sai dạng, `CLAUDE.md` và ai-log khác nhãn. Giữ Lỗi duy nhất cho bản đồ khác lệnh điều phối: cả hai do script ghi từ một giá trị, khác nhau là sự thật cơ học (sửa tay hay trộn hai bản kit) | ✅ |
| RW-10 | Chủ kit chốt quyết định 33: khối mới đặt theo chủ đề, "không chèn" chỉ nói về số (không chen, không đánh lại, không dùng lại). Luật số ghi một nơi ở `doc-standard-core.md` mục 9; `CLAUDE.md` của kit, `rules-core.md`, `rules-web-api-playwright.md` mục 1, `lessons-learned-core.md` mục 3.3 trỏ về. Không thêm máy kiểm vị trí (vị trí là tự do) | ✅ |
| RW-11 | Chủ kit chốt quyết định 34: phiên bản ghi bài học là thứ yếu, mọi đồ án sau phải đọc được bài học áp dụng; bài học W ghi ở v0.2.0. Kiểm: (a) bảng copy đưa `rules-`, `lessons-learned-` của core và topic vào `docs/qa-kit/`, có trong thứ tự đọc; (b) topic có **Topic nền** nhận cả file của topic nền (bảng copy), thứ tự đọc ở khung `CLAUDE.md`, `AGENTS.md` và thứ tự hiệu lực ở `rules-core.md` mục 1 nay nêu topic nền; (c) ý chung của bài học W: giọng văn, tách ngân sách, cổng ủy quyền đã ở core; chạy thử có giới hạn và không sửa khi không có giao việc thêm ở `pipeline-principles-core.md` mục 6; (d) K17 kiểm (a), (b) trên bản copy giả lập và mục "Đọc trước" | ✅ |

## Lượt 2

Lượt soát 2 (lượt cuối theo luật soát kit), 2026-12-18: chỉ soát phần sửa của RW-01 → RW-11 và lỗi mới do phần sửa gây ra.

- **Mã phát hiện**: RW2-01 → RW2-05 (Nghiêm trọng 0, Lớn 1 đã sửa đúng chỗ, Nhỏ 4)
- **Kết luận**: Đạt
- **Máy kiểm**: `node tools/check-kit.mjs`: Lỗi 0, Cảnh báo 0 trước và sau khi sửa RW2-01; `--stats` khớp `CHANGELOG.md` mục "Vòng sửa sau soát bài học W" (file trong kit 93, quyết định 34, quy tắc topic 42, bài học topic 21, mục checklist của qa-reviewer 100, mục mở và đóng đồ án 29, sơ đồ 19, BACKLOG 45)
- **Chạy thử**: `kickoff-copy.mjs --name=r2-trial` ở thư mục tạm: 59 file, nhãn `v0.2.0-dev+01581a9.dirty` ở bản đồ và khuôn trạng thái, `check-kit --project` 0 Lỗi, 0 Cảnh báo; sửa tạm `kit_version` của lệnh điều phối, `CLAUDE.md`, mục #1 của ai-log: K21 báo 1 Lỗi, 2 Cảnh báo đúng như luật; bản copy đã xoá

### Đối chiếu từng mục sửa

| ID | Kết quả lượt 2 |
|---|---|
| RW-01 | Đạt. `tools/kickoff-copy.mjs` hàm `kitLabel`: tag `kit-vX.Y.Z` ở HEAD và file nguồn sạch cho `vX.Y.Z`; ngược lại `<phiên bản đang làm>-dev+<sha7>`, thêm `.dirty`; `LABEL_RE` trùng từng chữ với K21. Hai điểm nhỏ ở RW2-02, RW2-03 |
| RW-02 | Đạt. PW-20 tách sửa không có giao việc với sửa có giao việc của bước 5, 6; phạm vi băm khớp `TEST_CODE`, `NOT_RESULT_CODE` của `run-summary.mjs` |
| RW-03 | Đạt sau khi sửa RW2-01 |
| RW-04 | Đạt. K20 so dòng `const STEP_PLACEHOLDER` của `check-docs.mjs` với `check-kit.mjs` từng chữ và chạy câu "Không đạt" đầu của mục 15; thử tay: bắt "đợi bước 3 rồi sửa", "chờ lúc viết code", "sẽ được điền ở bước 4"; không bắt "chờ HITL #2" (BL-44). Độ rộng ở RW2-04 |
| RW-05 | Đạt. `DICTATES` của K24 có bốn file core và `guide-`, `mcp-`; `tools/README.md` cùng nội dung |
| RW-06 | Đạt. Nhóm rỗng chỉ bỏ khỏi mã thoát khi có JSON và mọi lỗi là "No tests found"; nhóm rỗng không có JSON hay có lỗi khác vẫn tính; hai nhóm rỗng thoát 1; JSON của nhóm bỏ qua xoá `errors` trước khi gộp. `scopeOf` tính trên tham số của người gọi trước `--grep-invert` mặc định ở cả hai script. Điểm cũ ở RW2-05 |
| RW-07 | Đạt. BL-42, BL-43; `sources-core.md` mục 2.8 dòng 5, 9 và 14 trỏ hai dòng |
| RW-08 | Đạt. LPW-17 không còn `S-01`; khung kế hoạch test giải thích R2-13; BL-45 |
| RW-09 | Đạt. CK-KICKOFF-07 ghi "(Khuyến nghị, W bài học 2, 3)"; K21 chỉ báo Lỗi cho bản đồ khác lệnh điều phối |
| RW-10 | Đạt. Luật số ở `doc-standard-core.md` mục 9, các chỗ khác trỏ về |
| RW-11 | Đạt. K17 kiểm `rules-`, `lessons-learned-` của core, topic, topic nền trên bản copy giả lập và mục "Đọc trước" của khung `CLAUDE.md`; `AGENTS.md` mục 1, `rules-core.md` mục 1 nêu topic nền |

### Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Xử lý |
|---|---|---|---|---|---|
| RW2-01 | PM | Lớn | `core/pipeline-principles-core.md:137`; `core/template-intake-core.md:19` | Luật mới của RW-03 bắt dòng mốc của mọi cổng ủy quyền, gồm HITL #2, chỉ ghi "ủy quyền cho <agent>, xem bảng Cổng ủy quyền". Mốc HITL #2 của topic web là cột `status` của `test-cases.csv` (pipeline web mục 11, `pipeline-principles-core.md` mục 7 "Mốc cổng nằm trong file có commit"): ghi câu đó vào ô thay `approved` thì bảng chạy tiếp và `check-docs.mjs` không còn thấy TC đã duyệt | Đã sửa đúng chỗ: mốc dạng câu (HITL #0, #1, #3) ghi câu trỏ bảng; mốc dạng giá trị máy đọc (cột `status` ở HITL #2) giữ giá trị của cổng, ủy quyền chỉ ghi ở bảng. Ghi ở `CHANGELOG.md` mục "Vòng sửa sau soát bài học W". `check-kit` 0 Lỗi, 0 Cảnh báo |
| RW2-02 | QA | Nhỏ | `tools/kickoff-copy.mjs:131-132`; `core/pipeline-principles-core.md:351` | Khi `CHANGELOG.md` không có tiêu đề "(đang làm)" (commit ngay sau khi phát hành), nhãn lấy "Phiên bản hiện tại" thành `vX.Y.Z-dev+<sha7>`, đọc như bản trước phát hành của một phiên bản đã phát hành; mục 7 không nói đường lùi này. Tag theo topic `kit-v0.2.0-<topic>` (quyết định chủ kit 28) không cho nhãn sạch; nhãn `-dev+sha7` vẫn truy được nên chấp nhận được | Ghi BACKLOG khi viết ghi chú nâng kit (BL-43): mở tiêu đề "(đang làm)" ngay sau mỗi tag, hoặc mục 7 nêu đường lùi |
| RW2-03 | QA | Nhỏ | `tools/kickoff-copy.mjs:178` | `.dirty` chỉ xét file nguồn của bảng copy; `kickoff-copy.mjs` tự biến đổi nội dung (ghép `tools:`, khung bản đồ) nhưng sửa chưa commit ở chính script không làm nhãn thành `.dirty` | Thêm `tools/kickoff-copy.mjs` vào danh sách xét `.dirty` ở lần sửa sau |
| RW2-04 | QA | Nhỏ | `tools/check-kit.mjs:889`; K24 `DICTATES` | Nhánh "quan sát ở bước n" và "sẽ … ở bước n" cũng khớp câu tả quy trình hay lịch sử ("Kết quả quan sát ở bước 3: 200", "healer sẽ sửa ở bước 5"); K24 báo Lỗi ở file pipeline, rules, nên câu tả quy trình hợp lệ viết sau này có thể bị chặn. Hiện kit 0 dòng khớp | Theo dõi cùng BL-44; gặp chặn sai thì thu hẹp nhánh "sẽ" hoặc hạ K24 về Cảnh báo cho file pipeline |
| RW2-05 | QA | Nhỏ | `starter/scripts/run-evidence.mjs:51-53` | Có từ trước vòng sửa: feature API chạy evidence mặc định bỏ `@bad-login`, nhưng `scopeOf` chỉ biết `@full`; với `--include-full` lần chạy evidence ghi `scope: full` dù thiếu nhóm `@bad-login`, có thể thành lần chạy gốc của RTM (RTM có cảnh báo TC thiếu ở lần chạy gốc) | Lần sửa sau: `scopeOf` nhận danh sách tag bị bỏ mặc định, hoặc lần chạy evidence bỏ `@bad-login` ghi `default:không @bad-login` |

### Kết luận lượt 2

Đạt. Mười một mục sửa đúng và đủ; một lỗi Lớn do phần sửa RW-03 gây ra (RW2-01) đã sửa đúng chỗ theo luật soát kit, không mở lượt 3. Bốn mục Nhỏ không chặn phát hành, làm ở lần sửa sau hoặc ghi `BACKLOG.md` kèm lý do khi commit.
