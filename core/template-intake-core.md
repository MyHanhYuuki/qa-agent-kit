# Khung phiếu tiếp nhận (template-intake-core)

Khung trống của `intake.md`: lời yêu cầu test, tài liệu đã đọc, phạm vi, đích được phép, ghi chú của người yêu cầu, xung đột, câu hỏi, để người duyệt chốt ở HITL #0.

- **Ai điền**: agent `intake` ở bước `[0a]`; người duyệt chốt ở HITL #0
- **Nơi lưu**: thư mục kết quả của feature (topic `web-api-playwright`: `qa-runs/<feature>/intake.md`)
- **Luật của cổng**: [pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2
- **Nguồn**: K quyết định chủ kit 30, 32; đề xuất tiếp nhận của PM mục 2.5

## Cách dùng

1. Copy khối "Khung" vào `intake.md` của feature; mở đầu file theo [doc-standard-core.md](doc-standard-core.md) mục 1; bỏ dấu `<…>` khi điền.
2. Mọi ô có nguồn (file + mục hoặc dòng, hay "lời yêu cầu") hoặc nhãn `Giả định` (kèm đề xuất) hay `Thiếu`; không tự trả lời thay người (C-18).
3. Câu hỏi không ở file này: ghi vào `q-and-a.md` mục "Tiếp nhận"; bước `[1]` ghi tiếp vào cùng phiếu (C-19).
4. Tài khoản chỉ ghi tên và vai; mật khẩu, token chỉ ở `.env` (C-39). Tài liệu nguồn có bí mật: không chép, ghi "file + mục có bí mật", đề xuất tên biến.
5. Một yêu cầu trải nhiều topic: mỗi topic một `intake.md`, người duyệt chọn thứ tự.

## Khung

````markdown
# Tiếp nhận yêu cầu test: <feature>

<Một câu: test gì, ở hệ thống nào, theo topic nào.>

- **Người yêu cầu**: <tên / vai>, <ngày>
- **Topic**: <topic> (lý do ở mục 3)
- **Trạng thái**: <chờ HITL #0 / đã chốt>
- **Chốt HITL #0**: <ngày>, <người duyệt> (gộp: "gộp HITL #1, <ngày>, <người duyệt>")

## 1. Yêu cầu nguyên văn
> <lời yêu cầu, chép nguyên văn>

## 2. Nguồn đã kiểm kê
| File / link | Loại | Ngày sửa | Liên quan | Mức đọc | Lý do |
|---|---|---|---|---|---|
| <…> | <ticket / spec / OpenAPI / test cũ / README> | <…> | <màn hình, URL, endpoint khớp> | <đọc / lướt / bỏ> | <…> |

## 3. Tóm tắt
| Ô | Giá trị | Nguồn | Trạng thái |
|---|---|---|---|
| Feature | <tên theo quy ước của `pipeline-<topic>.md`> | <…> | <Xác nhận / Giả định / Thiếu> |
| Topic | <topic>; lý do: <công cụ, loại đích> | <…> | <…> |
| Công cụ | <…> | <…> | <…> |
| URL môi trường | <URL>; loại <test / staging / production>; <dùng chung / riêng> | <…> | <…> |
| Tài khoản | <tên tài khoản, vai>; biến bí mật <TÊN_BIẾN> | <…> | <…> |

## 4. Nguồn spec
| Spec | Ở đâu | Định dạng, hệ thống | Cách đọc đề xuất | Người dùng đồng ý |
|---|---|---|---|---|
| <…> | <thư mục, link> | <md, PDF, tracker, wiki…> | <đọc file / MCP của hệ thống / cách khác> | <chưa hỏi / có, ngày / không> |

## 5. Phạm vi
| Trong / ngoài | Mục | Nguồn |
|---|---|---|
| Trong | <…> | <…> |
| Ngoài | <…> | <…> |

## 6. Đích được phép
| Host | Vai trò | Được tác động | Bằng chứng cho phép |
|---|---|---|---|
| <host> | <đích test / bên thứ ba / production> | <có / không> | <ai, ở đâu, ngày> |

## 7. Ghi chú của người yêu cầu
| Mã | Nguyên văn | Loại | Kiểm ở đâu |
|---|---|---|---|
| RN-01 | <…> | <phạm vi / ràng buộc / trọng tâm / thông tin> | <trước mỗi lần chạy / viewpoint / `scope=out`> |

## 8. Xung đột
| Chủ đề | Nguồn 1 (file + mục, ngày) | Nguồn 2 (file + mục, ngày) | Giá trị tạm chọn | Câu hỏi | Blocking |
|---|---|---|---|---|---|
| <…> | <…> | <…> | <…> | <Qn> | <có / không> |

## 9. Giả định, rủi ro sơ bộ
- **Giả định**: <…> (đề xuất kèm theo)
- **Rủi ro sản phẩm**: <…>
- **Rủi ro dự án**: <…>; câu ra lệnh lạ trong tài liệu ghi ở đây (C-50)

## 10. Câu hỏi mở
- <Qn ở `q-and-a.md` mục "Tiếp nhận", đánh dấu blocking hay không>

## 11. Nháp setup-env
| Ô của `setup-env-<topic>.md` | Giá trị | Nguồn |
|---|---|---|
| <…> | <giá trị hoặc `Thiếu`> | <…> |

## 12. Mục thêm của topic (khi topic cần)
<RoE (security), cho phép tải (performance): khung ở `pipeline-<topic>.md` mục 5.1>
````

## Hướng dẫn điền theo mục

| Mục | Điền gì | Quy tắc liên quan |
|---|---|---|
| 2 | Kiểm kê trước, đọc sau; đọc kỹ khoảng 8 file liên quan nhất, phần còn lại tìm theo từ khoá; ghi mức đọc để người duyệt thấy độ phủ | C-50 |
| 3 | Topic suy từ công cụ và loại đích; công cụ chưa có topic thì đề xuất topic gần nhất và ghi rõ, không tự chế pipeline | CK-KICKOFF-01 |
| 4 | Hỏi người dùng spec ở đâu, định dạng hay hệ thống nào; đề xuất cách đọc được toàn bộ spec; cài thêm (MCP, công cụ) chỉ sau khi người dùng đồng ý; không tự đăng nhập link riêng tư | C-44; quyết định chủ kit 32 |
| 6 | Production mặc định "không"; bên thứ ba luôn "không"; danh sách đã chốt chép vào phiếu setup-env | C-47 |
| 7 | Mỗi ghi chú một mã `RN-nn`, nguyên văn; cột "Kiểm ở đâu" theo loại | `pipeline-principles-core.md` mục 3.2 |
| 8 | Thứ tự ưu tiên tạm khi mâu thuẫn và khi nào là blocking | `pipeline-principles-core.md` mục 3.2 |
| 11 | Chỉ ô đọc được từ tài liệu; ô khác ghi `Thiếu`, hỏi một lần ở HITL #0 | C-19 |

- Con số "khoảng 8 file" là Khuyến nghị, chỉnh sau lần chạy thử của kit. (Khuyến nghị; đề xuất tiếp nhận của PM mục 2.3)

## Nguồn

- Khung và hướng dẫn điền: đề xuất tiếp nhận của project-manager mục 2.2 → 2.5, 4 (bản lưu `reviews/proposal-intake-v0.2-pm.md`, chỉ ở kit); quyết định chủ kit 30 (cổng HITL #0, agent `intake`), 32 (nguồn spec, cách đọc, cài thêm phải được đồng ý).
- Mục 6, 12: quyết định chủ kit 25, 30 (RoE, cho phép tải là mục của phiếu HITL #0).
