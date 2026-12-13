# Đề xuất bổ sung của đợt hợp nhất v0.1 (bản lưu)

Bản lưu 41 đề xuất bổ sung ADD, AGT, TPL của đợt hợp nhất v0.1, trước khi PM và QA soát.

- **Ngày**: 2026-12-11
- **Trạng thái từng mã**: `core/sources-core.md` mục 7.2; đích ở mục 2.6; mục hoãn ở `BACKLOG.md`
- **Đổi khi lưu**: tên file, tên đồ án riêng thành mô tả, ký hiệu mức thành chữ
- **Chỉ ở kit**: không copy sang đồ án

## Bản gốc: Đề xuất bổ sung cho qa-agent-kit

Danh sách thực hành nên thêm vào qa-agent-kit, rút từ repo tham khảo anhdang28 và nguồn công khai uy tín, đã đối chiếu để không trùng nội dung kit đang có.

- **Số đề xuất**: 41 (Cao 15, Trung bình 18, Thấp 8)
- **Độ tin cậy**: 9 đã kiểm chứng toàn bộ, 9 kiểm chứng một phần với nguồn chính thức, 23 chưa kiểm chứng (thực hành từ repo tham khảo)
- **Nguồn**: repo anhdang28 (testing-with-ai, AI-testing, playwright-automation-testing, api-testing, github-workflow-for-qa, qa-testing-templates); playwright.dev; istqb.org (CTFL v4.0.1); OWASP API Security Top 10 2023; GitHub Docs
- **Phạm vi**: web E2E + API bằng Playwright, quy trình QA cho đội AI agent
- **Trạng thái**: chờ PM và QA duyệt, chưa sửa file nào của kit

## Quy ước

- Mỗi mục: mã đề xuất, nội dung viết sẵn để dán (lời văn riêng, không chép nguyên văn repo tham khảo), nguồn, lý do kit chưa có, ưu tiên, độ tin cậy.
- Repo anhdang28 không có giấy phép và phần lớn sinh bằng AI; một số con số trong đó là số minh họa. Chỉ lấy ý tưởng, mọi con số cụ thể từ đó đều ghi rõ là tham số tự chọn.
- `testing-with-ai` và `AI-testing/02-qa-skills-and-agents` gần như trùng nhau; chỉ trích `testing-with-ai`.
- Nội dung ISTQB lấy từ bản PDF CTFL v4.0.1 tải từ istqb.org, đọc trực tiếp các mục 1.4.1, 1.4.3, 1.5.3, 2.2.3, 4.4.2, 5.1.3, 5.3.1, 5.3.2.
- ISO/IEC/IEEE 29119-3: không đọc được bản chuẩn; chỉ dùng câu syllabus CTFL 5.3.2 nói chuẩn này có mẫu báo cáo tiến độ (test status report) và báo cáo hoàn tất.

## core/rules-core.md

### ADD-01: Gắn nhãn nguồn cho mọi expected và chặn TC phụ thuộc câu hỏi chưa chốt
- **Nội dung**:
  - Mỗi quy tắc nghiệp vụ và expected trong tài liệu test mang đúng 1 nhãn: `CONFIRMED` (có trong requirement, Q&A đã trả lời, tài liệu API), `INFERRED` (suy ra, chưa ai xác nhận), `OPEN` (thiếu hoặc mâu thuẫn, đã thành câu hỏi trong `q-and-a.md`).
  - `INFERRED` có rủi ro từ Medium trở lên phải đưa vào phiếu HITL #1, không tự nâng thành `CONFIRMED`.
  - TC có expected phụ thuộc câu hỏi chưa trả lời ghi `[PENDING Qn]` ở câu đầu cột `notes`: được viết code, không được chạy chính thức, RTM không tính TC này vào AC "Đạt".
  - Khi câu trả lời về: bỏ nhãn `PENDING`, sửa expected theo đúng câu trả lời (không hẹp hơn, xem bài học #18), rồi mới chạy.
- **Nguồn**: `anhdang28/testing-with-ai/RULES.md` (§10), `anhdang28/testing-with-ai/skills/spec-refinement/SKILL.md`, `anhdang28/testing-with-ai/workspace-template/OPEN-QUESTIONS.md`
- **Vì sao chưa có trong kit**: kit có "Không tự giả định, ghi vào `q-and-a.md`" (test-design) và R14 về phiếu câu hỏi, nhưng không có nhãn phân biệt điều suy ra với điều đã xác nhận, cũng không có cơ chế chặn TC dựa trên câu hỏi còn mở (đã tìm "INFERRED", "PENDING", "giả định", "suy luận" trong agents/ và core/).
- **Ưu tiên**: Cao
- **Độ tin cậy**: chưa kiểm chứng (thực hành từ repo tham khảo, chưa thử trong đồ án)

### ADD-02: Trích dẫn bằng mốc bền, không bằng số dòng trơn
- **Nội dung**:
  - Khi trỏ tới code hay kết quả trong review, triage, bug report: dùng mốc không trôi theo chỉnh sửa: TC id, tên test, `file :: tên hàm / tên method`, run id, commit SHA.
  - Số dòng chỉ được dùng kèm commit SHA (`<file>:<dòng> @ <sha7>`), vì sửa file là số dòng lệch.
  - Bên sửa không tìm thấy chỗ được trỏ: tìm theo mốc bền trước, không kết luận "không có lỗi".
- **Nguồn**: `anhdang28/testing-with-ai/RULES.md` (§7 Anti-Drift Anchoring), `anhdang28/testing-with-ai/skills/root-cause-debug/SKILL.md`
- **Vì sao chưa có trong kit**: `qa-reviewer.md` mục 1 yêu cầu bằng chứng dạng "file:dòng" mà không gắn phiên bản; kit không có quy ước neo theo SHA hay tên hàm (đã tìm "SHA", "file:dòng" trong agents/).
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

### ADD-03: Số liệu trong báo cáo: mẫu số 0 ghi N/A, không có tuyên bố chưa đo
- **Nội dung**:
  - Tỉ lệ có mẫu số bằng 0 (chưa có TC, chưa có test tự động) ghi `N/A`, không bao giờ ghi 100%.
  - Không viết lợi ích chưa đo ("nhanh gấp 5 lần", "tiết kiệm 70%", "không còn bug"); chỉ ghi số đo thật kèm cách đo (bổ sung cho R4).
  - Tỉ lệ pass luôn đặt cạnh độ phủ: "12/20 AC đã kiểm, cả 12 đạt", không viết "100% pass" khi còn AC chưa kiểm.
- **Nguồn**: `anhdang28/testing-with-ai/skills/test-reporting/SKILL.md`, `anhdang28/testing-with-ai/skills/test-reporting/references/coverage-metrics-contract.md`
- **Vì sao chưa có trong kit**: R4 yêu cầu đo ≥ 3 lần và RTM không tính skip là đạt, nhưng kit không có luật mẫu số 0 và không cấm câu lợi ích chưa đo (đã tìm "N/A", "100%" trong core/ và build-rtm.mjs).
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng (luật suy luận, không cần nguồn chuẩn; con số ví dụ trong repo tham khảo là minh họa)

### ADD-04: Không chạy được thì ghi NOT RUN, không suy ra PASS
- **Nội dung**:
  - Agent không chạy được test (thiếu server, thiếu quyền, cổng mạng bị chặn, hết ngân sách request) ghi `Not run` hoặc `Blocked`, kèm lệnh đã thử và lỗi nguyên văn.
  - Không kết luận "đạt" từ việc đọc code, từ server giả (stub) hay mock; kết quả với stub chỉ là kiểm thử code test, ghi rõ như vậy.
  - Lỗi xảy ra trong fixture trước khi request đầu tiên tới sản phẩm (vd không mở được cổng) là lỗi môi trường, không phải bug và không phải pass.
- **Nguồn**: `anhdang28/api-testing/03-ai/review-playbook.md` (Guardrail cho repo public), `anhdang28/playwright-automation-testing/docs/05-debug-ci.md` (tình huống `listen EPERM`)
- **Vì sao chưa có trong kit**: R30 cấm báo "xong" khi chưa kiểm chứng, executor có `Blocked` cho test làm tay, nhưng không có luật cho trường hợp agent không chạy được và tự suy kết quả từ code hay stub (đã tìm "Not run", "stub" trong core/ và agents/).
- **Ưu tiên**: Cao
- **Độ tin cậy**: chưa kiểm chứng

### ADD-05: Che dữ liệu nhạy cảm trước khi đưa log, trace cho AI hoặc dịch vụ ngoài
- **Nội dung**:
  - Trước khi dán log, HAR, trace Playwright, JSON kết quả vào prompt hay gửi cho dịch vụ ngoài: che header `Authorization`, cookie, token, mật khẩu, email và số điện thoại thật.
  - Trace Playwright chứa request / response, DOM và ảnh chụp, nên coi như dữ liệu nhạy cảm cho tới khi đã kiểm.
  - Che ngay ở máy hoặc runner, trước khi gửi; dặn AI "đừng nhớ" không có tác dụng một khi dữ liệu đã gửi đi.
- **Nguồn**: `anhdang28/AI-testing/03-ai-for-qa-playbook/04-pr-review-and-cicd-integration.md` (mục 6), `anhdang28/github-workflow-for-qa/docs/03-security-and-secrets.md`
- **Vì sao chưa có trong kit**: R26–R28 nói về không commit bí mật và che ảnh evidence; kit chưa nói tới việc gửi log, trace cho chính mô hình AI hay dịch vụ ngoài (đã tìm "redact", "trace", "che" trong core/rules-core.md).
- **Ưu tiên**: Cao
- **Độ tin cậy**: chưa kiểm chứng (việc trace chứa network, DOM, ảnh là đặc điểm đã biết của Playwright trace viewer; phần quy tắc là thực hành)

### ADD-06: Đổi cấu hình dùng chung thì chụp mốc, giới hạn thời gian, khôi phục và đọc lại
- **Nội dung**:
  - Test cần đổi thứ dùng chung trên môi trường chung (cờ tính năng, hạn mức, cấu hình): ghi giá trị gốc trước, đặt hạn thời gian, kiểm kết quả, rồi khôi phục.
  - Khôi phục chỉ tính là xong khi đã đọc lại từ server và thấy khớp giá trị gốc.
  - Hết hạn mà chưa xong: dừng, lưu hiện trạng, khôi phục ngay để không chặn người khác.
  - Cuối đợt test, đưa môi trường về trạng thái đã thỏa thuận (ISTQB CTFL 1.4.1, hoạt động test completion).
- **Nguồn**: `anhdang28/testing-with-ai/RULES.md` (§6 Shared State Protection); [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 1.4.1
- **Vì sao chưa có trong kit**: kit có luật cho dữ liệu trên hệ thống dùng chung (chỉ khẳng định trên dữ liệu của mình, dọn bằng GET + khớp chủ, ngân sách request) nhưng không có quy trình cho thay đổi cấu hình dùng chung.
- **Ưu tiên**: Thấp (đồ án hiện tại chưa đổi cấu hình dùng chung; cần khi làm hệ thống của công ty)
- **Độ tin cậy**: đã kiểm chứng phần ISTQB (môi trường đưa về trạng thái thỏa thuận); quy trình 5 bước chưa kiểm chứng

## core/pipeline-principles-core.md

### ADD-07: Thêm bước kết thúc kiểm thử (test completion) cho mỗi đợt
- **Nội dung**:
  - Sau RTM và review cuối, orchestrator chạy bước "Kết thúc" theo ISTQB CTFL 1.4.1:
    1. Bug chưa sửa: chuyển thành mục backlog hoặc yêu cầu thay đổi, có chủ và trạng thái.
    2. Testware dùng lại được (TC, dữ liệu, Page Object, script tái hiện) được đánh dấu và lưu trữ hoặc bàn giao.
    3. Môi trường đưa về trạng thái đã thỏa thuận (dữ liệu test đã dọn, cấu hình đã khôi phục).
    4. Rút bài học và việc cần cải tiến cho đợt sau (đưa về kit theo AGENTS.md mục 5).
    5. Viết báo cáo hoàn tất theo mẫu TPL-01 và gửi người liên quan.
  - Theo CTFL 1.4.3, đầu ra của bước này gồm: báo cáo hoàn tất, việc cần làm để cải tiến, bài học đã ghi, yêu cầu thay đổi.
- **Nguồn**: [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 1.4.1, 1.4.3, 5.3.2
- **Vì sao chưa có trong kit**: pipeline dừng ở RTM (Bước 6) và review cuối (Bước 7); kit có `test-summary-report.md` trong ví dụ nhưng không có bước, không có điều kiện xong và không có mẫu cho test completion (đã tìm "completion", "test-summary-report" trong toàn kit).
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng

### ADD-08: Luồng rút gọn cho kiểm thử xác nhận (retest) và hồi quy sau khi sửa
- **Nội dung**:
  - Khi dev báo đã sửa bug, hoặc test bug đã biết bỗng pass: không chạy lại cả 7 bước; orchestrator chạy luồng rút gọn.
  - Kiểm thử xác nhận (CTFL 2.2.3): chạy lại mọi TC từng fail vì bug đó và mọi biến thể đã ghi; thêm TC nếu bản sửa đổi hành vi.
  - Kiểm thử hồi quy: chạy TC cùng màn hình / cùng endpoint và `@smoke` để chắc bản sửa không làm hỏng chỗ khác.
  - Có kết quả thì đổi trạng thái bug (`Retest` → `Closed` hoặc `Reopened`), cập nhật `test.fail()` theo quy trình bug đã biết, sinh lại RTM.
  - Tự chuyển sang pipeline đầy đủ khi thấy bug mới mức Critical / High hoặc hành vi đổi khác requirement.
- **Nguồn**: [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 2.2.3; `anhdang28/testing-with-ai/RULES.md` (§3 chế độ fast-track / full)
- **Vì sao chưa có trong kit**: bug-reporter có vòng đời `Fixed → Retest`, qa-reviewer yêu cầu điều tra bug đã biết bỗng pass, nhưng orchestrator không có luồng nào cho việc retest; mọi thứ đi qua pipeline 7 bước.
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng phần định nghĩa ISTQB; cách tổ chức luồng rút gọn chưa kiểm chứng (con số "~70% ticket đi fast-track" trong repo tham khảo là số không có nguồn, không dùng)

### ADD-09: Đổi agent, prompt hay model thì chạy lại trên bộ feature chuẩn trước khi nhận
- **Nội dung**:
  - Giữ 2–3 feature đã làm xong làm bộ chuẩn (golden), mỗi feature có đáp án: số AC, bug đã biết và mọi biến thể, câu hỏi mở quan trọng.
  - Sửa `agents/*.md`, `qa-orchestrator.md` hay đổi model: chạy bản mới trên bộ chuẩn, so với bản cũ về: số bug và biến thể bắt được, số câu hỏi quan trọng nêu ra, số báo nhầm, số lần tự báo "xong" khi chưa kiểm.
  - Chỉ nhận thay đổi khi bản mới không bắt được ít hơn và không báo nhầm nhiều hơn; ghi kết quả so sánh vào CHANGELOG.
  - Chỉ đưa một thói quen mới thành luật khi nó đã lặp lại ở ít nhất 2 feature.
- **Nguồn**: `anhdang28/testing-with-ai/skills/knowledge-debrief/SKILL.md` (§1, §3), `anhdang28/AI-testing/03-ai-for-qa-playbook/05-workspace-compact-and-knowledge-base.md` (mục 4.2)
- **Vì sao chưa có trong kit**: kit có CHANGELOG và AGENTS.md mục 5 "đưa bài học về kit", nhưng không có cách kiểm một thay đổi agent có làm kém đi không (đã tìm "golden", "eval", "baseline" trong toàn kit).
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng (repo tham khảo gắn cách làm này với "ISTQB CT-GenAI v1.1"; chưa đối chiếu syllabus đó, không trích dẫn)

### ADD-10: Tri thức về hành vi sản phẩm có ngày kiểm, cách kiểm lại và hạn dùng
- **Nội dung**:
  - Mục nào trong `knowledge-base/` mô tả hành vi sản phẩm hay môi trường (giới hạn request, thời gian phiên, dữ liệu reset lúc nào) có thêm 3 trường: ngày kiểm, cách kiểm lại, hạn dùng.
  - Gợi ý hạn: hành vi môi trường và tài khoản test 30–60 ngày; hành vi nghiệp vụ và API 90 ngày (tham số tự chọn).
  - Hết hạn thì agent không dùng làm căn cứ cho expected: kiểm lại trước, hoặc coi như `INFERRED` (ADD-01).
  - Quyết định nghiệp vụ đã chốt ở HITL (câu trả lời Q&A) không có hạn; chỉ đổi khi người duyệt đổi.
  - `check:docs` có thể cảnh báo mục thiếu hạn hoặc đã quá hạn.
- **Nguồn**: `anhdang28/testing-with-ai/workspace-template/KNOWLEDGE.md`, `anhdang28/testing-with-ai/skills/knowledge-debrief/SKILL.md` (§2)
- **Vì sao chưa có trong kit**: kit có `knowledge-base/q-and-a-archive.md` dùng lại giữa các lần chạy nhưng không phân biệt quyết định với hành vi quan sát, không có hạn dùng (đã tìm "expiry", "hết hạn", "archive").
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

### ADD-11: Danh sách bắt buộc giữ lại khi nén ngữ cảnh hoặc bàn giao phiên
- **Nội dung**:
  - Trước khi nén ngữ cảnh (`/compact`) hay chuyển phiên, orchestrator ghi lại 5 nhóm:
    - AC và quyết định đã chốt (trỏ tới `q-and-a.md`)
    - câu hỏi còn mở
    - bước hiện tại và việc kế tiếp
    - đường dẫn evidence và kết quả lỗi đang xử lý, kèm commit SHA
    - file, tài khoản, dữ liệu đang giữ hoặc không được đụng
  - Bỏ log dài và các lần thử sai; chi tiết đã nằm trong file kết quả.
- **Nguồn**: `anhdang28/AI-testing/03-ai-for-qa-playbook/05-workspace-compact-and-knowledge-base.md` (mục 1.2)
- **Vì sao chưa có trong kit**: kit có `.qa-state.json` và mục Resume suy trạng thái từ file kết quả, nhưng không nói gì về nén ngữ cảnh giữa phiên (đã tìm "compact" trong toàn kit).
- **Ưu tiên**: Thấp
- **Độ tin cậy**: chưa kiểm chứng

## core/lessons-learned-core.md

Ba mục dưới đây không phải sự cố của đồ án; nếu thêm, nên đặt ở mục riêng "Bài học từ nguồn ngoài (chưa xảy ra trong đồ án)" để không lẫn với nhật ký AI gốc.

### ADD-12: Test chưa bao giờ đỏ qua nhiều lần đổi code là dấu hiệu nghi xanh giả
- **Nội dung**:
  - Test chạy xanh suốt nhiều tháng dù phần code liên quan đổi nhiều lần có thể đang không kiểm gì (assertion yếu, mock quá tay, đọc nhầm phần tử).
  - Định kỳ (vd mỗi đợt kết thúc ở ADD-07) chọn vài test như vậy, cố tình làm hỏng một lần trong thư mục nháp và xem test có đỏ không (cách làm của R3 và L15).
- **Nguồn**: `anhdang28/AI-testing/03-ai-for-qa-playbook/03-api-db-and-regression-testing.md` (mục 3.4)
- **Vì sao chưa có trong kit**: R3 và L15 yêu cầu chứng minh test fail được **khi viết**, nhưng không có việc kiểm lại định kỳ cho test cũ.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

### ADD-13: Dọn dữ liệu thất bại âm thầm làm đỏ dây chuyền ở lần chạy sau
- **Nội dung**:
  - Tình huống: test chính pass nhưng bước dọn (xóa đơn, hủy booking) lỗi mà không ai thấy; lần chạy sau dữ liệu gốc đã đổi, nhiều test đỏ cùng lúc, mất công triage nhầm.
  - Bài học: kết quả dọn là một phần của kết quả test; dọn lỗi phải hiện ra (xem ADD-22).
  - Cờ dừng sớm (`--bail`, `-x`) có thể bỏ qua bước dọn: cần hook hoặc job dọn riêng và kiểm dữ liệu sót cuối lần chạy.
- **Nguồn**: `anhdang28/api-testing/01-api-testing/advanced-scenarios.md` (tình huống 12)
- **Vì sao chưa có trong kit**: fixture API của kit đã ghi annotation `cleanup`, nhưng kit không có bài học hay luật về dọn thất bại và dừng sớm.
- **Ưu tiên**: Thấp
- **Độ tin cậy**: chưa kiểm chứng

### ADD-14: Số TC AI sinh ra không phải là năng suất
- **Nội dung**:
  - AI sinh hàng trăm TC rất nhanh; nhiều TC chỉ khác giá trị nhưng cùng phân vùng và cùng oracle.
  - Mỗi TC giữ lại phải có một rủi ro riêng hoặc một phân vùng / chuyển trạng thái mới; không giải thích được điểm mới thì gộp.
  - Đo hiệu quả bằng bug và biến thể bắt được, thời gian review và bảo trì, không bằng số dòng AI tạo ra.
- **Nguồn**: `anhdang28/api-testing/03-ai/review-playbook.md` (Dùng common cases…, Đo AI bằng…)
- **Vì sao chưa có trong kit**: test-impl đã có EP "1 đại diện cho mỗi phân vùng", nhưng kit không nói thẳng về bẫy đo năng suất AI bằng số lượng.
- **Ưu tiên**: Thấp
- **Độ tin cậy**: chưa kiểm chứng

## topics/e2e-api-playwright/rules-e2e-api-playwright.md

### ADD-15: Đăng nhập một lần bằng setup project, file trạng thái không vào git
- **Nội dung**:
  - Web cần đăng nhập: dùng một project `setup` đăng nhập rồi lưu `storageState` vào `playwright/.auth/<vai>.json`; các project khác khai báo `dependencies: ['setup']` và `storageState` tương ứng.
  - Thêm `playwright/.auth` vào `.gitignore`: file chứa cookie và header đủ để giả danh tài khoản test.
  - Test làm đổi trạng thái phía server (giỏ hàng, đơn, hồ sơ): mỗi worker một tài khoản riêng, chọn theo `testInfo.parallelIndex`; test chỉ đọc mới dùng chung một tài khoản.
  - Test về chính màn hình đăng nhập vẫn đăng nhập qua giao diện, không dùng `storageState`.
  - `storageState` dùng chung được giữa trình duyệt và `APIRequestContext`: đăng nhập qua API rồi nạp vào context trình duyệt để nhanh hơn.
- **Nguồn**: [Playwright: Authentication](https://playwright.dev/docs/auth); [Playwright: API testing](https://playwright.dev/docs/api-testing); `anhdang28/testing-with-ai/skills/web-e2e-testing/SKILL.md` (§3)
- **Vì sao chưa có trong kit**: guide-automation chỉ nhắc `storageState` là một cách đăng nhập khi áp cho dự án khác (mục 11); kit không có luật về file `.auth`, tài khoản theo worker (đã tìm "storageState", "parallelIndex", ".auth").
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng

### ADD-16: Cố định múi giờ, ngôn ngữ; test phụ thuộc thời gian dùng đồng hồ giả
- **Nội dung**:
  - Đặt `locale` và `timezoneId` trong `use` của `playwright.config.ts` để máy local và CI cho cùng kết quả; muốn đổi cho một nhóm test thì dùng `test.use()`.
  - Hai tùy chọn này chỉ đổi múi giờ của trình duyệt; code chạy trong test runner (tạo dữ liệu theo ngày) cần thêm biến môi trường `TZ`.
  - Test phụ thuộc giờ (hết phiên sau N phút, ngày hết hạn, đồng hồ đếm ngược) dùng `page.clock`: `setFixedTime` để cố định giờ, `install` + `fastForward` / `runFor` để tua; không chờ thật.
- **Nguồn**: [Playwright: Emulation](https://playwright.dev/docs/emulation); [Playwright: Clock](https://playwright.dev/docs/clock); `anhdang28/testing-with-ai/skills/web-e2e-testing/references/flakiness-triage-guide.md` (nguyên nhân 5)
- **Vì sao chưa có trong kit**: config starter không đặt `locale`, `timezoneId`; qa-reviewer có hỏi "múi giờ, ngôn ngữ" ở góc nhìn Môi trường nhưng không có cách làm (đã tìm "timezoneId", "locale", "clock").
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: đã kiểm chứng

### ADD-17: Mock chỉ cho thứ mình không kiểm soát, và phải lộ ra trong tên test
- **Nội dung**:
  - Chỉ dùng `page.route` / server giả cho dịch vụ bên thứ ba hoặc để tạo lỗi có chủ đích; không mock API của chính sản phẩm trong test chức năng.
  - Test có mock gắn tag `@mock` và ghi trong `notes` của TC phần nào bị giả; RTM không tính test `@mock` là bằng chứng AC đạt trên sản phẩm thật.
  - Mỗi luồng có test `@mock` phải có ít nhất 1 test chạy thật song song, để mock không che lỗi backend.
- **Nguồn**: [Playwright: Best Practices](https://playwright.dev/docs/best-practices) (Avoid testing third-party dependencies); `anhdang28/playwright-automation-testing/docs/05-debug-ci.md` (bảng flaky: "UI xanh nhưng API đỏ")
- **Vì sao chưa có trong kit**: kit dùng `page.route` trả 500 để chứng minh test fail được (qa-reviewer) và có luật chạy với stub không ghi vào `qa-runs/`, nhưng không có luật đặt tên, đánh dấu và giới hạn mock trong bộ test chính thức.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: đã kiểm chứng phần Playwright khuyến nghị; tag `@mock` và luật RTM là đề xuất

### ADD-18: Cách ly (quarantine) test chập chờn có điều kiện, có hạn
- **Nội dung**:
  - Chỉ được cách ly một test flaky khi đã có: mục theo dõi ghi nguyên nhân nghi ngờ, trace của lần fail, người chịu trách nhiệm, hạn sửa.
  - Test cách ly gắn tag `@quarantine`: bỏ khỏi job CI chặn gộp PR nhưng vẫn chạy ở job hằng tuần / chạy tay; báo cáo liệt kê riêng, không tính vào "Passed".
  - Gỡ cách ly sau khi bản sửa chạy xanh N lần liên tiếp với `--repeat-each=N --retries=0` trên cấu hình giống CI (gợi ý N = 10, tham số tự chọn).
  - Cách ly không thay cho tìm nguyên nhân gốc (lời dặn 5); test bug đã biết dùng `test.fail()`, không dùng `@quarantine`.
- **Nguồn**: `anhdang28/testing-with-ai/skills/web-e2e-testing/references/flakiness-triage-guide.md` (§3), `anhdang28/playwright-automation-testing/docs/05-debug-ci.md` (Quy tắc Quarantine)
- **Vì sao chưa có trong kit**: kit cấm tăng `retries` để che flaky và có `test:stability`, nhưng không có quy trình khi một test flaky chặn CI mà chưa sửa được ngay (đã tìm "quarantine", "cách ly", "@flaky").
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng (con số "10/10 lần", "5 ngày làm việc" trong repo tham khảo là số tự đặt)

### ADD-19: Kiểm tra tiếp cận (accessibility) tự động có giới hạn rõ
- **Nội dung**:
  - Khi có AC hoặc yêu cầu về tiếp cận: dùng `@axe-core/playwright`, quét theo `withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])`, chỉ quét vùng liên quan bằng `include()`.
  - Phần tử hiện ra sau thao tác: chờ nó hiện rồi mới quét.
  - Lỗi đã biết: chụp snapshot "dấu vân tay" (mã luật + selector bị ảnh hưởng) thay cho `exclude()` cả vùng lớn, vì `exclude()` tắt mọi luật cho cả cây con.
  - Ghi trong kế hoạch test: quét tự động chỉ bắt một phần lỗi tiếp cận; phần còn lại cần kiểm tay.
- **Nguồn**: [Playwright: Accessibility testing](https://playwright.dev/docs/accessibility-testing); `anhdang28/testing-with-ai/skills/web-e2e-testing/SKILL.md` (§5)
- **Vì sao chưa có trong kit**: test-design chỉ ghi "accessibility (chỉ khi có AC cụ thể)", không có cách làm (đã tìm "axe", "a11y", "wcag").
- **Ưu tiên**: Thấp
- **Độ tin cậy**: đã kiểm chứng

### ADD-20: Thao tác ghi thành công cũng phải kiểm bằng nguồn độc lập
- **Nội dung**:
  - Mã 2xx và body đẹp mới là điều kiện cần; test của `POST` / `PUT` / `PATCH` / `DELETE` còn phải đọc lại trạng thái bằng đường khác: `GET` riêng, hoặc màn hình web.
  - Ngược lại, test web làm thay đổi dữ liệu (tạo, sửa, xóa) kiểm thêm bằng API rằng server đã lưu đúng, không chỉ tin chữ hiện trên trang.
  - Gửi cùng một yêu cầu 2 lần mà test chỉ kiểm cả hai lần 201 là test yếu: phải so id trả về và đếm bản ghi thật.
- **Nguồn**: [Playwright: API testing](https://playwright.dev/docs/api-testing) (chuẩn bị và kiểm trạng thái server bằng API); `anhdang28/testing-with-ai/skills/api-testing/SKILL.md` (Independent Data Oracle); `anhdang28/api-testing/03-ai/review-playbook.md` (ví dụ hai lần 201)
- **Vì sao chưa có trong kit**: checklist API của qa-reviewer yêu cầu `GET` lại khi API **báo lỗi** (không được ghi dữ liệu), nhưng chưa yêu cầu cho thao tác thành công và chưa có chiều kiểm UI → API.
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng phần Playwright; mở rộng cho mọi thao tác ghi là đề xuất

### ADD-21: Dọn dữ liệu sau khi đã lưu evidence, và dọn lỗi phải báo
- **Nội dung**:
  - Thứ tự trong fixture: kiểm → ghi evidence (annotation, JSON, ảnh) → mới dọn; không xóa dữ liệu test trước khi bằng chứng đã lưu.
  - Mỗi test ghi lại id đã tạo; dọn đúng các id đó, theo thứ tự ngược với lúc tạo.
  - Không xóa rộng theo mẫu tên (`*test*`) trên hệ thống dùng chung.
  - Dọn lỗi (khác 404) thì không nuốt trong `catch` rỗng: báo lỗi kèm danh sách id còn sót, và ghi vào kết quả lần chạy.
- **Nguồn**: `anhdang28/playwright-automation-testing/docs/04-data-isolation.md` (mẫu seeding và teardown), `anhdang28/testing-with-ai/RULES.md` (§7 Evidence Before Cleanup)
- **Vì sao chưa có trong kit**: kit đã có "dọn bằng GET + khớp chủ" (L17) và ngân sách DELETE; chưa có luật về thứ tự evidence trước dọn, về báo id còn sót và cấm xóa rộng.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

### ADD-22: Bật chạy song song ở local để lộ lỗi phụ thuộc dữ liệu
- **Nội dung**:
  - Ở local giữ `fullyParallel: true` (project web) như một phép thử liên tục cho tính độc lập: test dùng biến module hay dữ liệu chung sẽ đỏ ngay.
  - CI giữ `workers: 1` để ổn định (Playwright khuyến nghị); nhưng test mới hay test vừa sửa phải pass cả khi chạy song song ở local (`--workers=4`) trước khi nộp.
  - Một test chạy riêng thì xanh, chạy cùng bộ thì đỏ: nghi dữ liệu dùng chung trước khi nghi sản phẩm.
- **Nguồn**: [Playwright: Continuous Integration](https://playwright.dev/docs/ci) (workers 1 trên CI); `anhdang28/playwright-automation-testing/docs/04-data-isolation.md`
- **Vì sao chưa có trong kit**: config starter đã có `fullyParallel: true` và CI `workers: 1`, nhưng kit không ghi ra mục đích này và không yêu cầu thử song song trước khi nộp (đã tìm "fullyParallel", "--workers" trong rules và agents).
- **Ưu tiên**: Thấp
- **Độ tin cậy**: đã kiểm chứng phần CI; phần còn lại là đề xuất

## topics/e2e-api-playwright/pipeline-e2e-api-playwright.md

### ADD-23: Bổ sung mục an toàn CI (GitHub Actions)
- **Nội dung**:
  - Không chèn giá trị người dùng gửi lên (tiêu đề PR, tên nhánh, nội dung issue) trực tiếp vào lệnh `run:` qua `${{ }}`; gán vào biến môi trường rồi dùng biến đó, có dấu ngoặc kép.
  - Không dùng `pull_request_target` khi không thật cần; dùng thì không checkout và chạy code của PR.
  - PR từ fork không nhận secret: job cần tài khoản test ghi trạng thái "không chạy" vào tóm tắt, không để job xanh như đã chạy.
  - Mỗi bí mật một secret riêng; không gói nhiều giá trị vào một secret dạng JSON / YAML (che log dựa vào khớp chuỗi chính xác).
  - Mỗi job có `timeout-minutes`.
  - Upload báo cáo và `test-results/` với `if: ${{ !cancelled() }}` để vẫn có bằng chứng khi test fail; đặt `retention-days` rõ ràng.
  - Trace và báo cáo HTML có thể chứa header, body, ảnh: chỉ lưu artifact khi biết ai đọc được; repo public thì kiểm trước nội dung.
- **Nguồn**: [GitHub Docs: Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use); [Playwright: Continuous Integration](https://playwright.dev/docs/ci); `anhdang28/github-workflow-for-qa/docs/03-security-and-secrets.md`, `anhdang28/github-workflow-for-qa/docs/04-artifacts-and-evidence.md`, `anhdang28/github-workflow-for-qa/docs/08-review-checklist.md`
- **Vì sao chưa có trong kit**: guide-automation mục 7 đã có `permissions: contents: read`, ghim action theo SHA, `concurrency`, lưu báo cáo HTML; chưa có các mục trên (đã tìm "timeout-minutes", "cancelled", "retention", "fork", "pull_request_target", "injection").
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng

### ADD-24: Ghi commit SHA vào mỗi lần chạy, RTM cảnh báo khi lệch
- **Nội dung**:
  - `run-tests.mjs` ghi vào mỗi `run-*.json` (và `manual-*.json`): commit SHA hiện tại và cờ `dirty` (có thay đổi chưa commit trong `tests/`).
  - `build-rtm.mjs` cảnh báo khi SHA của lần chạy khác `HEAD` ở các file test của feature, hoặc khi lần chạy có `dirty: true`.
  - Báo cáo, bug report, tóm tắt CI ghi SHA của lần chạy làm căn cứ.
- **Nguồn**: `anhdang28/testing-with-ai/agents/qa-verifier.md` (`build_sha`), `anhdang28/github-workflow-for-qa/docs/04-artifacts-and-evidence.md` (5 câu hỏi khi triage, có "commit SHA nào")
- **Vì sao chưa có trong kit**: R9 yêu cầu kết quả lấy từ lần chạy khớp phiên bản code hiện tại, nhưng không có cơ chế máy kiểm; `executor.md` và `run-tests.mjs` không ghi SHA (đã tìm "sha", "commit", "rev-parse").
- **Ưu tiên**: Cao
- **Độ tin cậy**: chưa kiểm chứng (đề xuất cơ chế cho luật R9 đã có)

### ADD-25: Chọn bộ hồi quy theo phần code đổi, có luật nâng lên chạy toàn bộ
- **Nội dung**:
  - Trước khi chạy cho một thay đổi nhỏ, liệt kê file đổi (`git diff --stat`) và chọn bộ test theo mức lan:
    - chỉ một spec hay dữ liệu của một feature: spec đó + `@smoke`
    - một Page Object hay client API: mọi spec dùng nó + `@smoke`
    - fixtures dùng chung, `tests/utils/`, `playwright.config.ts`, `package-lock.json`, workflow CI, luồng đăng nhập: chạy toàn bộ
  - Ghi lý do chọn vào mô tả PR hoặc báo cáo; không tự rút gọn khi thay đổi chạm vùng chạy toàn bộ.
- **Nguồn**: `anhdang28/AI-testing/03-ai-for-qa-playbook/03-api-db-and-regression-testing.md` (mục 3.1, 3.2), `anhdang28/testing-with-ai/skills/pr-review-qa/SKILL.md` (Blast Radius)
- **Vì sao chưa có trong kit**: kit có `@smoke` cho PR, toàn bộ cho `main`, và `-g` để chạy nhóm TC, nhưng không có luật chọn theo phần code đổi (đã tìm "diff", "blast", "hồi quy").
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng (danh sách vùng cụ thể là đề xuất cho cấu trúc của kit)

## agents/executor.md

### ADD-26: Kiểm điều kiện vào trước lần chạy chính thức
- **Nội dung**:
  - Trước `test:run --official`: kiểm môi trường sống (mở được `baseURL`, API trả `/ping` hay endpoint sức khỏe), chạy `seed` / `@smoke` nhỏ.
  - Điều kiện vào không đạt: ghi cả lần chạy là `Blocked (môi trường)` kèm lỗi nguyên văn, không chạy toàn bộ rồi triage từng test thành bug.
  - Điều kiện vào theo ISTQB: có đủ tài nguyên (môi trường, dữ liệu, công cụ), có testware, và chất lượng ban đầu của đối tượng test đạt (vd mọi smoke test pass).
- **Nguồn**: [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 5.1.3; `anhdang28/testing-with-ai/skills/root-cause-debug/SKILL.md` (Phase 5: pre-flight healthcheck)
- **Vì sao chưa có trong kit**: CI job `api-smoke` chờ `/ping`, nhưng executor không có bước kiểm điều kiện vào trước lần chạy chính thức; kit có tiêu chí bắt đầu trong ví dụ kế hoạch test nhưng không nối vào agent.
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng phần ISTQB; cách áp vào executor là đề xuất

### ADD-27: Thêm 2 nhãn triage: `env-issue` và `spec-gap`
- **Nội dung**:
  - `env-issue`: lỗi ở hạ tầng test, không ở sản phẩm hay code test (server công khai sập, hết ngân sách request, cổng bị chặn, chứng chỉ hết hạn). Ghi `Blocked`, không gửi healer, không gửi bug-reporter; chạy lại khi môi trường ổn.
  - `spec-gap`: sản phẩm làm một việc mà requirement và Q&A không nói tới hoặc mâu thuẫn. Không phải `real-bug` hay `script-issue`; chuyển thành câu hỏi mới trong `q-and-a.md` (HITL), TC gắn `[PENDING Qn]` (ADD-01).
  - Luật "không chắc thì chọn `real-bug`" giữ nguyên; hai nhãn mới chỉ dùng khi có bằng chứng.
- **Nguồn**: `anhdang28/testing-with-ai/skills/root-cause-debug/SKILL.md` (Phase 4), `anhdang28/playwright-automation-testing/docs/05-debug-ci.md` (ma trận triage)
- **Vì sao chưa có trong kit**: executor chỉ có 3 nhãn `flaky`, `script-issue`, `real-bug`; lỗi môi trường đang bị gộp vào `flaky` ("không ổn định do môi trường/timing"), lỗ hổng requirement không có đường đi.
- **Ưu tiên**: Cao
- **Độ tin cậy**: chưa kiểm chứng

### ADD-28: Xác nhận flaky bằng nhiều lần chạy và so trace, không bằng một lần pass lại
- **Nội dung**:
  - Một lần chạy lại pass chưa đủ để gắn `flaky`: chạy `--repeat-each=5` (thêm `--cpu 4` của `test:stability` nếu nghi chờ thiếu) và so trace lần fail với lần pass.
  - Ghi ít nhất 2 giả thuyết cạnh tranh (vd chờ thiếu, dữ liệu dùng chung, sản phẩm có race thật) và phép thử loại trừ từng cái; chỉ chốt khi một giả thuyết được xác nhận.
  - Playwright gọi "flaky" là fail lần đầu nhưng pass khi retry; với luồng quan trọng, flaky là tín hiệu có thể là bug race của sản phẩm, không mặc định là lỗi test.
- **Nguồn**: [Playwright: Retries](https://playwright.dev/docs/test-retries); `anhdang28/testing-with-ai/skills/root-cause-debug/SKILL.md` (Phase 3), `anhdang28/testing-with-ai/skills/web-e2e-testing/references/flakiness-triage-guide.md`
- **Vì sao chưa có trong kit**: executor xác nhận flaky bằng "chạy lại riêng test đó 1 lần (`--repeat-each=2`). Nếu pass thì là `flaky`"; không có so trace và không có giả thuyết cạnh tranh (đã tìm "giả thuyết" trong agents/).
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng định nghĩa flaky của Playwright; quy trình là đề xuất

## agents/healer.md

### ADD-29: Sửa xong một script-issue thì soát các assertion lân cận
- **Nội dung**:
  - Sau khi sửa một lỗi code test, đọc lại mọi assertion còn lại trong cùng test và các test cùng Page Object / helper, tìm cùng kiểu lỗi.
  - Dấu hiệu cần tìm: so hai giá trị cùng `undefined`, giá trị mặc định che lỗi (`?? 0`, `|| ''`), assertion trên phần tử có sẵn trước thao tác, `catch` nuốt lỗi.
  - Ghi kết quả soát vào `healing-log.md` (đã soát gì, thấy gì); thấy nghi xanh giả thì báo orchestrator, không tự sửa ngoài phạm vi.
- **Nguồn**: `anhdang28/testing-with-ai/agents/qa-reviewer-debugger.md` (Sibling / Phantom Assertion Audit), `anhdang28/testing-with-ai/skills/root-cause-debug/SKILL.md` (Guardrails)
- **Vì sao chưa có trong kit**: healer sửa tối thiểu từng script-issue rồi chạy lại TC đó; không có bước soát lỗi cùng loại ở chỗ khác. qa-reviewer có kiểm "assertion drift" nhưng ở lượt review, không ngay khi sửa.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

### ADD-30: Đổi locator phải trỏ đúng phần tử nghiệp vụ cũ; phần tử biến mất là nghi bug
- **Nội dung**:
  - Locator mới phải cùng vai trò và cùng nghĩa (role, accessible name, vị trí nghiệp vụ) với phần tử cũ; không chọn "phần tử gần giống nhất" chỉ để test chạy.
  - Phần tử cũ không còn trên trang (nút, ô, link biến mất) không phải lỗi locator: trả về `reclassify: real-bug` kèm snapshot trước / sau để HITL #3 quyết.
  - Không dùng công cụ tự sửa locator lúc chạy CI rồi tính là pass; mọi sửa locator đi qua healer và review như thay đổi code.
- **Nguồn**: `anhdang28/AI-testing/03-ai-for-qa-playbook/04-pr-review-and-cicd-integration.md` (mục 5, ví dụ nút thanh toán biến mất bị "chữa" sang nút khác)
- **Vì sao chưa có trong kit**: healer có bảng nguyên nhân `locator not found` → "chuyển sang getByRole / getByTestId", chưa phân biệt locator sai với phần tử biến mất vì bug.
- **Ưu tiên**: Cao
- **Độ tin cậy**: chưa kiểm chứng

## agents/qa-reviewer.md

### ADD-31: Mở rộng checklist API theo OWASP API Security Top 10 (2023)
- **Nội dung**:
  - Thêm vào mục "API" của checklist, mỗi dòng một mục OWASP, chỉ áp khi phạm vi cho phép (máy chủ công khai: giữ ngân sách request):
    - API1 (quyền theo đối tượng): đổi id trong URL / body sang tài nguyên của người khác (kit đã có, giữ)
    - API3 (quyền theo thuộc tính): gửi thêm trường không được phép sửa (trạng thái, giá, vai trò) và xem server có nhận; response có trả thừa trường nhạy cảm không
    - API4 (dùng tài nguyên không giới hạn): `limit` / `size` / trang cực lớn, chuỗi rất dài, file lớn: bị chặn hay kẹp lại, không 5xx
    - API5 (quyền theo chức năng): tài khoản thường gọi endpoint quản trị (đổi method, đổi đường dẫn)
    - API6 (luồng nghiệp vụ nhạy cảm): luồng có thể bị tự động hóa lạm dụng (đặt chỗ, mã giảm giá) có giới hạn không
    - API9 (quản lý phiên bản): phiên bản cũ hay endpoint gỡ lỗi còn trả lời không
  - API7 (SSRF), API8 (cấu hình sai), API10 (tin API bên thứ ba) ghi "ngoài phạm vi" kèm lý do nếu không test.
- **Nguồn**: [OWASP API Security Top 10 2023](https://api-security.owasp.org/editions/2023/en/0x11-t10); `anhdang28/testing-with-ai/skills/api-testing/references/api-risk-checklist.md`
- **Vì sao chưa có trong kit**: checklist API của kit có mã HTTP, header, idempotent, quyền theo token, hệ thống dùng chung; chưa có gửi trường thừa (mass assignment), giới hạn tài nguyên, quyền theo chức năng, phiên bản cũ (đã tìm "OWASP", "mass", "limit", "phân trang").
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng (tên và mô tả 10 mục đã đọc trên trang OWASP); cách áp từng mục là đề xuất

### ADD-32: Kiểm gửi đồng thời và khóa idempotency
- **Nội dung**:
  - Tài nguyên có giới hạn (chỗ cuối, mã dùng một lần, số dư): gửi 2–5 request cùng lúc bằng `Promise.all`; mong đợi đúng 1 thành công, trạng thái đọc lại khớp (không âm, không trùng).
  - Bấm 2 lần liên tiếp trên web (nút gửi đơn): server chỉ tạo 1 bản ghi.
  - API có khóa idempotency: cùng khóa + cùng body trả lại kết quả cũ, không tạo mới; cùng khóa + body khác bị từ chối (hỏi Q&A nếu tài liệu không nói).
  - Chỉ chạy trên môi trường riêng hoặc trong ngân sách request đã duyệt; không bắn đồng thời vào máy chủ công khai ngoài ngân sách.
- **Nguồn**: `anhdang28/testing-with-ai/skills/api-testing/SKILL.md` (chiều 4, 5), `anhdang28/testing-with-ai/skills/api-testing/references/api-risk-checklist.md` (§2), `anhdang28/playwright-automation-testing/docs/04-data-isolation.md` (khóa idempotency)
- **Vì sao chưa có trong kit**: kit có "gửi lại lần 2 (idempotent)" tuần tự và "bấm 2 lần liên tiếp" trong góc nhìn Trạng thái; chưa có gửi đồng thời và kiểm khóa idempotency (đã tìm "đồng thời", "Promise.all", "Idempotency-Key").
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

### ADD-33: Danh sách dấu hiệu "test xanh giả" khi soát code test
- **Nội dung**:
  - Thêm vào checklist "Code test" các dấu hiệu cụ thể, mỗi dấu hiệu là một phát hiện Nghiêm trọng nếu nằm ở TC quan trọng:
    - assertion chỉ kiểm có tồn tại (`toBeDefined`, `toBeTruthy` trên status) mà không kiểm giá trị
    - expected tính bằng chính công thức sản phẩm dùng (lặp lại logic thay vì giá trị độc lập)
    - `expect` nằm trong `catch`, hoặc thiếu `await` trước assertion bất đồng bộ
    - mock / route giả chính thứ đang được test
    - mọi TC của một luồng đều là đường thành công, không có biên, không quyền, trùng lặp
  - Câu hỏi nhanh: "đổi `>=` thành `>` hay bỏ một bước ghi ở sản phẩm thì test này có đỏ không?"
- **Nguồn**: `anhdang28/testing-with-ai/skills/pr-review-qa/SKILL.md` (Step 3), `anhdang28/AI-testing/03-ai-for-qa-playbook/04-pr-review-and-cicd-integration.md` (mục 2.1)
- **Vì sao chưa có trong kit**: qa-reviewer có "Test có thể fail không?", "assertion drift" và cách cố tình làm hỏng; danh sách dấu hiệu nhận diện nhanh (tautology, `expect` trong `catch`, mock chính đối tượng test, toàn happy path) chưa có. Lint của kit đã bắt thiếu `await`, nên dòng đó chỉ là nhắc lại.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

## agents/test-design.md

### ADD-34: Khám phá có cấu trúc theo phiên (session-based) với charter
- **Nội dung**:
  - Mỗi phiên khám phá có charter ghi trước: mục tiêu (dùng như điều kiện test mức cao), phạm vi màn hình / tài khoản, giới hạn thời gian.
  - Trong phiên ghi session sheet: bước đã làm, quan sát `O-xx`, biến thể đã thử, câu hỏi phát sinh.
  - Hết phiên có debrief ngắn với người duyệt (gộp vào HITL #1): đã phủ gì, chưa phủ gì, rủi ro mới.
  - Khám phá có thể dùng kỹ thuật khác bên trong (vd phân vùng tương đương).
- **Nguồn**: [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 4.4.2 (session-based testing, test charter, debriefing, test session sheet) và 1.4.3 (test charter là sản phẩm của test design)
- **Vì sao chưa có trong kit**: test-design có mục "Khám phá web" và glossary có "Exploratory testing"; qa-reviewer có nhắc "phiên khám phá có mục tiêu (charter)" khi review, nhưng test-design không có mẫu charter, giới hạn thời gian hay debrief.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: đã kiểm chứng

## agents/bug-reporter.md

### ADD-35: Bug API kèm thông tin để dev tra log
- **Nội dung**:
  - Với bug API, ghi thêm: thời điểm gửi theo UTC (đến giây), method + URL, run id, commit SHA của code test.
  - Server trả mã tương quan (header kiểu `request-id`, `trace-id`) thì ghi nguyên văn; không có thì ghi "server không trả mã tương quan".
  - Header và body đính kèm đã che token, cookie (ADD-05).
  - Bug khó (nhiều bước, nhiều tầng): thêm bảng dòng thời gian theo UTC: thời điểm, thành phần, sự kiện, bằng chứng.
- **Nguồn**: `anhdang28/testing-with-ai/skills/api-testing/SKILL.md` (Structured Evidence), `anhdang28/testing-with-ai/skills/root-cause-debug/SKILL.md` (Phase 2)
- **Vì sao chưa có trong kit**: bug-reporter có trường Môi trường (URL / bản build, trình duyệt, tài khoản, dữ liệu, ngày) nhưng không có thời điểm UTC đến giây, mã tương quan hay dòng thời gian (đã tìm "UTC", "request id", "timeline").
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng

## Agent mới đề xuất

### AGT-01: `completion-reporter` (soạn báo cáo hoàn tất, chỉ đọc)
- **Nội dung**:
  - Vai: chạy ở bước "Kết thúc" (ADD-07), đọc `rtm.md`, `run-results/*.json`, `defects.md`, `known-issues.md`, review cuối; soạn `test-completion-report.md` theo TPL-01.
  - Quyền tối thiểu: chỉ Read, Glob, Grep, Write vào đúng file báo cáo; không Bash, không công cụ trình duyệt, không git.
  - Không tự tính lại hay sửa số liệu: số lấy từ RTM và run-results; số lệch giữa các file thì liệt kê, không tự chọn.
  - Đặt lên đầu báo cáo: khuyến nghị, bug chưa sửa, rủi ro còn lại, phần chưa kiểm; sau đó mới tới số liệu.
  - Hợp với model rẻ, vì việc là gom và trình bày.
- **Nguồn**: `anhdang28/testing-with-ai/agents/qa-reporter.md` (vai read-only-plus-draft, không shell), `anhdang28/testing-with-ai/skills/test-reporting/SKILL.md` (Screen 1 = Reality First); [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 5.3.2
- **Vì sao chưa có trong kit**: kit có 7 agent, không agent nào soạn báo cáo hoàn tất; `test-summary-report.md` của đồ án mẫu được viết ngoài pipeline.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: chưa kiểm chứng (nội dung báo cáo theo ISTQB đã kiểm chứng; vai agent là đề xuất)

### AGT-02: `pr-qa-reviewer` (soát PR từ góc nhìn QA, gọi khi cần)
- **Nội dung**:
  - Dùng khi: đồ án có PR của dev hoặc PR lớn sửa bộ test (fixtures, config, CI).
  - Lượt 1: rủi ro sản phẩm trong diff (biên `<` / `<=`, quyền và chủ sở hữu, xử lý lỗi nuốt im lặng, race).
  - Lượt 2: chất lượng test đi kèm (dấu hiệu xanh giả ở ADD-33, thiếu biên, thiếu âm tính).
  - Đầu ra: kết luận (duyệt / duyệt kèm góp ý / yêu cầu sửa), phát hiện chặn gộp tách khỏi góp ý, bộ hồi quy đề xuất theo ADD-25.
  - Chỉ đọc (diff, code, kết quả chạy); không sửa code, không comment lên PR khi người dùng chưa duyệt.
- **Nguồn**: `anhdang28/testing-with-ai/skills/pr-review-qa/SKILL.md`, `anhdang28/testing-with-ai/agents/qa-reviewer-debugger.md` (Mode A)
- **Vì sao chưa có trong kit**: qa-reviewer soát artefact của pipeline theo bước, không có chế độ soát một PR theo diff.
- **Ưu tiên**: Thấp (đồ án hiện tại test web công khai, không có PR của dev)
- **Độ tin cậy**: chưa kiểm chứng

## File mẫu / template mới đề xuất

### TPL-01: `test-completion-report.md` (báo cáo hoàn tất)
- **Nội dung**:
  - Mở đầu theo `doc-standard-core.md`: 1 câu + nhãn (Đợt / feature, Commit SHA, Thời gian, Người lập, Khuyến nghị).
  - Các mục theo ISTQB CTFL 5.3.2:
    1. Tóm tắt (đã test gì, kết luận)
    2. Đánh giá theo mục tiêu và tiêu chí kết thúc của kế hoạch test (từng tiêu chí: mục tiêu, thực tế, đạt / chưa)
    3. Sai lệch so với kế hoạch (lịch, thời lượng, công sức)
    4. Trở ngại khi test và cách đã xử lý
    5. Số liệu: TC theo trạng thái (Passed lần đầu, Flaky, Failed, Blocked, Not run, tách riêng), độ phủ AC, bug theo severity
    6. Rủi ro chưa xử lý và bug chưa sửa (kèm quyết định, người chịu trách nhiệm)
    7. Bài học liên quan tới việc test
  - Thêm cho đội AI agent: commit SHA của lần chạy làm căn cứ, danh sách TC `@mock` / `PENDING` / `@quarantine`, link evidence.
  - Tiếng Anh nếu theo quy ước hiện tại của `test-summary-report.md`.
- **Nguồn**: [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 5.3.2 (nội dung điển hình của test completion report); `anhdang28/qa-testing-templates/04-reporting/test-completion-report.md`
- **Vì sao chưa có trong kit**: `doc-standard-core.md` chỉ quy định phần mở đầu của `test-summary-report.md`; kit không có mẫu thân báo cáo.
- **Ưu tiên**: Cao
- **Độ tin cậy**: đã kiểm chứng

### TPL-02: `exploration-charter.md` (charter và session sheet cho khám phá)
- **Nội dung**:
  - Phần charter: mã phiên, mục tiêu, phạm vi (màn hình, tài khoản, dữ liệu), ngoài phạm vi, giới hạn thời gian, kỹ thuật dùng kèm.
  - Phần session sheet: bảng bước đã làm; bảng quan sát `O-xx` (màn hình, mô tả, biến thể đã thử, nghi bug / câu hỏi / bình thường); câu hỏi phát sinh (chuyển vào `q-and-a.md`).
  - Phần debrief: đã phủ, chưa phủ, rủi ro mới, đề xuất phiên tiếp theo.
- **Nguồn**: [ISTQB CTFL v4.0.1](https://www.istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) mục 4.4.2
- **Vì sao chưa có trong kit**: xem ADD-34; kit ghi quan sát `O-xx` trong `spec-review.md` nhưng không có mẫu phiên khám phá.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: đã kiểm chứng

### TPL-03: Checklist soát workflow CI cho QA
- **Nội dung**:
  - 5 nhóm, mỗi nhóm vài câu hỏi có / không:
    - Kích hoạt và cổng chặn: sự kiện PR / push / lịch / chạy tay đúng mục đích; bộ lọc đường dẫn có bỏ sót code dùng chung; job bắt buộc gộp có trạng thái ổn định; `needs`, `if`, `!cancelled()` đúng nghĩa
    - Lặp lại được: checkout đúng commit; ghim runtime; `npm ci` theo lockfile; khóa cache đủ hệ điều hành, phiên bản, lockfile
    - An toàn: theo ADD-23
    - Bằng chứng: báo cáo và trace tìm được, mở được, có hạn lưu; flaky và retry thể hiện riêng; job bị bỏ qua có lý do
    - Vận hành: `concurrency` không hủy lần chạy cần hoàn tất; song song / chia máy có dữ liệu độc lập và gộp báo cáo; thời gian đo trước / sau khi tối ưu
  - qa-reviewer dùng khi PR có sửa `.github/workflows/`.
- **Nguồn**: `anhdang28/github-workflow-for-qa/docs/08-review-checklist.md`, `anhdang28/github-workflow-for-qa/docs/05-scale-and-stability.md`; [GitHub Docs: Secure use reference](https://docs.github.com/en/actions/reference/security/secure-use)
- **Vì sao chưa có trong kit**: qa-reviewer có checklist theo bước pipeline, không có checklist cho thay đổi workflow CI; guide-automation mục 7 mô tả CI hiện có, không phải checklist soát.
- **Ưu tiên**: Trung bình
- **Độ tin cậy**: đã kiểm chứng phần an toàn (GitHub Docs); các nhóm còn lại là đề xuất

### TPL-04: Bảng theo dõi test cách ly và tri thức có hạn dùng
- **Nội dung**:
  - Bảng `quarantine.md`: TC, ngày cách ly, triệu chứng, nguyên nhân nghi ngờ, trace, người chịu trách nhiệm, hạn sửa, điều kiện gỡ (ADD-18), ngày gỡ.
  - Cột thêm cho `knowledge-base/` (ADD-10): mã, mô tả hành vi, nguồn, ngày kiểm, cách kiểm lại, hạn dùng, trạng thái (`ACTIVE` / `EXPIRED` / `SUPERSEDED`).
- **Nguồn**: `anhdang28/testing-with-ai/workspace-template/KNOWLEDGE.md`, `anhdang28/testing-with-ai/skills/web-e2e-testing/references/flakiness-triage-guide.md`
- **Vì sao chưa có trong kit**: đi kèm ADD-10 và ADD-18, kit chưa có hai bảng này.
- **Ưu tiên**: Thấp
- **Độ tin cậy**: chưa kiểm chứng

## Ghi chú

- **Đã xem nhưng không đề xuất vì kit đã có**: thứ tự ưu tiên locator, web-first assertion, cấm `waitForTimeout`, `trace: 'on-first-retry'`, `forbidOnly`, lint thiếu `await` + typecheck, chờ response trang nhận được, ma trận vai × trang × thao tác, idempotent tuần tự, ngân sách request, `permissions: contents: read`, ghim action theo SHA, `concurrency`, quyền tối thiểu cho agent, prompt injection từ nội dung trang, kim tự tháp test, test phải fail được, tách severity / priority, phiếu câu hỏi có đề xuất và ảnh hưởng, người duyệt độc lập không tin lời "đã sửa".
- **Đã xem nhưng bỏ vì ngoài phạm vi topic**: kiểm thử webhook (chữ ký HMAC, replay, sai thứ tự), kiểm thử cơ sở dữ liệu và migration, kiểm thử hệ thống AI / LLM, Core Web Vitals, cấu hình đa công cụ (Codex, Antigravity), ma trận ROI automation, mẫu Go / No-Go cho phát hành sản phẩm.
- **Khẳng định chưa kiểm chứng trong repo tham khảo**: các ví dụ "MiniShop", "Wallet ABC" và số liệu đi kèm (vd `V/N = 16/20`, tỉ lệ 70% ticket, "giảm 80% nhu cầu healing") là minh họa, không có nguồn đo; việc gắn golden eval với "ISTQB CT-GenAI v1.1" chưa đối chiếu syllabus đó; trích "ISTQB 5.3.2" cho mục Lessons Learned trong mẫu báo cáo là đúng (đã kiểm: 5.3.2 liệt kê lessons learned trong test completion report).
- **Bộ chỉ số D/N, A/N, V/N, VA/A** của testing-with-ai không đề xuất nguyên dạng: RTM của kit đã không tính skip / flaky / chưa chạy là đạt; phần đáng lấy (mẫu số 0 ghi N/A, tách pass lần đầu với flaky, liệt kê phần chưa kiểm lên đầu) đã đưa vào ADD-03, TPL-01, AGT-01.
