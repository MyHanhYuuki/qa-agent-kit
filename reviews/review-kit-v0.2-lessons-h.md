# Soát bài học đồ án H của kit v0.2, project-manager và qa-reviewer

Lượt soát duy nhất của đợt đưa bài học đồ án hiệu năng H về kit, hai vai, hai kết luận.

- **Ngày**: 2026-12-23
- **Phiên bản soát**: `614d51c`
- **Mã phát hiện**: RH-01 → RH-07 (Nghiêm trọng 0, Lớn 2, Nhỏ 5)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Đi tiếp sau khi sửa
- **Chỉ ở kit**: không copy sang đồ án
- **Lượt**: 1 / 1 (quyết định chủ kit 23)

## Phạm vi và bằng chứng

- **Phạm vi**: `git show 614d51c` (31 file: core, agent `intake`, máy kiểm của kit, topic hiệu năng và code mẫu, một dòng ở phiếu setup-env bảo mật, `BACKLOG.md`, `CHANGELOG.md`); đối chiếu bảng bài học H1 → H18 của đồ án H (chỉ đọc) và `core/sources-core.md` mục 2.12; bằng chứng ở repo đồ án H (`nfr.csv`, `scenarios.csv`, `slo.md`, chỉ đọc).
- **Mã phát hiện**: họ `RH-nn` mới, chỉ trích trong `reviews/` như `RS-`, `RW-`; trích ở file khác thì thêm vào `core/sources-core.md` mục 7 trước.
- **Mức**: theo `core/doc-standard-core.md` mục 4; Lớn là phải sửa trong vòng sửa, Nhỏ là nên sửa trong vòng sửa hoặc ghi `BACKLOG.md` kèm lý do.
- **Máy kiểm**: `node tools/check-kit.mjs` sau khi thêm biên bản này: Lỗi 2, Cảnh báo 0, đúng như dự kiến (K16 thiếu dòng của biên bản ở bảng "File" của `reviews/README.md`; K8 số "File trong kit" ở `CHANGELOG.md` chưa tính biên bản). Không còn chuỗi token cũ của test trong `topics/`.
- **Kiểm bằng chạy (bản copy mới, thư mục tạm ngoài repo, đã xoá sau khi soát)**: `node tools/kickoff-copy.mjs --topic=performance-k6` (62 file); `npm ci`; `npm test` 56 test pass; `npm run lint` 19 file, 0 lỗi. `DOCKER_CONTEXT=default`, QuickPizza cục bộ theo `docker-compose.yml` của code mẫu, chỉ `localhost`.
  - Smoke nháp `npm run k6 -- step0-smoke --scn=SCN-01 --draft`: k6 exit 0, `thresholds-ok`, 28 iteration, 116 request, `docker stats` 180 mẫu, phủ 94 %. `run-<UTC>.json` có `host_before`, `host_after` (4 container của máy, gồm 2 container ngoài đồ án), `app_log` (480 dòng, `INFO` 480, `top_errors` rỗng), ba khoá `http_req_duration{journey:pizza,phase:early|mid|late}` (10, 9, 9 mẫu).
  - Soak nháp ngắn (feature tạm, NFR `soak` p95 và `checks`, `constant-arrival-rate` 5 iteration/giây, 45 s, 5/20 VU): k6 exit 0, `thresholds-ok`, 225/225 iteration, bỏ 0, 722 request, `docker stats` 270 mẫu, phủ 96,6 %. Ba phần mỗi phần 75 mẫu; `phaseRows` đọc đúng bản ghi thật (một dòng `pizza`, đổi -0,2 %). `host_before` không có `error`; `app_log` 3 647 dòng.
  - Không lộ token: `Token <16+ ký tự>`, `setup_data` không có trong `.json`, `.md`, `.log` của hai lần chạy.
  - Cỡ log ứng dụng: `docker logs` của lần soak 45 s là 1 053 612 byte (khoảng 4,7 KB mỗi iteration, mọi request đều ghi một dòng `INFO`). `spawnSync` với `maxBuffer` nhỏ hơn cỡ log trả `ENOBUFS`, `status` null (RH-01).
  - Dọn: `docker compose --profile tools down -v`, giữ ảnh; bản copy đã xoá.

## Đánh giá chung

Đợt sửa đưa đủ 18 bài học về đúng đích ghi ở `sources-core.md` mục 2.12: mỗi dòng đích kiểm được ở file và mục đã ghi, phần thêm có nhãn hiệu lực Khuyến nghị kèm nguồn H, ba phần hoãn có dòng BL-61 → BL-63 với điều kiện nhận đo được. Code mẫu đúng ở phần chính và đã chạy thật lần đầu trong lượt soát này: tag `phase`, `host_before`, `host_after`, `app_log` có đủ trong `run-<UTC>.json` của smoke nháp và soak nháp, không lộ token; 56 test, lint đạt. Hai chỗ chặn: `app_log` sẽ mất lặng lẽ ở chính các lần chạy dài cần nó (RH-01), và kết cục "quan sát" của stress, spike không có đường tới định nghĩa xong khi NFR của hình đã duyệt (RH-02).

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| RH-01 | QA | Lớn | `topics/performance-k6/starter/scripts/run-k6.mjs:206-207`; `scripts/lib/docker.mjs:9` (`maxBuffer` 64 MiB) | `app_log` đọc cả log ứng dụng của lần chạy bằng một `docker logs` đồng bộ. QuickPizza ghi một dòng `INFO` cho mọi request: đo thật 4,7 KB mỗi iteration. Soak 30 phút ở 10 iteration/giây của đồ án H (`SCN-10`) là khoảng 84 MB, stress 8 phút (`SCN-08`) khoảng 60–70 MB, vượt 64 MiB: `spawnSync` trả `ENOBUFS`, `docker()` trả mã 3, `app_log` thành `null` không kèm lý do. Đúng ở lần dài, nơi bài học 16 cần log nhất, tính năng mất lặng lẽ; khác `hostSnapshot` (ghi `error` khi lỗi) | Đọc log theo luồng (`spawn` + đọc từng dòng, gộp ngay bằng `logSummary` tăng dần), hay ghi `docker logs` ra file trong `test-results/` rồi đọc theo dòng; khi lỗi ghi `app_log: { error }` như `host_before`. Thêm test đơn vị: tóm tắt luồng lớn hơn ngưỡng bộ đệm vẫn đủ số dòng. Tooling mục 5 ghi trường `app_log` có thể là `{ error }` |
| RH-02 | PM, QA | Lớn | `topics/performance-k6/pipeline-performance-k6.md:372` (mục 6.1, ý stress, spike), `:441` (mục 11, định nghĩa xong); `tooling-performance-k6.md:156`; `agents/executor-k6.md:72` | Mục 6.1 mới nói `canary-abort`, `load-not-delivered` ở stress, spike là "kết quả quan sát", không loại lần chạy, không phải `env-issue`; nhưng `build-slo` không tính hai kết cục này, nên NFR đã duyệt của hình đó ở lại N/A hay "chưa đủ bằng chứng", trong khi định nghĩa xong (mục 11) đòi mọi NFR đã duyệt có đạt hay không đạt. Đúng ca của đồ án H: spike chạy 3 lần đều `load-not-delivered`, `slo.md` của đồ án để NFR-6, NFR-7 (đã duyệt) ở N/A. Kit không chỉ đường đi tiếp (ai quyết, ghi ở đâu). Bảng nhãn mục 6.1 không có nhãn cho "quan sát", mà `executor-k6.md:72` bảo "ghi nhãn" cho đúng hai kết cục đó | Mục 6.1: kết cục quan sát của hình có NFR đã duyệt vào phần câu hỏi của phiếu HITL #3 (không phải bug); người duyệt chọn (a) đổi NFR của hình thành quan sát theo PF-16 (`approved` = `no`, lý do ở `q-and-a.md`), (b) chạy lại sau khi sửa cấu hình VU theo LPF-04 (HITL #2 bổ sung), hay (c) ghi "không đạt" kèm lý do khi hệ thống ngừng trả lời. Mục 11 nêu đường này; `executor-k6.md:72` ghi "không gắn nhãn của bảng 6.1, ghi là quan sát" và trỏ mục 6.1 |
| RH-03 | QA | Nhỏ | `checklist-performance-k6.md:31` (CK-PF-18); `pipeline-performance-k6.md:283` (bước 2) | Khung mô hình tải mục 4 (`template-workload-model-performance-k6.md:60`) tách: `preAllocatedVUs` của load, soak theo nhịp × W mong đợi; stress, spike theo nhịp đỉnh × W ở ngưỡng. CK-PF-18 và ý mới ở bước 2 ghi `preAllocatedVUs`, `maxVUs` "của mỗi kịch bản" theo nhịp đỉnh × W ở ngưỡng. Người soát theo CK-PF-18 sẽ báo lỗi một mô hình tải làm đúng khung; nguồn H bài học 15 cũng chỉ nói `ramping-arrival-rate` | CK-PF-18 và bước 2 trỏ đúng hai dòng của khung mục 4: `maxVUs` mọi hình theo nhịp đỉnh × W ở ngưỡng; `preAllocatedVUs` theo nhịp đỉnh × W ở ngưỡng cho stress, spike, theo W mong đợi cho load, soak |
| RH-04 | QA | Nhỏ | `rules-performance-k6.md:56` (PF-16 ý 2); `checklist-performance-k6.md:30` (CK-PF-17); `pipeline-performance-k6.md:281`; `tooling-performance-k6.md:238`; khung mô hình tải mục 6 | "Mỗi hình có NFR có ca đối chứng cùng hình" đọc nguyên văn thì gồm cả hình chỉ quan sát 1 lần, mà PF-16 ý 3 để NFR của hình đó không duyệt và kịch bản `nfr_ids` trống. Ca đối chứng cho hình đó không làm được: `check-k6` K6-3 từ chối ngưỡng của dòng chưa duyệt, `--control=NFR-n` đòi NFR nằm trong `nfr_ids` (`run-k6.mjs:154`) | Viết "mỗi hình có NFR đã duyệt" ở năm chỗ; PF-16 ý 3 thêm "hình chỉ quan sát không cần ca đối chứng" |
| RH-05 | QA | Nhỏ | `topics/performance-k6/starter/scripts/build-slo.mjs:111`, `:155` | `phaseRows` nhận mọi lần chạy chính thức có `shape` `soak`, gồm ca đối chứng soak (bơm chậm 500 ms và lỗi 20 % theo khuôn `SCN-06`) và lần chạy không tính (`run-error`, loại bằng `--exclude`). Mục "Theo phần của lần chạy" vì vậy in p95 của ca đối chứng cạnh lần soak thật, không có cột vai hay cột "tính"; người đọc xu hướng dễ lấy nhầm | Lọc `role !== 'control'` và chỉ lần hợp lệ theo `runValidity`, hay thêm cột "Vai", "Tính vào kết luận" như bảng "Lần chạy"; thêm ca đỏ ở test đơn vị (soak đối chứng không vào bảng theo phần) |
| RH-06 | PM, QA | Nhỏ | `core/pipeline-principles-core.md:322-325` (mục 4.4, ý "Gộp lượt 2"); `agents/qa-reviewer.md:277` | Luật mới để cổng của người duyệt phần đã sửa trước khi lượt 2 kiểm phần đó, nhưng chưa nói khi lượt 2 gộp thấy phần sửa chưa đạt thì cổng vừa duyệt xử lý thế nào (sửa lại file đã duyệt cần mở lại cổng). Agent qa-reviewer chỉ biết mục `## Kiểm lại lượt 2` trong biên bản của chính bước đó, không biết mục `## Kiểm lại lượt 2 của <bước trước>` ở biên bản bước sau, nên dễ bỏ sót phần kiểm gộp | Thêm một ý ở mục 4.4: lượt 2 gộp còn Nghiêm trọng hay Lớn thì sửa, và file đã qua cổng bị đổi thì cổng đó mở lại theo dạng "bổ sung n" của mục 3. `qa-reviewer.md:277` thêm mục kiểm gộp, trỏ mục 4.4 |
| RH-07 | PM | Nhỏ | `CHANGELOG.md:382` (tiêu đề mục "Bài học đồ án H") và ý **Chạy thử** | Tiêu đề ghi ngày 2026-12-24, trong khi commit, bảng bài học của đồ án H và dòng `H` của `sources-core.md` mục 1 ghi 2026-12-23. Ý **Chạy thử** ghi phần code mới "chưa qua lần chạy k6 thật ở kit"; lượt soát này đã chạy thật (mục "Phạm vi và bằng chứng") | Sửa ngày thành 2026-12-23; vòng sửa ghi kết quả chạy thật (smoke nháp, soak nháp 45 s, trường mới có đủ) thay cho câu "chưa qua" |

## Đối chiếu bài học H1 → H18

| Bài học | Đã làm | Ghi chú của lượt soát |
|---|---|---|
| H1 | Có | PF-16, LPF-03, khuôn `nfr.csv` tách NFR-1 `load`, NFR-4 `soak`; `check-k6` cảnh báo (`scoringShapes`, test đỏ với `*`, `smoke;load;soak`); CK-PF-17; bước 1 |
| H2 | Có | Khuôn `SCN-06`; câu "mỗi hình có NFR" gồm cả hình chỉ quan sát (RH-04) |
| H3 | Một phần, có hoãn | PF-16 ý 3, phiếu setup-env mục 4, khung mục 5 cột "Số lần", mục 11; BL-61 |
| H4 | Có | Khung mục 4 dòng `maxVUs`, RAM của k6; LPF-04; CK-PF-18 lệch khung ở `preAllocatedVUs` (RH-03) |
| H5 | Có | Khung mục 3, 4 (trần dữ liệu, công thức, câu hỏi); LPF-05; CK-PF-18 |
| H6 | Có | Bước 3, tooling mục 4; agent script-gen-k6 đã có `--draft --control=NFR-n` |
| H7 | Có, đã chạy thật | `host_before`, `host_after` có 4 container (2 ngoài đồ án), không `error` |
| H8 | Có, đã chạy thật | Ba khoá `phase` mỗi phần 75 mẫu ở soak 45 s; `phaseRows` đọc đúng bản ghi thật; bảng gồm cả ca đối chứng (RH-05) |
| H9 | Có | Core mục 3, khung `q-and-a.md`, bảng cổng mục 5.1 (pipeline web, bảo mật cũng có mục 5.1) |
| H10 | Có | Khung `intake.md` ý 10, agent `intake`, LC-25 |
| H11 | Một phần, có hoãn | CK-KICKOFF-02, mục "Cách điền" hai phiếu; BL-62 |
| H12 | Có | `check-docs` luật 11 bỏ qua `reviews/`, test đỏ và xanh; câu ngoài `reviews/` vẫn cảnh báo (lựa chọn có lý do ở mục 2.12) |
| H13 | Có, thiếu đường đi tiếp | Mục 6.1, tooling mục 4; định nghĩa xong và executor-k6 chưa theo (RH-02) |
| H14 | Có | Token giả dựng lúc chạy; K5 thêm hai mẫu, `check-kit` K5 0; tooling ý quét bí mật; LC-26 |
| H15 | Một phần, có hoãn | Khung mục 4, LPF-04, mục 6.1; BL-63 |
| H16 | Có, đã chạy thật ở lần ngắn | `app_log` đủ ở hai lần nháp; mất ở lần dài (RH-01) |
| H17 | Có | Core mục 4.4, ba điều kiện; thiếu xử lý khi lượt 2 gộp còn lỗi, agent qa-reviewer chưa theo (RH-06) |
| H18 | Có | Ngưỡng 45 % bỏ, giữ kiểm độ trải; test pass |

## Ý kiến của project-manager

- **Phạm vi đợt**: chia đúng theo quyết định chủ kit 34: bài học 9, 10, 11, 14, 17 vào core, khung, máy kiểm của kit; phần còn lại vào topic. Ba phần hoãn (BL-61 → BL-63) có lý do (đổi khuôn máy đọc, file lớn) và điều kiện "đồ án hiệu năng thứ hai" đo được.
- **Đường đi của kết luận**: RH-02 cần chốt trước topic database, vì kiểu "kết cục không chấm NFR nhưng là câu trả lời" sẽ gặp lại; đề xuất đi qua HITL #3 như câu hỏi, không thêm nhãn mới.
- **Ghi chép**: `CHANGELOG.md` đủ số liệu, khớp `--stats`; ngày tiêu đề lệch (RH-07). Câu "chưa qua lần chạy k6 thật" nay có bằng chứng của lượt soát để thay.

## Ý kiến của qa-reviewer

- **Code mẫu**: thay đổi nhỏ, có test đơn vị cho từng hàm mới (`phaseOf`, `scoringShapes`, `parseHostSnapshot`, `logSummary`, `phaseRows`), chú thích ghi bài học. Test đơn vị không bắt được RH-01 vì dùng chuỗi nhỏ; cỡ log chỉ thấy khi chạy thật và đo.
- **Oracle**: tag `phase` chỉ báo cáo, không có threshold nào trên nó; `phaseRows` chỉ đọc soak. Ca đối chứng soak lọt vào bảng theo phần là chỗ duy nhất có thể làm sai cách đọc xu hướng (RH-05).
- **Nhất quán**: luật mới (PF-16, CK-PF-17, 18, khung mô hình tải, bước 1, 2) gần như khớp nhau; hai lệch chữ ở RH-03, RH-04.

## Thứ tự sửa đề xuất

1. RH-01 (đọc log theo luồng, ghi `error`, test với log lớn), RH-02 (đường đi của kết cục quan sát qua HITL #3, mục 11, executor-k6).
2. RH-03, RH-04 sửa chữ cùng một commit; RH-05 kèm test đơn vị; RH-06 ở core và agent qa-reviewer.
3. RH-07 cùng dòng `CHANGELOG.md` của vòng sửa; thêm dòng của biên bản này vào bảng "File" của `reviews/README.md` và cập nhật "File trong kit" (K16, K8).

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-23 (quyết định chủ kit 23); ghi ở `CHANGELOG.md` mục "Vòng sửa sau soát bài học H (2026-12-23)" cùng commit của vòng sửa. RH-02 chọn đường của project-manager: kết cục quan sát đi qua HITL #3 như câu hỏi, không thêm nhãn mới; chỉ đường "không đạt" cần code (`build-slo --decide`), hai đường còn lại dùng cột `approved` và HITL #2 bổ sung đã có.

- **Chạy thử**: test đỏ trước khi sửa code (RH-01, RH-02, RH-05: hàm mới chưa có, test hỏng); code mẫu 59 test đơn vị pass (+3), `npm run lint` 19 file 0 lỗi; bản copy mới `kickoff-copy.mjs --topic=performance-k6` (62 file) ở thư mục tạm ngoài repo, `npm ci`, 59/59, `check:docs` 0 lỗi, `check-kit --project` 0 Lỗi, 0 Cảnh báo; bản copy đã xoá. Vòng sửa không chạy Docker: hành vi mới có test đơn vị với tiến trình giả.
- **Máy kiểm**: `node tools/check-kit.mjs` sau vòng sửa: 0 Lỗi, 0 Cảnh báo (K8 "File trong kit" 160 → 161 sửa cùng dòng vòng sửa; ba dòng dài của K20 tách ý).
- **Mã trong file đi sang đồ án**: code mẫu và tài liệu topic trích nguồn H (bài học 2, 8, 13, 16), không trích mã `RH-nn` (biên bản chỉ ở kit).

| ID | Xử lý | Trạng thái |
|---|---|---|
| RH-01 | `run-record.mjs`: `createLogSummary` (tóm tắt tăng dần, dòng cắt giữa hai đoạn vẫn đúng), `logSummary` dùng lại. `docker.mjs`: `streamLogSummary` đọc `docker logs` bằng `spawn` theo luồng, tóm tắt stdout và stderr riêng rồi gộp, ghi `bytes`; mã thoát khác 0, lỗi khởi động, hết giờ thì trả `{ error }`. `run-k6.mjs` ghi `app_log` luôn có `container`, `since`, kèm tóm tắt hay `error`. Test: tiến trình giả ghi 70 000 dòng (khoảng 70 MB, trên 64 MiB) và 3 dòng `ERROR` ở stderr, đếm đủ; tiến trình thoát 1 và lệnh không có đều ra `error`. Tooling mục 5 ghi trường `bytes` và `{ error }` | ✅ |
| RH-02 | Pipeline mục 6.1: hai kết cục không gắn nhãn của bảng; hình có NFR đã duyệt thì vào câu hỏi `Qn` của phiếu HITL #3, ba đường (a) `approved` = `no` theo PF-16, (b) chạy lại sau khi sửa cấu hình VU theo LPF-04 qua `Chốt HITL #2 (bổ sung n)`, (c) "không đạt" bằng `npm run slo -- <feature> --decide=NFR-n --q=Qn --reason=…`. Mục 5.1 dòng HITL #3, mục 11 thêm ý định nghĩa xong (không để N/A) và miễn ca đối chứng đỏ cho NFR đi đường (c). `build-slo.mjs`: `decideNfr` ghi `slo-decisions.json` (từ chối NFR chưa duyệt, `--q` sai dạng, lý do trống, không có lần stress, spike với hai kết cục, NFR đã có lần hợp lệ chấm); `sloRows` áp quyết định chỉ khi NFR còn N/A; ô kết luận in `Qn` và lý do. Tooling mục 4, 5, agent `executor-k6` (không gắn nhãn, ghi quan sát, không tự chạy `--decide`), lệnh điều phối, README code mẫu. Test đơn vị: N/A khi chưa quyết, "không đạt" kèm `Qn`, các ca từ chối, `buildSlo` đọc file | ✅ |
| RH-03 | CK-PF-18 và bước 2 trỏ hai dòng của khung mô hình tải mục 4: `maxVUs` mọi hình theo nhịp đỉnh × W ở ngưỡng; `preAllocatedVUs` như vậy ở stress, spike, theo W mong đợi ở load, soak | ✅ |
| RH-04 | "Mỗi hình có NFR đã duyệt" ở PF-16 ý 2, CK-PF-17, bước 2, tooling mục 5, khung mô hình tải mục 6; PF-16 ý 3 và CK-PF-17 thêm: hình chỉ quan sát không cần ca đối chứng | ✅ |
| RH-05 | `phaseRows(runs, validity)` chỉ nhận lần soak tính vào kết luận theo `runValidity`, bỏ `role` `control`; câu dẫn của mục "Theo phần của lần chạy" và tooling mục 4 ghi điều này. Test đỏ: soak đối chứng và soak `run-error` có tag `phase` không vào bảng | ✅ |
| RH-06 | `pipeline-principles-core.md` mục 4.4 thêm ý: lượt 2 gộp còn Nghiêm trọng hay Lớn thì sửa như mục 4.2, file đã qua cổng bị đổi thì cổng mở lại dạng "bổ sung n" của mục 3. `agents/qa-reviewer.md` mục khuôn biên bản thêm mục `## Kiểm lại lượt 2 của <bước trước>`, trỏ mục 4.4 | ✅ |
| RH-07 | Tiêu đề mục "Bài học đồ án H" ghi 2026-12-23; ý **Chạy thử** thay câu "chưa qua lần chạy k6 thật" bằng số của smoke nháp và soak nháp 45 s của lượt soát; mục vòng sửa mới trước `## v0.1.0`; dòng biên bản ở bảng "File" của `reviews/README.md`, "File trong kit" 161 | ✅ |
