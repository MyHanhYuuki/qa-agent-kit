# Soát cụm 8a của kit v0.2 (topic security-web-api), project-manager và qa-reviewer

Lượt soát duy nhất của topic `security-web-api` trước vòng sửa (quyết định chủ kit 23), hai vai trong một lượt, hai kết luận.

- **Ngày**: 2026-12-19
- **Mã phát hiện**: R8A-01 → R8A-15 (Nghiêm trọng 1, Lớn 3, Nhỏ 11)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Đi tiếp sau khi sửa
- **Chỉ ở kit**: không copy sang đồ án

## Phạm vi và bằng chứng

- **Phạm vi**: phần chưa commit trên `ed10143`: `topics/security-web-api/**`, `agents/executor-zap.md`, `commands/qa-orchestrator-security-web-api.md`, và phần sửa chung trong `git diff` (`AGENTS.md`, bảng copy của `kickoff-checklist-core.md`, `sources-core.md` mục 2.9, `CHANGELOG.md`, `BACKLOG.md`, K4, K21, K22 của `check-kit.mjs`, link ở `topics/web-api-playwright`). Đối chiếu: hướng dẫn QA v0.2 mục 3, bản gộp hướng dẫn v0.2 (bảng cổng G-05, D-2, D-3, D-4, mục 5 dòng 8a), bản tóm nguồn chính thức của topic (đọc 2026-12-19).
- **Máy kiểm**: `node tools/check-kit.mjs`: Lỗi 0, Cảnh báo 0 trước và sau vòng sửa; `--stats` khớp `CHANGELOG.md` (quy tắc topic 15, họ `CK-SEC` 13 mục, agent 10, lệnh điều phối 2, sơ đồ 23, mục checklist của qa-reviewer 113).
- **Đọc code**: `check-target.mjs`, `run-zap.mjs`, spec mẫu, `known-vulns.ts`, test đơn vị, đối chiếu `run-tests.mjs`, `check-docs.mjs`, `build-rtm.mjs`, `run-evidence.mjs`, `run-stability.mjs`, `playwright.config.ts` của topic nền.
- **Chạy thử** (sau vòng sửa): mục "Xử lý sau review".
- **Riêng tư**: không thấy đường dẫn máy, tên máy, email thật hay khoá trong phần thêm; host lạ trong test đơn vị là tên `example`.
- **Nguồn cấm, văn phong**: không trích nguồn đã gỡ; STRIDE (Nghi ngờ ở hướng dẫn) không đưa vào topic. Không thấy lối nói chuyện, xưng hô hay lời dặn agent trong tài liệu topic và khung RoE; mã ở khung RoE đi kèm nội dung.
- **Không bundle**: Juice Shop và ZAP chỉ có tên ảnh, digest, link, giấy phép (MIT, Apache-2.0).

## Đánh giá chung

Nội dung khớp hướng dẫn: 15 quy tắc `SEC-` (ba luật an toàn Bắt buộc theo quyết định chủ kit 25), họ `CK-SEC` 13 mục, HITL #0 gồm RoE và luật đích theo bảng cổng G-05, `executor-zap` theo D-3, Juice Shop cục bộ + Playwright + ZAP theo D-4, mã chuẩn kèm phiên bản, mọi sự thật về ZAP, Juice Shop, CVSS, WSTG đối chiếu được với bản tóm nguồn trừ ba chỗ nhỏ (R8A-09). Máy kiểm đích từ chối đúng mọi dạng host lạ đã thử. Chỗ chặn là đường đi của lần chạy chính thức: spec của feature đặt ở `tests/security/` và tên feature đuôi `-security`, trong khi mọi script chạy của topic nền đọc `tests/specs/<feature>.spec.ts` và chọn project `api` theo đuôi `-api`, nên bước `[4]` không chạy được (R8A-01). Ba chỗ Lớn còn lại: thứ tự quét trái SEC-04, giới hạn thời gian không giữ được quét chủ động, và lần quét API đi theo địa chỉ server khai trong tài liệu OpenAPI mà máy kiểm đích không xét.

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| R8A-01 | QA | Nghiêm trọng | `pipeline-security-web-api.md`:145, 190, 267; `tooling-security-web-api.md`:36–37, 57, 120; `setup-env-security-web-api.md`:43; lệnh điều phối :29, 158 | Spec của feature ở `tests/security/<feature>-api.spec.ts`, tên feature `<hệ thống>-<nhóm>-security`. `run-tests.mjs`:19, `run-evidence.mjs`:20, `run-stability.mjs`:18, `check-docs.mjs`:65 chỉ đọc `tests/specs/<feature>.spec.ts`; `run-tests.mjs` chọn project `api` khi tên đuôi `-api`. Đã chạy: `npm run test:run -- juice-shop-basket-authz-security --official` dừng "Không thấy tests/specs/…" | Spec của feature ở `tests/specs/<feature>.spec.ts`; tên feature thêm `-api` khi chỉ qua API (vd `juice-shop-basket-authz-api`); `tests/security/` giữ `known-vulns.ts` và spec mẫu |
| R8A-02 | QA | Lớn | `pipeline-security-web-api.md`:15, sơ đồ 2.1, thẻ bước 4, 4z, bảng chạy tiếp; lệnh điều phối bảng bước, luật 2; `executor-zap.md` điều kiện vào | SEC-04 (và hướng dẫn QA SEC-04) chốt thứ tự quét thụ động → test có chủ đích → quét chủ động; pipeline đặt cả `[4z]` sau `[4]`, nên quét thụ động chính thức chạy sau test có chủ đích | `[4z]` hai phần trong cùng vòng chạy: quét thụ động trước `[4]`, quét chủ động (khi RoE cho) và xác minh cảnh báo sau `[4]`; sửa sơ đồ, thẻ bước, bảng chạy tiếp, lệnh, agent |
| R8A-03 | QA | Lớn | `run-zap.mjs`:293; `rules-security-web-api.md`:54; `tooling-security-web-api.md`:74 | SEC-04 ghi giới hạn thời gian bằng `-T`, nhưng theo tài liệu ZAP `-T` chỉ là phút tối đa chờ ZAP khởi động và quét thụ động; job activeScan mặc định không giới hạn. Hết giờ của `spawnSync` chỉ dừng Docker CLI: đã chạy bản thử với hạn 20 giây, container `zap-…` vẫn "Up" sau khi script thoát. Quét chủ động không có giới hạn thật | Container mang tên riêng; hết giờ hay lỗi thì `docker rm -f`; sửa câu `-T` ở quy tắc và tooling |
| R8A-04 | QA | Lớn | `run-zap.mjs`:238–241 (chế độ `api`) | Máy kiểm đích xét URL tài liệu OpenAPI, không xét địa chỉ server khai trong tài liệu (`servers[].url`, `host` của Swagger 2.0). Lần quét API gửi request theo các địa chỉ đó (zap-api-scan.py có tùy chọn `-O` để ghi đè host trong tài liệu; điểm này chưa có trong bản tóm nguồn). Tài liệu trên đích được phép khai server ngoài thì quét chủ động tới bên thứ ba, trái SEC-02 (Bắt buộc) | Sau mọi kiểm tại máy, đọc tài liệu (không theo chuyển hướng), lấy địa chỉ server (JSON; YAML đọc theo dòng), mỗi địa chỉ qua `assertAllowed`; địa chỉ tương đối tính theo URL tài liệu |
| R8A-05 | QA | Nhỏ | `run-zap.mjs`:236, 286; `check-target.mjs` `loadTargets` | Đầu vào sai không dừng rõ: `qa-targets.json` hỏng làm `run-zap.mjs` ném lỗi kèm stack, mã 1; `--minutes=abc` thành `-m NaN`, `--minutes` lớn hơn `maxMinutes` thì chắc chắn hết giờ; đích không có scheme (`127.0.0.1:3000`) không khớp gì, chặn mọi lần chạy mà không nói lý do | Bắt lỗi `loadTargets` (mã 2); `--minutes` số nguyên 1 → `maxMinutes`; đích không phân tích được thì dừng mã 2 kèm dạng cần, thêm test đơn vị |
| R8A-06 | QA | Nhỏ | `run-zap.mjs`:258; `rules.tsv`:5 | Dòng `OUTOFSCOPE` bỏ cảnh báo trên URL khớp biểu thức mà không cần lý do, người duyệt: đường nới oracle ngoài kiểm của SEC-05. Cột thứ ba là biểu thức nên không ghi lý do cùng dòng được | Lý do và người duyệt ở dòng chú thích ngay trên dòng `OUTOFSCOPE`; script từ chối khi thiếu; chú thích của `rules.tsv` nêu |
| R8A-07 | PM | Nhỏ | `check-target.mjs`:156; `run-zap.mjs` `run.json` | Biến `QA_ALLOWED_TARGETS` thay danh sách đích đã duyệt mà `run.json` không ghi nguồn danh sách, người soát CK-SEC-01 không thấy lần quét chạy ngoài `qa-targets.json` | Ghi `targetsFrom` (`qa-targets.json` hay biến) vào `run.json`; tooling mục 4 nêu |
| R8A-08 | QA | Nhỏ | `tooling-security-web-api.md`:73 | Câu "thêm `--add-host <alias>:host-gateway` cho Docker Engine trên Linux" gợi ý `host-alias` dùng được trên Linux; bản tóm nguồn: tài liệu ZAP đưa địa chỉ cầu `docker0` cho Linux, mà cổng chỉ mở trên `127.0.0.1` của máy chủ không nghe ở cầu đó | Linux dùng `network: "container"`; `host-alias` ghi là cách của Docker Desktop |
| R8A-09 | QA | Nhỏ | `glossary-security-web-api.md`:29, 24; spec mẫu :79; `setup-env-security-web-api.md`:41 | Ba câu vượt bản tóm nguồn: CWE "của MITRE" (bản gộp mục 5 ghi CWE là Nghi ngờ cho 8a); `API3:2023` "gán hàng loạt" (bản tóm chỉ có tên mục); nhóm `WSTG-ATHN`, `WSTG-SESS`, `WSTG-ERRH` (bản tóm chỉ kiểm `WSTG-ATHZ-04`, `WSTG-INPV-01`) | Viết lại theo nguồn đã đọc: CWE ghi chưa đọc trang chính thức; API3 theo tên mục; phạm vi WSTG theo số mục 4.x đã kiểm ở hướng dẫn QA mục 3.2.3 |
| R8A-10 | QA | Nhỏ | `setup-env-security-web-api.md`:28 | Ô OpenAPI ghi "Không có ở Juice Shop"; đọc thử `GET /api-docs/` trên bản cục bộ trả 200 (Swagger UI), dù không có URL tài liệu riêng để ZAP nhập | Ghi đúng quan sát: có Swagger UI `/api-docs`, không có URL tài liệu riêng; giữ `scope=out` cho quét API |
| R8A-11 | PM | Nhỏ | `starter/README.md`; spec mẫu | Spec mẫu ghi dữ liệu lên đích (đăng ký tài khoản, một tài khoản gửi kèm vai `admin`), SEC-12 yêu cầu dựng lại container sau test ghi dữ liệu; README code mẫu và chú thích spec không nói | Một dòng ở README code mẫu và chú thích đầu spec |
| R8A-12 | QA | Nhỏ | `glossary-security-web-api.md`:16 | "Quét thụ động: chỉ đọc request và phản hồi đi qua (spider, ZAP baseline)": spider gửi request duyệt trang | Viết lại: phân tích request, phản hồi đi qua, không gửi đòn; spider vẫn gửi request duyệt trang |
| R8A-13 | PM | Nhỏ | `topics/security-web-api/README.md`:86 | Danh sách file của topic nền không copy thiếu README (K4 và bản copy thật: `readme-web-api-playwright.md` không có ở `docs/qa-kit/`) | Thêm README vào danh sách |
| R8A-14 | QA | Nhỏ | `security/zap/rules.tsv`:4 | Chú thích bảo sinh danh sách luật bằng cờ `-g` của ZAP ở lần chạy thử, nhưng `run-zap.mjs` từ chối mọi cờ lạ, không có đường truyền `-g` | Thêm cờ `--gen-rules` (chỉ với `--draft`) hoặc ghi lệnh `docker run` riêng ở tooling |
| R8A-15 | QA | Nhỏ | `tools/check-kit.mjs` K22 | K22 bỏ qua mọi `*.unit.ts` của code mẫu, không chỉ test của máy kiểm đích; một test đơn vị sau này mang URL công khai làm giá trị mặc định sẽ lọt | Chỉ bỏ qua test đơn vị nhập `check-target` hay `target-guard` |

## Đối chiếu với hướng dẫn

| Mục hướng dẫn | Đã làm | Ghi chú |
|---|---|---|
| QA 3.3 SEC-01 → SEC-15 | Có | Đổi số theo `rules-security-web-api.md` mục "Nguồn"; SEC-07 gộp vào SEC-06; SEC-15 mới (ứng dụng huấn luyện) |
| QA 3.5 CK-SEC-01 → 13 | Có | Một họ chia theo mục, thay ba họ đề xuất của PM |
| QA 3.6 vòng đời cảnh báo, nhãn | Có | Sơ đồ 2.2, nhãn `false-positive`, `needs-manual-verify`, `out-of-scope` |
| QA 3.7 định nghĩa xong | Có | Nhóm 1, nhóm 2 cho sản phẩm thật và Juice Shop |
| QA 3.9, bản gộp G-05 | Có | HITL #0 gồm RoE (quyết định 30), luật đích là lục giác, cổng chỉ ở `127.0.0.1` |
| Bản gộp D-2 | Có | Ba luật an toàn Bắt buộc; phần còn lại Khuyến nghị hay Bắt buộc theo nguồn P |
| Bản gộp D-3 | Có | `executor-zap`; không có agent red team (BL-27) |
| Bản gộp mục 5 dòng 8a | Một phần | Mã `WSTG-ATHZ-04` kiểm ở bản tóm nguồn; CWE vẫn Nghi ngờ (R8A-09); STRIDE không đưa vào |
| QA 3.2.4 thứ tự quét | Sửa | R8A-02 |

## Thứ tự sửa đề xuất

1. R8A-01 (đường dẫn spec và tên feature), rồi R8A-02 (thứ tự quét) vì cùng sửa sơ đồ, thẻ bước, bảng chạy tiếp, lệnh điều phối.
2. R8A-03, R8A-04 trong `run-zap.mjs`, chạy thử từ chối và hết giờ; R8A-05 → R8A-13 cùng vòng.
3. R8A-14, R8A-15 cần thiết kế thêm: vào BACKLOG.
4. Thêm dòng của biên bản này vào bảng "File" của `reviews/README.md`.

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-19; số liệu ở `CHANGELOG.md` mục "Vòng sửa sau soát cụm 8a".

| ID | Xử lý | Trạng thái |
|---|---|---|
| R8A-01 | Spec của feature ở `tests/specs/<feature>.spec.ts`, tên feature thêm `-api` khi chỉ qua API (`juice-shop-basket-authz-api`); `tests/security/` giữ `known-vulns.ts` và spec mẫu; sửa pipeline (bảng vai, thẻ bước 3, mục 7), tooling (cây thư mục, lệnh, mục 6), setup-env, lệnh điều phối, README code mẫu. Chạy thử: spec mẫu chép vào `tests/specs/juice-shop-basket-authz-api.spec.ts`, `npm run test:run -- juice-shop-basket-authz-api --official` chạy ở project `api`, 3 test, "bug đã biết 3" (ca hiệu chuẩn) | ✅ |
| R8A-02 | `[4z]` hai phần: quét thụ động trước `[4]`, quét chủ động và xác minh sau `[4]`; sơ đồ 2.1 thêm nút quét thụ động, thẻ bước 4 và 4z, bảng vai, bảng chạy tiếp (dòng `zap-baseline-*` trước `run-*.json`), lệnh điều phối (bảng bước, luật 2), `executor-zap.md`, `agents/README.md` | ✅ |
| R8A-03 | `run-zap.mjs` đặt tên container, hết giờ hay mã khác 0, 1 thì `docker rm -f`; `run.json` ghi `timedOut`. Chạy thử với hạn 20 giây: bản cũ để container chạy tiếp, bản sửa không còn container. SEC-04, tooling mục 4 sửa câu `-T` | ✅ |
| R8A-04 | Chế độ `api`, sau mọi kiểm tại máy: đọc tài liệu không theo chuyển hướng, mỗi `servers[].url` (JSON hay YAML) và `host` của Swagger 2.0 qua `assertAllowed`. Chạy thử với tài liệu giả trên `127.0.0.1`: server ngoài ở JSON, YAML, Swagger 2.0 đều bị từ chối (mã 2); server tương đối `/api` qua kiểm và chạy tới `docker run`. SEC-02, tooling mục 4 nêu | ✅ |
| R8A-05 | `loadTargets` lỗi thì mã 2; `--minutes` số nguyên 1 → `maxMinutes` (thử `abc`, `99`: mã 2); đích không phải `scheme://host:cổng` thì dừng mã 2, test đơn vị mới (7 test của máy kiểm đích) | ✅ |
| R8A-06 | Dòng `OUTOFSCOPE` cần "lý do:", "duyệt:" ở dòng chú thích ngay trên; thử dòng thiếu: mã 1; chú thích `rules.tsv`, tooling mục 4 nêu | ✅ |
| R8A-07 | `run.json` ghi `targetsFrom`; tooling mục 4 nêu | ✅ |
| R8A-08 | Tooling mục 4 tách hai cách mạng; Linux dùng `network: "container"` | ✅ |
| R8A-09 | CWE ghi chưa đọc trang chính thức; BOPLA, chú thích spec theo tên mục `API3:2023`; phạm vi WSTG ở setup-env theo số mục 4.4 → 4.8 | ✅ |
| R8A-10 | Ô OpenAPI ghi Swagger UI `/api-docs`, không có URL tài liệu riêng | ✅ |
| R8A-11 | README code mẫu và chú thích đầu spec nêu việc dựng lại container | ✅ |
| R8A-12 | Dòng "Quét thụ động" của glossary viết lại | ✅ |
| R8A-13 | README topic thêm README vào danh sách file không copy của topic nền | ✅ |
| R8A-14 | BL-51 (Hoãn): cần chọn giữa cờ mới của script và lệnh riêng; lần chạy thử đầu của đồ án thật cho thấy cần hay không | BACKLOG |
| R8A-15 | BL-52 (Hoãn): code mẫu hiện chỉ có hai test đơn vị của máy kiểm đích; thu hẹp khi topic sau thêm test đơn vị khác | BACKLOG |

**Chạy thử sau vòng sửa**: bản copy mới bằng `kickoff-copy.mjs --name=review-trial` ở thư mục tạm, 72 file, 9 agent; `npm ci`, typecheck, lint 0 lỗi; 23 test đơn vị pass; `check:docs --repo` 0 lỗi, 0 cảnh báo; `check-kit --project` Lỗi 0, Cảnh báo 0; `check-target` chặn bản demo công khai (mã 1). Lần chạy gửi request ghi lên Juice Shop cục bộ (đăng ký, spider), nên container được dựng lại sau đó; bản copy đã xoá. `node tools/check-kit.mjs` của kit: Lỗi 0, Cảnh báo 0.
