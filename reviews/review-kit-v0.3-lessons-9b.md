# Soát bài học đồ án F của kit v0.3 (topic api-fuzzing-schemathesis), project-manager và qa-reviewer

Lượt soát duy nhất (quyết định chủ kit 23) của đợt đưa bài học đồ án F về kit, hai vai.

- **Ngày · Phiên bản soát**: 2026-12-25 · bản chưa commit trên `75e6d7f`
- **Mã phát hiện**: RL9B-01 → RL9B-07 (Nghiêm trọng 0, Lớn 2, Nhỏ 5)
- **Kết luận**: qa-reviewer: Cần sửa; project-manager: Đi tiếp sau khi sửa
- **Lý do**: RL9B-01, RL9B-07
- **Chỉ ở kit**: không copy sang đồ án

## Phạm vi và bằng chứng

- **Phạm vi**: `git status`, `git diff` trên `75e6d7f`: code mẫu (`repro.py`, `check_docs.py`, `check_fuzz.py`, `build_rtm.py`, `diff_versions.py`, `run_tests.py`, `lib/nc.py`, `lib/report.py`, `lib/scope.py`, `lib/sut.py`, test NC của bộ mẫu, `defects.md` của bộ mẫu, workflow CI, `tools/strip_debug_pages.py` mới, `tests/unit/test_project_lessons.py` mới, `test_checkers.py`, `test_records.py`), tài liệu topic (pipeline, tooling, setup-env, quy tắc FZ-03, CK-FZ-21, bài học, README topic và code mẫu), lệnh điều phối của topic, khung báo cáo hoàn tất của core, `core/sources-core.md` (nguồn F, mục 2.18), `BACKLOG.md`, `CHANGELOG.md` mục "Cụm 9b-L".
- **Đối chiếu**: danh sách ứng viên bài học 1 → 13 của đồ án F (giữ ngoài repo kit); repo đồ án ở commit đóng `d3441a5` và các commit CI sau đó (chỉ đọc): `triage.md`, `defects.md`, `evidence/bugs/BUG-06/`, `tools/strip_debug_pages.py`, workflow ở `717f8e8`.
- **Mã phát hiện**: họ `RL9B-nn` mới, chỉ trích trong `reviews/` như `RL9A-`.
- **Mức**: theo `core/doc-standard-core.md` mục 4; Lớn phải sửa trong vòng sửa, Nhỏ nên sửa trong vòng sửa hoặc ghi `BACKLOG.md` kèm lý do.
- **Máy kiểm**: `node tools/check-kit.mjs` trước vòng sửa: Lỗi 3 (K8, số liệu của `CHANGELOG.md`), Cảnh báo 2 (K20).
- **Chạy thử**: test đỏ viết trước (10 ca ở `test_project_lessons.py`, 1 ca ở `test_checkers.py`; đỏ trên code cũ, xanh sau khi sửa; ca của `tools/strip_debug_pages.py` viết cùng công cụ), 126 test đơn vị (trước đợt: 114) của code mẫu chạy trên bản chép ở thư mục tạm, venv cài từ `requirements.lock --require-hashes`. Bản chép gỡ trọn bộ mẫu (`"features": {}`): trước khi sửa `1 failed, 113 passed` và CF-1 1 lỗi; sau khi sửa test đơn vị xanh (1 skip có lý do), `check_fuzz.py`, `check_docs.py` 0 lỗi. Trên bản chép dữ liệu của đồ án: `repro.py` chọn ca 201 của BUG-06 (trước: ca 409); RTM ghi AC-5 "Không đạt" chỉ với bug Critical của nó (trước: "Đạt", 8 bug trên cả hai AC). Ảnh Schemathesis ghim chạy với uid lạ (`--user 1234:1234`, có và không `HOME`) trên Docker Desktop: ghi đủ bốn báo cáo, lỗi chỉ do kết nối.
- **Riêng tư, văn phong**: không thấy đường dẫn máy, tên người dùng máy, email ngoài noreply, JWT, tên nguồn đã gỡ hay câu trích trò chuyện trong phần thêm; đường dẫn máy trong test đơn vị dựng lúc chạy.

## Đánh giá chung

Mười ba bài học có đích cụ thể; mọi chỗ đổi code có ca đỏ viết trước, và bốn chỗ được chứng minh thêm trên dữ liệu thật (bản chép gỡ bộ mẫu, dữ liệu của đồ án, ảnh ghim). Quyết định hoãn phần code của bài học 5, 6 và `repro.py --version` có lý do đọc được từ code và điều kiện nhận. Chỗ còn chặn: workflow của code mẫu chưa mang cách đã chứng minh trên runner cho bài học 13, và máy kiểm của kit còn Lỗi ở số liệu.

## Phát hiện

| ID | Vai | Mức | Chỗ | Vấn đề | Sửa đề xuất |
|---|---|---|---|---|---|
| RL9B-01 | QA | Lớn | `starter/.github/workflows/checks.yml`; `lib/sut.py` `user_args()` | Bản đầu của đợt bỏ sửa ở workflow, chỉ dựa vào `docker run --user` ở `sut.py`, chưa chạy trên runner. Đồ án cần ba lượt CI đỏ (mở quyền; `sudo -E` bị bỏ qua; `sudo` đặt lại umask 022) trước khi xanh ở lượt thứ tư: code mẫu phải mang cách đã xanh, kèm in stderr của `st` | Chép nguyên cách đã xanh vào workflow (chạy bằng root, `umask 0000` trong `sudo`, trả quyền sở hữu, in 25 dòng cuối của `stderr.txt`); `user_args()` không thêm `--user` khi chạy bằng root để CI đúng cách đã chứng minh; `--user` ghi "chưa chứng minh trên runner"; BL cho việc bỏ `sudo` |
| RL9B-02 | QA | Nhỏ | `commands/qa-orchestrator-api-fuzzing-schemathesis.md` bảng lệnh; pipeline bước 6 | Dòng lệnh tái hiện bug không có `--case=<id ca>` mới | Thêm tuỳ chọn ở cả hai chỗ |
| RL9B-03 | QA | Nhỏ | `lib/sut.py` `start_proxy` | Proxy NC-2 chạy bằng người dùng của ảnh với `test-results/` gắn ghi được, khác container `st`; proxy của đồ án ghi file sẽ gặp cùng lỗi của bài học 13 | Thêm `user_args()` cho proxy; ca test |
| RL9B-04 | QA | Nhỏ | `build_rtm.py` đọc cột Severity | Ô có thêm chữ (vd `Critical (P1)`) không khớp thang nên AC thành "Cần xem lại" thay vì "Không đạt" | Lấy từ đầu của ô; ca test dùng `Critical (P1)` |
| RL9B-05 | PM | Nhỏ | Tooling mục 4 `build_rtm.py` | RTM có thêm kết luận "Đạt, có bug mở" nhưng không nói báo cáo hoàn tất đếm cột "AC met" thế nào | Ghi: chỉ đếm "Đạt"; AC "Đạt, có bug mở" nêu ở mục bug |
| RL9B-06 | PM | Nhỏ | LFZ-20 dòng **Xử lý**; pipeline mục 12, tooling mục 4 | Dòng văn xuôi trên 400 ký tự (K20); LFZ-20 chưa ghi số lượt CI cần để xanh, là bằng chứng chính của bài học | Tách mỗi ý một dòng; ghi bốn lượt sửa, ba lượt đỏ |
| RL9B-07 | PM | Lớn | `CHANGELOG.md` | K8 Lỗi 3: bảng số liệu (bài học topic 12, file 388) và dòng số liệu của cụm 9b (dải `LFZ-01` → `LFZ-12`) chưa theo số đếm; chưa có mục "Cụm 9b-L" | Thêm mục "Cụm 9b-L" lấy số từ `--stats`; sửa bảng và dòng của cụm 9b |

## Đối chiếu bài học 1 → 13

| Bài học | Đã làm | Ghi chú của lượt soát |
|---|---|---|
| 1 | Có, tài liệu | Pipeline mục 7, phiếu setup-env mục 4; đổi feature gợi ý không cần vì phần thêm đã ghi rõ |
| 2 | Có, tài liệu | Bộ câu tìm kiếm năm ý, oracle hai chiều ở bảng PR; LFZ-13 |
| 3 | Có | `PROPERTY_GUARDS`; đỏ và hết đỏ trên bản chép gỡ bộ mẫu |
| 4 | Có | `features: {}` hợp lệ, CF-1 chéo với `qa-runs/`; đỏ và hết đỏ trên bản chép gỡ bộ mẫu |
| 5 | Có, tài liệu | Pipeline mục 5.2; cảnh báo máy hoãn BL-94, khuôn bảng ủy quyền là của core |
| 6 | Có, tài liệu | Pipeline mục 6.1, README code mẫu; khai PR đỏ đã duyệt hoãn BL-93 |
| 7 | Có | Bug theo cột AC, AC có bug mở; bộ mẫu đổi severity sang thang C-16; RL9B-04, RL9B-05 nhỏ |
| 8 | Có | `cases_of`, cột "Id ca", `--case`; RL9B-02 nhỏ |
| 9 | Có | `nc.falsifying()` ở lib, luật 7 nhận `\\` nhân đôi |
| 10 | Có, phần chữ ký | `diff_versions.py` liệt kê `Stateful tests`, method ngoài đặc tả; cột "Bản" của bug ghi ở pipeline bước 6; `repro.py --version` hoãn BL-95 |
| 11 | Có | Khung báo cáo cách dùng ý 11, nhãn Source; ngưỡng riêng bác BL-96 |
| 12 | Có | Gỡ thân HTML dài khi công bố, CF-12, `tools/strip_debug_pages.py` ngoài `CODE_PATHS` (ca test kiểm), FZ-03, CK-FZ-21 |
| 13 | Có sau vòng sửa | `report.stderr_head()`; workflow theo RL9B-01 |

## Ý kiến về BACKLOG

- BL-93 → BL-95, BL-97 (Hoãn): điều kiện nhận cụ thể, gắn với đồ án thứ hai hay một lần CI xanh.
- BL-96 (Bác): ngưỡng 85 từ là luật chung của `doc-standard-core.md`; giữ để không đề xuất lại.

## Xử lý sau review

Vòng sửa duy nhất, 2026-12-25; chi tiết ở `CHANGELOG.md` mục "Cụm 9b-L", dòng "Vòng sửa".

| ID | Xử lý | Trạng thái |
|---|---|---|
| RL9B-01 | Workflow chép nguyên cách đã xanh trên runner của đồ án (đoạn `sudo --preserve-env` → `sudo chown` giống từng ký tự), in 25 dòng cuối của mỗi `stderr.txt` khi lần nháp lỗi; `user_args()` trả rỗng khi chạy bằng root, ca test thêm; pipeline mục 12, tooling mục 2, 6, phiếu setup-env, LFZ-20 tách hai cách (CI đã chứng minh, `--user` chưa chứng minh trên runner); BL-97 Hoãn | ✅ |
| RL9B-02 | Lệnh điều phối và pipeline bước 6 có `[--case=<id ca>]` | ✅ |
| RL9B-03 | `start_proxy` thêm `user_args()`; ca test kiểm lệnh `docker run` của proxy | ✅ |
| RL9B-04 | Severity lấy từ đầu của ô; ca test dùng `Critical (P1)`, xanh | ✅ |
| RL9B-05 | Tooling mục 4: cột "AC met" chỉ đếm "Đạt" | ✅ |
| RL9B-06 | Tách dòng ở LFZ-20, pipeline mục 12, tooling mục 4; LFZ-20 ghi bốn lượt sửa | ✅ |
| RL9B-07 | `CHANGELOG.md` mục "Cụm 9b-L"; bảng số liệu và dòng của cụm 9b theo `--stats` | ✅ |
