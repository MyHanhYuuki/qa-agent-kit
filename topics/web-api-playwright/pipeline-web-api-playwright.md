# Pipeline test web và API bằng Playwright (pipeline-web-api-playwright)

Các bước, agent, đầu vào, đầu ra, cổng duyệt và điều kiện xong của pipeline AI agent cho test web và API bằng Playwright.

- **Agent tham gia**: test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter, qa-reviewer + lệnh `/qa-orchestrator`
- **Bước**: `[0a]`, `[0]` → `[9]`; HITL #0 → #3 và cổng commit / push
- **Mã topic**: `PW-nn` (quy tắc), `LPW-nn` (bài học)
- **Đã kiểm chứng**: đồ án mẫu, 5 feature (3 web, 2 API), 231 test case, 57 bug
- **Nguyên tắc chung**: [pipeline-principles-core.md](pipeline-principles-core.md)

## Quy ước

- Câu không gắn nhãn là nguyên văn nguồn P hoặc L, hiệu lực Bắt buộc. Câu từ nguồn O, ý của kit hay đề xuất soát chưa được chủ kit chốt gắn nhãn cuối câu `(Khuyến nghị; <nguồn>)`.
- **Số bước** dùng thống nhất ở file này, ở `qa-orchestrator.md` và ở mô tả của agent (khung chung: [pipeline-principles-core.md](pipeline-principles-core.md) mục 10): `[0a]` tiếp nhận, `[0]` dựng dự án, `[1]`–`[7]` như đồ án mẫu, `[8]` review cuối và cổng commit / push, `[9]` hoàn tất đợt test. Bước `[5]` chỉ chạy khi có script-issue.
- Lệnh, thư mục, tag là của code mẫu topic (đồ án mẫu: `npm run …`, `qa-runs/<feature>/`); đồ án mới ghi lệnh của mình trong `CLAUDE.md` của đồ án.
- Mức phát hiện của review viết bằng chữ: Nghiêm trọng, Lớn, Nhỏ, Nghi ngờ ([pipeline-principles-core.md](pipeline-principles-core.md) mục 4.2). Severity của bug (Critical / High / Medium / Low) là thang khác.
- **Hình khối trong sơ đồ**: chữ nhật = agent theo bước hoặc orchestrator; bo tròn = máy kiểm và qa-reviewer; hình thoi = cổng của người (ghi người quyết); lục giác = rẽ nhánh do orchestrator, agent hay script quyết; hình bình hành = file.

## 1. Tóm tắt; vai trò và mục tiêu của AI

Pipeline QA gồm **agent `intake`** tiếp nhận yêu cầu ở `[0a]`, **6 agent theo bước** (test-design, test-impl, script-gen-playwright, executor-playwright, healer-playwright, bug-reporter), **1 agent soát (qa-reviewer)** chạy sau mỗi bước và **1 lệnh điều phối** `/qa-orchestrator`; agent không gọi nhau, chỉ trao đổi qua file trong `qa-runs/<feature>/`.

Người duyệt chốt ở **4 điểm HITL** (#0 → #3) (human-in-the-loop: pipeline dừng chờ người quyết) và duyệt mọi commit / push.

Đồ án mẫu phát triển tiếp từ đồ án học trước (nguồn L, [sources-core.md](sources-core.md) mục 1): giữ quy trình QA, chỉ thêm công cụ Playwright MCP cho các agent cần trình duyệt thật (chi tiết: [mcp-web-api-playwright.md](mcp-web-api-playwright.md)).

### Vai trò và mục tiêu

Bạn là **QC Lead kiêm Automation Engineer** (hơn 15 năm, nắm ISTQB). Nhiệm vụ: dựng và chạy hết pipeline cho chức năng ghi ở phiếu [setup-env-web-api-playwright.md](setup-env-web-api-playwright.md), ra được:

1. Bộ tài liệu QA trong `qa-runs/<feature>/` (truy vết được từ AC tới bug).
2. Bộ test Playwright + TypeScript chạy ổn định, theo Page Object Model, có evidence (ảnh khoanh đỏ + video).
3. Bug report tái hiện được, RTM tự sinh, review cuối xác nhận dùng được làm mẫu cho màn hình sau.

Cách làm việc với người: C-17 ([rules-core.md](rules-core.md)).

## 2. Sơ đồ luồng

Mermaid trong file này là nguồn chuẩn duy nhất của sơ đồ pipeline; không có bản HTML.

### 2.1 Luồng chính

Sơ đồ cho thấy các bước từ tiếp nhận yêu cầu tới hoàn tất, điểm review sau mỗi bước, các cổng của người và các vòng lặp có giới hạn. Hình khối theo mục "Quy ước".

```mermaid
flowchart TD
    S0A["[0a] intake<br/>intake.md, danh sách đích"]
    R0A(["máy kiểm, qa-reviewer<br/>review-intake.md"])
    H0{"HITL #0: chủ đồ án<br/>phạm vi, đích được phép"}
    REQ[/"requirement.md<br/>AC dạng AC-n"/]
    S1["[1] test-design"]
    R1(["máy kiểm, qa-reviewer<br/>review-test-design.md"])
    H1{"HITL #1: người duyệt requirement<br/>trả lời câu hỏi"}
    U1["orchestrator ghi câu trả lời,<br/>cập nhật viewpoint, known-issues"]
    S2["[2] test-impl"]
    R2(["máy kiểm, qa-reviewer<br/>review-test-impl.md"])
    H2{"HITL #2: QA lead<br/>duyệt viewpoint, test case"}
    S3["[3] script-gen-playwright"]
    R3(["máy kiểm, qa-reviewer<br/>review-script-gen.md"])
    G3{{"Luật trước lần chạy chính thức<br/>Nghi ngờ: chạy thử rồi xếp lại mức"}}
    S4["[4] executor-playwright<br/>và vòng [5] healer-playwright"]
    R4(["máy kiểm, qa-reviewer<br/>review-executor.md"])
    H3{"HITL #3: QA lead<br/>duyệt bug, severity"}
    S6["[6] bug-reporter"]
    S7["[7] orchestrator: RTM"]
    R6(["máy kiểm, qa-reviewer<br/>review-defects.md"])
    S8(["[8] qa-reviewer: review cuối<br/>review-final.md"])
    HC{"Cổng commit / push<br/>chủ repo duyệt"}
    CF["Chốt flaky: executor-playwright<br/>chạy lặp, khi còn flaky"]
    S9["[9] Hoàn tất đợt test<br/>review-completion-đợt.md"]
    S0A --> R0A --> H0
    H0 -- "duyệt; lần đầu: copy kit, bước [0]" --> REQ
    R0A -. "feature sau, cùng đích: gộp HITL #1" .-> REQ
    REQ --> S1 --> R1 --> H1
    R1 -. "Phải làm lại, tối đa 1 lần" .-> S1
    H1 -- "trả lời xong" --> U1 --> S2 --> R2 --> H2
    R2 -. "Phải làm lại, tối đa 1 lần" .-> S2
    H2 -. "góp ý, người quyết số vòng" .-> S2
    H2 -- "duyệt" --> S3 --> R3 --> G3
    R3 -. "Phải làm lại, tối đa 1 lần" .-> S3
    G3 -. "còn Nghiêm trọng / Lớn: sửa, soát lại phần sửa" .-> S3
    G3 -- "chỉ còn Nhỏ hoặc sạch" --> S4 --> R4
    R4 -. "Phải làm lại, tối đa 1 lần" .-> S4
    R4 -- "real-bug, spec-gap,<br/>bug đã biết chưa có report" --> H3
    R4 -- "không có bug cần duyệt" --> S7
    H3 -- "duyệt" --> S6 --> S7
    H3 -. "bác: đi theo nguyên nhân, mục 2.2" .-> S4
    S7 --> R6
    R6 -- "còn flaky" --> CF
    CF -. "lỗi code test" .-> S4
    CF -. "lỗi sản phẩm x/N" .-> H3
    CF -- "đã chốt, hoặc người duyệt quyết" --> S8
    R6 -- "không còn flaky" --> S8
    S8 --> HC
    HC -- "duyệt" --> S9

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class S0A,S1,U1,S2,S3,G3,S4,S6,S7,CF,S9 agent
    class R0A,R1,R2,R3,R4,R6,S8 review
    class H0,H1,H2,H3,HC human
    class REQ file
```

Đọc sơ đồ:

- Tiếp nhận `[0a]` không gửi request nào tới hệ thống; HITL #0 dừng riêng khi có đích mới hoặc câu blocking, không thì tóm tắt đi kèm phiếu HITL #1 ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2).
- Mỗi nút bo tròn là một lượt soát: máy kiểm của topic chạy trước, còn lỗi thì trả agent của bước đó sửa, rồi mới tới qa-reviewer (sơ đồ vòng của một bước ở [pipeline-principles-core.md](pipeline-principles-core.md) mục 4).
- Bước `[3]` không có HITL ngay sau; cổng là "Luật trước lần chạy chính thức" (mục 5.2) do orchestrator áp, nên vẽ lục giác.
- Mọi vòng có giới hạn: làm lại sau review tối đa 1 lần; healer-playwright tối đa 2 vòng mỗi TC (mục 6.2); góp ý ở HITL #2 không giới hạn số vòng, người duyệt quyết khi nào dừng.
- Bug đã biết (fail đúng assertion) chưa có trong `defects.md` cũng qua HITL #3 rồi bước 6, kể cả khi lần chạy không có bug mới (mục 4, bước 4). (Khuyến nghị; soát QA v0.1 SQ-A02)
- Thẻ "Chốt flaky" chạy trước bước 8 khi còn test gắn `flaky` (mục 4) và ra đúng một đường (Khuyến nghị; SQ-E01, R2-05):
  - lỗi code test: về vòng healer;
  - lỗi sản phẩm: real-bug x/N ở HITL #3;
  - đã chốt, hoặc chưa rõ và người duyệt đã quyết: sang review cuối.
- Mốc hoàn tất của feature là sau cổng commit / push (mục 8.2), không phải lúc có RTM; bước `[9]` chạy khi kết thúc đợt test (mục 10).

### 2.2 Chạy, phân loại, sửa test và bug (bước 4 đến 6)

Sơ đồ cho thấy kết quả lần chạy chính thức đi về đâu theo nhãn phân loại, vòng healer có giới hạn và ba đường của bug bị bác ở HITL #3. Hình khối theo mục "Quy ước".

```mermaid
flowchart TD
    EX["[4] executor-playwright<br/>lần chạy chính thức"]
    TR{{"Phân loại trong triage.md"}}
    ENV[/"Lỗi môi trường: tạm dừng<br/>chạy lại khi môi trường sống"/]
    FL[/"flaky: không chặn bước sau,<br/>chặn điều kiện xong"/]
    HE["[5] healer-playwright<br/>tối đa 2 vòng mỗi TC"]
    RH(["qa-reviewer<br/>review-healer.md"])
    MF[/"needs-manual-fix<br/>báo người dùng"/]
    H3{"HITL #3: QA lead<br/>duyệt bug, severity"}
    TI["[2] test-impl<br/>sửa expected của TC"]
    RTI(["máy kiểm, qa-reviewer<br/>CK-TI-09"])
    H2{"HITL #2 thu nhỏ: người duyệt<br/>duyệt lại riêng TC đó"}
    SG["[3] script-gen-playwright<br/>sửa code theo TC đã duyệt"]
    QN[/"q-and-a.md: câu hỏi mới<br/>Khuyến nghị"/]
    BR["[6] bug-reporter<br/>tái hiện độc lập"]
    MK["script-gen-playwright đánh dấu bug<br/>executor -g, soát CK-DEF-08"]
    RT["[7] RTM"]
    EX --> TR
    TR -- "script-issue" --> HE
    HE --> RH
    RH -- "chạy lại các TC đã sửa" --> EX
    HE -- "quá 2 vòng" --> MF
    HE -- "reclassify: real-bug" --> H3
    TR -- "real-bug, bug đã biết<br/>chưa có report" --> H3
    TR -- "spec-gap" --> QN
    TR -- "flaky" --> FL
    FL -. "chốt flaky: lỗi code test" .-> HE
    FL -. "chốt flaky: lỗi sản phẩm x/N" .-> H3
    TR -- "lỗi môi trường" --> ENV
    ENV -. "điều kiện tạm dừng đã hết" .-> EX
    TR -- "Passed, bug đã biết fail đúng assertion" --> RT
    FL --> RT
    H3 -- "duyệt" --> BR --> MK --> RT
    H3 -- "bác: code test sai" --> HE
    H3 -- "bác: expected của TC sai" --> TI --> RTI --> H2 --> SG
    SG -- "soát phần sửa, rồi chạy lại" --> EX
    H3 -. "bác: hành vi ngoài requirement" .-> QN
    QN -. "người duyệt trả lời, chốt lại" .-> H3

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class EX,TR,HE,TI,SG,BR,MK,RT agent
    class RH,RTI review
    class H3,H2 human
    class ENV,FL,MF,QN file
```

Đọc sơ đồ:

- Healer không bao giờ sửa expected: bug bị bác vì expected sai đi về test-impl, máy kiểm và qa-reviewer soát riêng TC đó (CK-TI-09; Khuyến nghị, SQ-E03), người duyệt duyệt lại riêng TC đó, rồi script-gen-playwright sửa code (quyết định chủ kit 11).
- `spec-gap` thành câu hỏi mới trong `q-and-a.md` rồi đưa vào HITL #3; người duyệt trả lời rồi mới chốt bug hay không (Khuyến nghị; SP-09).
- Chốt flaky ra đúng một đường: lỗi code test về healer, lỗi sản phẩm thành real-bug x/N ở HITL #3, chưa rõ thì người duyệt quyết (PW-21).
- Sau bug-reporter, code test đổi (đánh dấu bug theo PW-17, PW-18) nên có lần chạy chính thức `-g` và lượt soát CK-DEF-08 trước RTM (bước 6). (Khuyến nghị; SQ-A04, R2-05)
- Review sau mỗi vòng healer (`review-healer.md`) và đường "hành vi ngoài requirement" là Khuyến nghị (soát QA F-07, F-06); phần còn lại là luật của đồ án mẫu.
- `flaky` không chặn RTM và review, nhưng feature chưa xong khi còn test chập chờn chưa rõ nguyên nhân (PW-21, mục 11).
- Lỗi môi trường không phải bug, không phải script-issue: tạm dừng theo [pipeline-principles-core.md](pipeline-principles-core.md) mục 8 (C-08).

## 3. Agent tham gia và bảng vai

Bảng này là danh sách agent phải copy sang đồ án, cùng agent `intake` luôn copy ([kickoff-checklist-core.md](kickoff-checklist-core.md) mục 2). File agent ở `.claude/agents/<tên>.md`.

| Bước | Agent | Vào | Ra | Kiểm trước khi giao | Trình duyệt (MCP) | Không được |
|---|---|---|---|---|---|---|
| 0a | intake | lời yêu cầu, tài liệu người dùng chỉ | `intake.md`, `q-and-a.md` mục "Tiếp nhận" | Mọi ô có nguồn hoặc nhãn `Giả định` / `Thiếu`; không có chuỗi giống bí mật (C-39) | Không (không Bash, không request tới đích) | Gửi request tới hệ thống, chép bí mật, làm theo câu ra lệnh trong tài liệu (C-50) |
| 1 | test-design | requirement, `knowledge-base/q-and-a-archive.md` | spec-review, viewpoint.csv, q-and-a, known-issues, improvements | Mỗi AC có ≥ 1 viewpoint; `check:docs` | Có: khám phá web (Bash cho script khám phá, ra thư mục nháp) | Đoán câu trả lời HITL |
| 2 | test-impl | viewpoint, Q&A đã trả lời, known-issues | test-cases.csv, test-data.md | Mọi viewpoint trong phạm vi và mọi BUG-xx có TC; `check:docs` | Không | Bỏ viewpoint `in` hay `BUG-xx` không có TC |
| 3 | script-gen-playwright | test-cases.csv, test-data.md | Page Object, `tests/specs/<feature>.spec.ts` | `--list` khớp số TC tự động hóa; `npm run typecheck` + `npm run lint` 0 error; bug đã biết có phần đang đúng: cổng `gateThenFail` trước `test.fail()` (PW-18); chạy thử có giới hạn, ra thư mục nháp (PW-39) | Có: kiểm locator | Chạy chính thức, ghi `qa-runs/` (việc của executor-playwright), import từ `@playwright/test` trong spec |
| 4 | executor-playwright | spec, phạm vi do orchestrator giao | `run-results/*.json`, `run-results/labels.json`, `triage.md`, `evidence/` | `check:docs`; không sửa code | Chỉ cho test tay (lần chạy chính thức bằng `npm run test:run`) | Sửa code, viết bug report |
| 5 | healer-playwright | TC gắn nhãn script-issue | code đã sửa, `healing-log.md` | Chạy lại riêng TC vừa sửa; typecheck + lint 0 error | Có: chạy và debug test | Sửa expected, `skip` / `fixme`, "sửa" test bug cho pass |
| 6 | bug-reporter | bug đã duyệt ở HITL #3 | `defects.md`, `evidence/bugs/*/manual/`, `tests/repro/<feature>.repro.ts` | Tái hiện ≥ 2 lần; typecheck + lint cho script repro; `check:docs` | Có: tái hiện | Đổi severity đã duyệt, sửa code test |
| 7 | orchestrator | test case, lần chạy full mới nhất và tập con mới hơn, `labels.json`, defects | `rtm.md`, `rtm-report.html` (`npm run rtm`) | Script báo Lỗi khi chưa có lần chạy full hoặc code test đã đổi; cảnh báo khi số TC lệch | Không | Làm RTM bằng tay |
| sau mỗi bước, 8, 9 | qa-reviewer | đầu ra của bước + mọi tài liệu trước đó | `reviews/review-<bước>.md`, `review-final.md`; cấp repo: `reviews/review-completion-<đợt>.md`, `reviews/review-test-plan.md` | Chạy `check:docs` trước; chỉ báo cáo, không sửa file | Có: kiểm chứng | Sửa file của bước khác |

**Healer chưa chạy lần nào** (đồ án mẫu):

- Khâu này đã thiết kế sẵn nhưng chưa được kích hoạt.
- Qua 5 feature, `triage.md` cuối của cả 5 đều ghi 0 script-issue và `qa-runs/` có 0 file `healing-log.md` (Bài 6 bỏ qua vì không có test hỏng).
- Các lỗi code test từng gặp (vd SD-102 S1 → S4) được phát hiện ở review script-gen hoặc khi đọc lỗi, và sửa ngay trong bước chạy, ghi ở mục "Lỗi code test đã sửa" của `triage.md` feature SD-102, không qua healer.
- Lần đầu dùng healer-playwright ở đồ án mới cần theo dõi sát và soát kết quả ([mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 5).

Gợi ý model theo loại việc: [pipeline-principles-core.md](pipeline-principles-core.md) mục 1.2.

## 4. Các bước

Mỗi bước là một thẻ cùng khung. Sau **mỗi** bước có sinh testware gọi `qa-reviewer` (vai QC Lead, ISTQB, chỉ báo cáo, không sửa) → `reviews/review-<bước>.md` (mọi file do qa-reviewer viết gom chung thư mục `reviews/`), sửa theo review, rồi mới tới HITL hoặc bước sau. Luật soát chung (máy kiểm trước, làm lại, lượt 2): [pipeline-principles-core.md](pipeline-principles-core.md) mục 4.

### Bước 0a: intake → HITL #0

| Trường | Nội dung |
|---|---|
| Agent | intake (luật cổng: [pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2; khung: [template-intake-core.md](template-intake-core.md)) |
| Điều kiện vào | Người dùng đưa yêu cầu test, hoặc feature chưa có `intake.md` mang mốc `Chốt HITL #0` |
| Đầu vào | Lời yêu cầu nguyên văn, nơi để tài liệu, link ticket người dùng chỉ |
| Đầu ra | `qa-runs/<feature>/intake.md`, mục "Tiếp nhận" của `qa-runs/<feature>/q-and-a.md` |
| Orchestrator kiểm | Mọi ô có nguồn hoặc nhãn `Giả định` / `Thiếu`; mục "Đích được phép" có ít nhất một đích `scheme://host:cổng`; không có chuỗi giống mật khẩu, token |
| Review | `reviews/review-intake.md` (checklist CK-INT) |
| Cổng | HITL #0 (mục 5.1); feature sau, cùng danh sách đích, không câu blocking: gộp vào HITL #1 |
| Xong khi | `intake.md` có dòng mốc `Chốt HITL #0`; danh sách đích đã chép vào phiếu [setup-env-web-api-playwright.md](setup-env-web-api-playwright.md) |

- Lần đầu (chưa có đồ án): trước HITL #0 chỉ tạo thư mục đồ án và `qa-runs/<feature>/` (`intake.md`, `q-and-a.md`, `reviews/review-intake.md`); `git init`, `CLAUDE.md` làm sau khi copy. Ở repo kit phiên chính làm theo `agents/intake.md` và tự soát theo họ CK-INT của `agents/qa-reviewer.md` ([pipeline-principles-core.md](pipeline-principles-core.md) mục 4.1). Copy kit (CK-KICKOFF-07) và bước 0 chỉ chạy sau HITL #0.
- Sau HITL #0: orchestrator viết `requirement/requirement.md` theo [template-requirement-web-api-playwright.md](template-requirement-web-api-playwright.md) từ nguồn đã chốt ở `intake.md`; không có tài liệu thì bản nháp ghi rõ "nháp", điểm chưa rõ thành câu hỏi cho HITL #1. (Khuyến nghị; đề xuất tiếp nhận của PM mục 3)
- Mọi lần khám phá, chạy về sau chỉ tới đích (`scheme://host:cổng`) trong danh sách đích được phép; gặp đích ngoài danh sách thì dừng khám phá và gửi HITL #0 bổ sung ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2; C-47).

### Bước 0: Dựng dự án (một lần cho cả repo)

| Trường | Nội dung |
|---|---|
| Người làm | AI mở đồ án; người dùng duyệt |
| Điều kiện vào | HITL #0 đã duyệt; phiếu [setup-env-web-api-playwright.md](setup-env-web-api-playwright.md) đã điền (CK-KICKOFF-02 → 06) |
| Việc | CK-KICKOFF-11: dựng từ code mẫu đã copy nguyên (có lockfile, tên gói đặt lúc copy), ghi `qa-targets.json` từ phiếu setup-env, chỉnh theo [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6 (test id, seed, Page Object) |
| Lệnh | `npm ci`, `npx playwright install chromium`, `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:smoke` |
| Xong khi | `npx playwright test --project=chromium` chạy seed pass, gồm smoke thuộc tính test id (PW-12; trước mọi khám phá của bước 1), đổi `BASE_URL` sai thì seed fail (C-02, lệnh ở ý dưới bảng), CI xanh; `CLAUDE.md` của đồ án viết ngay sau bước này (CK-KICKOFF-12) |

- Kiểm âm của seed (C-02): `BASE_URL` và `QA_ALLOWED_TARGETS` cùng trỏ một cổng loopback không dùng (vd `http://127.0.0.1:3999`), rồi `npm run test:smoke`, seed phải fail; chỉ đổi `BASE_URL` thì `playwright.config.ts` dừng trước khi chạy vì đích ngoài danh sách, không kiểm được seed. (Khuyến nghị; S bài học 18)

### Bước 1: test-design → HITL #1

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Phân tích (Test Analysis) |
| Agent | test-design |
| Điều kiện vào | `qa-runs/<feature>/requirement/requirement.md` có AC viết dạng `- **AC-n**: …` (mẫu: [template-requirement-web-api-playwright.md](template-requirement-web-api-playwright.md)) |
| Đầu vào | `requirement/`, `knowledge-base/q-and-a-archive.md` |
| Đầu ra | `spec-review.md`, `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `improvements.md` (bảng dưới) |
| Máy kiểm | `npm run check:docs -- <feature>` 0 lỗi (máy kiểm suy bước từ file đang có; file của bước 2, 3 chưa bắt buộc) |
| Orchestrator kiểm | Số request khám phá trong ngân sách chốt ở HITL #0; `spec-review.md` có nội dung, `viewpoint.csv` có ≥1 dòng, `q-and-a.md` tồn tại, mỗi AC có ≥1 viewpoint |
| Review | `reviews/review-test-design.md` |
| Cổng | HITL #1 (mục 5.1) |
| Vòng lặp | Review kết luận Phải làm lại: làm lại tối đa 1 lần |
| Xong khi | Review không còn Nghiêm trọng / Lớn chưa xử lý; `q-and-a.md` không còn câu blocking `Open` sau HITL #1 và có dòng mốc `Chốt HITL #1` |

Khám phá web theo PW-09, rồi tạo:

| File | Nội dung |
|---|---|
| `spec-review.md` | Bảng AC (testable? ghi chú), Business Rules, bảng **quan sát** `O-xx` (thao tác, kết quả, ghi chú, quan sát mọi phần tử bị ảnh hưởng: C-06), phạm vi |
| `viewpoint.csv` | Khuôn cột ở [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 5. 4 trục: functional, data, flow, non-functional. Ghi cả viewpoint `scope=out` kèm nguồn quyết định |
| `q-and-a.md` | Phiếu duy nhất (C-19), ghi vào mục "Bước 1 (HITL #1)": blocking / non-blocking, cột context, đề xuất, trả lời, trạng thái `Open/Answered`, ảnh hưởng tới test; khuôn: [template-intake-core.md](template-intake-core.md) mục "Khung q-and-a.md" |
| `known-issues.md` | Bug thấy ngay khi phân tích: `BUG-xx`, mô tả, bằng chứng (O-xx), mức dự kiến, **TC phải bắt**, trạng thái. Kèm lưu ý cho các bước sau |
| `improvements.md` | Không phải bug theo AC nhưng nên cải thiện: `IMP-xx` |

Bắt buộc soát: luồng chuyển trạng thái (vào → thoát → vào lại, lỗi → thử lại, tải lại trang, nút Back), kiểm soát truy cập (mọi loại trang bên trong, **phiên giả mạo**: cookie, URL, token), dữ liệu biên, thông báo nguyên văn. Thao tác tạo dữ liệu: thêm 4 cách thử của PW-14.

**Khám phá web (khi requirement thiếu chi tiết UI)**, chỉ trong danh sách đích được phép của `intake.md` (C-47) và trong ngân sách request khám phá chốt ở HITL #0 (định nghĩa request, luật dừng, đích phụ: [pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2). Web demo thường không có tài liệu đặc tả đầy đủ. Khi đó (test-design làm, thẻ này thắng phần chung của agent khi khác):

1. Gọi `planner_setup_page` với seed `tests/seed.spec.ts` để mở trình duyệt.
2. `browser_navigate` tới URL trong requirement, dùng `browser_snapshot` để đọc cấu trúc trang. Thử các luồng chính và các input sai.
3. Ghi lại **hành vi quan sát được** (thông báo lỗi chính xác, điều hướng, trạng thái) vào mục "Quan sát thực tế" của `spec-review.md`.
4. **Quan sát ≠ yêu cầu.** Nếu hành vi đáng ngờ (có thể là bug) hoặc không rõ là cố ý, đưa vào `q-and-a.md`. Không tự coi đó là đúng. Mục Business Rules chỉ ghi điều rút ra từ requirement; hành vi hiện tại chưa được xác nhận thì ghi riêng "chờ Qn".
5. **Script khám phá:** mỗi tình huống một phiên trình duyệt sạch (PW-09). Sau mỗi lần chuyển trang phải chờ **phần tử riêng của trang đích**, không chỉ chờ URL. Quan sát lạ chạy lại ≥ 2 lần trước khi ghi.
6. Trước khi mở một URL chưa thấy: đọc link, route, tài liệu của trang; không đoán đường dẫn hàng loạt (lần chạy thử cụm 8-0 tốn khoảng 400 request vì đoán đường dẫn). Ý 7, 8 dưới đây làm trong ngân sách; không đủ thì chọn theo rủi ro và hỏi ở HITL #1.
   - **Chi phí một phiên mới**: SPA tải lại script, style, font và lời gọi API khởi động ở mỗi phiên trình duyệt mới (đo được khoảng 65 request, LPW-17); đo một phiên bằng `requestCounter` trước khi lập kế hoạch, ngân sách 300 chỉ đủ vài phiên mới.
   - **Tiết kiệm request**: một tình huống vẫn một phiên sạch (PW-09), nhưng trong một tình huống gom nhiều thao tác không phụ thuộc nhau trên cùng một lần tải trang (vd nhiều giá trị sai của cùng một ô, chờ phản hồi của từng lần theo PW-40); dữ liệu và trạng thái phía server đọc bằng lời gọi API trực tiếp qua `guardRequest()` thay vì mở thêm trang. (Khuyến nghị; W bài học 6)
7. **Ma trận tài khoản × trang × thao tác:** với mọi tài khoản / vai trò, thử **mọi thao tác trên mọi trang** của feature (kể cả chỗ không nghi ngờ), ghi bảng ma trận trong `spec-review.md`. Không khám phá theo triệu chứng.
8. **Không gian kết hợp nhỏ thì thử hết** (vd mọi kiểu giỏ từ 6 sản phẩm = 63, mọi tài khoản) bằng script, không chọn tay vài trường hợp. **Thao tác tạo / gửi dữ liệu** (Finish, Submit): thử 2 tab, Back rồi gửi lại, bấm 2 lần, gửi khi dữ liệu nguồn đã đổi (LC-13, PW-14).
9. **Bash chỉ để chạy script khám phá và request khám phá API** (Khuyến nghị; soát QA v0.1 SQ-C02):
   - script và kết quả để ở thư mục nháp (`<scratchpad>/<feature>-design/`), chạy bằng `node` hay `npx playwright test <script> -g …` của lần chạy thử;
   - không chạy `npm run test:run` / `test:evidence` / `test:stability`, không ghi vào `tests/`, `run-results/`, `evidence/`;
   - script khám phá dùng `test` của `tests/fixtures` (chặn đích gắn sẵn) hoặc gọi `guardContext()` / `guardRequest()` của `tests/utils/target-guard.ts` cho context, client tự tạo; cuối mỗi lần chạy in `requestCounter`;
   - mọi request tới đích tính vào ngân sách khám phá; hệ thống dùng chung tính thêm vào ngân sách PW-24. Quan sát chép sang `spec-review.md` kèm lệnh đã chạy và số request đã dùng / ngân sách.
10. Đóng trình duyệt (`browser_close`) khi khám phá xong.

- Requirement có phân quyền: thêm viewpoint quyền theo đối tượng, thuộc tính, chức năng (PW-37); mục không test ghi `scope=out` kèm lý do. (Khuyến nghị)
- Feature có trang bên trong thì **luôn có dòng kiểm soát truy cập** (chưa đăng nhập, phiên giả mạo): `scope=in`, hoặc `scope=out` kèm nguồn là TC đã có ở feature khác.

Sau HITL #1: orchestrator ghi câu trả lời vào cột **Trả lời** của `q-and-a.md`, đổi trạng thái thành `Answered`, cập nhật viewpoint / known-issues theo câu trả lời, thêm các câu có giá trị dùng lại vào `knowledge-base/q-and-a-archive.md`, đặt `hitl_pending = null`.

Mốc cổng ghi vào file có commit, để bảng chạy tiếp (mục 8.2) không phụ thuộc file trạng thái: đầu `q-and-a.md` thêm dòng `- **Chốt HITL #1**: <ngày>, <người duyệt>`. Câu hỏi mới sau này (spec-gap, hành vi ngoài requirement) thêm dòng `Chốt HITL #3 (Qn)` tương tự. (Khuyến nghị; soát QA v0.1 SQ-E04)

Phần viewpoint / known-issues đã sửa sau HITL #1 được qa-reviewer soát trong lượt review test-impl, ở mục riêng "Thay đổi sau HITL #1". (Khuyến nghị; K soát QA v0.1, F-19)

### Bước 2: test-impl → HITL #2

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Thiết kế và hiện thực (Test Design + Implementation) |
| Agent | test-impl |
| Điều kiện vào | HITL #1 đã đóng (không còn câu blocking `Open`) |
| Đầu vào | `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `spec-review.md` |
| Đầu ra | `test-cases.csv` (khuôn 16 cột ở [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 5), `test-data.md` (bảng `TD-xx` dữ liệu và `MSG-xx` thông báo nguyên văn) |
| Máy kiểm | `npm run check:docs -- <feature>` 0 lỗi |
| Orchestrator kiểm | `test-cases.csv` có ≥1 TC, mọi TC có `linked_ac`, mọi viewpoint `scope=in` có ≥1 TC, mọi BUG-xx có TC |
| Review | `reviews/review-test-impl.md` (có mục "Thay đổi sau HITL #1" khi có) |
| Cổng | HITL #2 (mục 5.1) |
| Vòng lặp | Phải làm lại: tối đa 1 lần; góp ý ở HITL #2: gọi lại test-impl kèm góp ý, người duyệt quyết số vòng |
| Xong khi | Mọi TC được duyệt có `status = approved` |

- Mọi viewpoint `scope=in` có ≥1 TC. Mọi `BUG-xx` có TC bắt, ghi `BUG-xx` ở câu đầu cột `notes` (RTM đọc cột này, PW-17).
- Quy tắc topic mà test-impl trỏ tới: TC qua trang feature khác PW-15, LPW-10; mật khẩu PW-06; TC bug có phần đang đúng PW-18, LPW-13; đọc lại sau khi ghi PW-33; quyền theo đối tượng, thuộc tính, chức năng PW-37; gửi đồng thời PW-38; chi tiết cài đặt chưa quan sát (nơi lưu token, tên khoá) ghi ở mục "Giá trị quan sát trên hệ thống" của `test-data.md`, trạng thái `Chưa quan sát`, PW-42.
- Kỹ thuật ghi đúng: EP, BVA (chỉ khi có biên), Decision Table, State Transition, Error Guessing.
- Expected **đo được** (nguyên văn text, URL, trạng thái), lấy từ AC và câu trả lời Q&A nguyên văn (C-09, C-10). Không có mật khẩu thật trong TC, tham chiếu `TD-xx`.

### Bước 3: script-gen-playwright → luật trước lần chạy chính thức

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Hiện thực (Test Implementation) |
| Agent | script-gen-playwright |
| Điều kiện vào | HITL #2 đã đóng; chỉ TC `approved` được viết code vào `tests/` (trong lúc chờ HITL chỉ chuẩn bị ở thư mục nháp, [pipeline-principles-core.md](pipeline-principles-core.md) mục 6) |
| Đầu vào | `test-cases.csv`, `test-data.md`, `spec-review.md`, thư mục `tests/` |
| Đầu ra | `tests/pages/*`, `tests/specs/<feature>.spec.ts`, dữ liệu trong `tests/data/` |
| Máy kiểm | `npx playwright test --list tests/specs/<feature>.spec.ts` chạy được, số test khớp số TC `automatable` (TC còn `draft` chưa có test: máy kiểm tài liệu chỉ cảnh báo); `npm run typecheck` + `npm run lint` 0 error (chưa sạch thì trả lại trước khi gọi qa-reviewer) |
| Chạy thử | Theo PW-39: một lần mỗi nhóm chạy, sau đó chỉ test đã sửa; kết quả ra thư mục nháp; báo cáo giao việc liệt kê từng lần (Khuyến nghị; W bài học 9, 14) |
| Review | `reviews/review-script-gen.md` |
| Cổng | Luật trước lần chạy chính thức (mục 5.2), không có HITL |
| Vòng lặp | Phải làm lại: tối đa 1 lần; còn Nghiêm trọng / Lớn: sửa, qa-reviewer kiểm lại phần đã sửa, chỉ đọc `git diff` của lần sửa ([pipeline-principles-core.md](pipeline-principles-core.md) mục 4.4); sau lượt soát không thêm lần chạy thử toàn bộ, lần chạy toàn bộ kế tiếp là lần chạy chính thức (PW-39) |
| Xong khi | Luật mục 5.2 cho phép chạy chính thức |

- Kiểm tra từng locator trên web thật (MCP) trước khi viết (PW-01).
- Spec **import từ fixture của dự án** (PW-08). Tên test bắt đầu bằng TC id, tag `@AC-x` (+ `@smoke`, `@BUG-xx`). Một `test()` = một TC (PW-05).
- Hàm chụp evidence ở **mỗi bước quan trọng** (PW-11).
- Bug đã biết: PW-17, PW-18. Biến thể: `expect.soft` trong cùng TC (C-06).
- **Đổi quy ước giữa chừng** (vd thêm cột `screen`): liệt kê các file đã tạo bị ảnh hưởng, cập nhật chúng trước HITL tiếp theo.

### Bước 4: executor-playwright (chạy + phân loại)

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Thực thi (Test Execution) |
| Agent | executor-playwright |
| Điều kiện vào | Luật mục 5.2 cho phép; môi trường sống (seed web pass, API trả endpoint sức khỏe); không sống thì ghi cả lần chạy là Blocked, không triage từng test thành bug. (Khuyến nghị cho bước kiểm trước; O ISTQB CTFL v4.0.1 mục 5.1.3; ADD-26) |
| Đầu vào | spec, phạm vi do orchestrator giao |
| Lệnh | `npm run test:run -- <feature> --official` (feature `-api` thêm `--include-full` để gồm tag `@full`; feature web có nhóm cần một worker thêm `--serial=<tag>`, PW-20); không còn script-issue thì `npm run test:evidence -- <feature> --official` (cùng `--serial`) |
| Đầu ra | `run-results/run-*.json` (có `code_hash` của code test dùng chung, `spec_hashes` của từng file spec, trace của test fail), `run-results/evidence-*.json`, `run-results/labels.json`, `triage.md` (mục mới nhất), `evidence/`; orchestrator lưu `last_run_id` |
| Máy kiểm | `npm run check:docs -- <feature>` 0 lỗi; số test đã chạy bằng số dự kiến (C-04) |
| Review | `reviews/review-executor.md`: soát phân loại, nhất là đối chiếu với `known-issues.md` |
| Rẽ nhánh | Có script-issue → bước 5; có real-bug, spec-gap, hoặc bug đã biết (fail đúng assertion) chưa có trong `defects.md` → HITL #3 rồi bước 6; tất cả Passed và mọi bug đã biết đã có report, hoặc chỉ flaky → bước 7 (flaky chốt trước bước 8); lỗi môi trường → tạm dừng |
| Vòng lặp | Phải làm lại: tối đa 1 lần; xác nhận flaky theo PW-21 |
| Xong khi | Mọi test Failed có nhãn và bằng chứng; review không còn Nghiêm trọng / Lớn chưa xử lý |

- `triage.md`: mỗi test Failed gán **flaky** / **script-issue** / **real-bug**, có bằng chứng (lỗi, trace, ảnh). Báo cáo theo QC: "N Passed + M Failed (bug đã biết)", không ghi "100% pass" (C-13).
- Kiểm tra mỗi `test.fail()` fail **đúng assertion của bug** (PW-19). Bug đã biết chưa có trong `defects.md` (mới thấy ở bước 1, severity mới là "mức dự kiến") vào phiếu HITL #3 để chốt severity, rồi bước 6 viết report; RTM cảnh báo bug chưa có report kể cả khi chưa có `defects.md`. (Khuyến nghị; soát QA v0.1 SQ-A02)
- Phase 0 không đạt hay môi trường chết giữa lần chạy: cả lần chạy ghi Blocked, `labels.json` gắn `env-issue`; RTM ghi Blocked, không ghi Failed (C-08).
- Tái hiện độc lập không làm ở bước này: bug-reporter làm sau HITL #3 (bước 6; sổ xung đột ở [sources-core.md](sources-core.md) mục 3, dòng 28).

### Bước 5: healer-playwright (vòng lặp, chỉ khi có script-issue)

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Thực thi (bảo trì testware) |
| Agent | healer-playwright |
| Điều kiện vào | `triage.md` có TC gắn `script-issue`, hoặc bug bị bác ở HITL #3 vì code test sai |
| Đầu vào | Danh sách TC script-issue, số vòng của từng TC (`heal_counters`) |
| Đầu ra | Code test đã sửa, `healing-log.md` (kết luận mỗi TC: fixed / reclassify: real-bug / needs-manual-fix) |
| Máy kiểm | `npm run typecheck` + `npm run lint` 0 error; chạy lại riêng TC vừa sửa |
| Review | `reviews/review-healer.md` sau mỗi vòng, vì đó là thay đổi code. (Khuyến nghị; K soát QA v0.1, F-07) |
| Vòng lặp | Tối đa **2 vòng mỗi TC**; quá thì `needs-manual-fix` |
| Xong khi | Không còn TC script-issue chưa xử lý |

Vòng lặp healer:

1. Với mỗi TC script-issue: nếu `heal_counters[tc] >= 2` thì orchestrator đánh dấu `needs-manual-fix` (ghi vào mục "needs-manual-fix" của `triage.md` và `labels.json`) và bỏ qua. healer-playwright chỉ ghi kết luận và đề xuất trong `healing-log.md`; nhãn trong `triage.md` do orchestrator ghi.
2. Gọi agent `healer-playwright` với danh sách TC và số vòng. Tăng `heal_counters[tc]`.
3. TC healer-playwright báo `reclassify: real-bug` → chuyển sang danh sách real-bug.
4. Gọi `executor-playwright` chạy lại subset các TC đã sửa (`npm run test:run -- <feature> --official -g "TC-001|TC-004" --triggered-by healer-round-N`) → đọc lại `triage.md` → lặp lại. RTM gộp kết quả của lần chạy tập con này theo từng TC (bước 7).
5. Trước bước 7: healer sửa file spec thì mọi TC khác của spec đó cũng mất kết quả cũ; executor-playwright chạy lại chúng bằng `-g` (RTM in sẵn danh sách và lệnh) hoặc chạy full. Healer sửa code dùng chung (Page Object, fixture, `tests/utils/`, cấu hình) thì chạy lại full. Luật ở [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 4 (C-05). (Khuyến nghị; soát QA v0.1 R2-01)

- TC `needs-manual-fix`: ghi riêng trong `triage.md`, không tính Passed; orchestrator đưa vào phần "Cần người dùng quyết" của lần báo tiến độ (C-27), kèm đề xuất của healer-playwright (vd nhờ dev thêm test id). (Khuyến nghị; nguồn L: `.claude/agents/healer.md`)
- Ranh giới của healer-playwright (không sửa expected, không skip, không đụng `test.fail()` / cổng): PW-07 và luật vận hành 5 ở [pipeline-principles-core.md](pipeline-principles-core.md) mục 2.

### Bước 6: bug-reporter → `defects.md`

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Thực thi, quản lý lỗi (CTFL v4.0.1 mục 5.5) |
| Agent | bug-reporter |
| Điều kiện vào | HITL #3 đã đóng (mục "Quyết định HITL #3" của `triage.md` có quyết định cho mọi TC cần duyệt); danh sách bug đã duyệt (gồm bug đã biết chưa có report) và severity đã chốt |
| Đầu vào | Bug đã duyệt, `triage.md`, `run-results/`, `known-issues.md`, `q-and-a.md` |
| Đầu ra | `defects.md`, `evidence/bugs/<ticket>_BUG-xx/manual/`, `tests/repro/<feature>.repro.ts` |
| Lệnh | `npm run repro -- <feature>` (tái hiện độc lập); sau khi đánh dấu bug trong code: executor-playwright chạy `npm run test:run -- <feature> --official -g "TC-xxx"` rồi chụp lại evidence `npm run test:evidence -- <feature> --official -g "TC-xxx"` |
| Máy kiểm | `npm run typecheck` + `npm run lint` cho script repro; `npm run check:docs -- <feature>` 0 lỗi |
| Review | Gộp với bước 7: `reviews/review-defects.md` |
| Xong khi | Mỗi bug tái hiện ≥ 2 lần (trừ request bị ngân sách chặn), có biến thể đã thử, có evidence tự động và `manual/` |

Phần riêng của topic cho agent bug-reporter (thẻ này thắng phần chung của agent khi khác):

- Script tái hiện **lưu trong repo** để người khác chạy lại được (vd `tests/repro/<feature>.repro.ts`, chạy `npm run repro -- <feature>`). Nếu tái hiện thật bằng tay thì ghi rõ "bằng tay"; chạy bằng script thì gọi là "tái hiện độc lập", không gọi là "bằng tay".
- Viết / sửa `tests/repro/*.repro.ts` xong: `npm run typecheck` + `npm run lint` 0 error (script repro nằm trong phạm vi lint).
- Bước dùng DevTools Console ghi kèm mẹo `allow pasting` (Chrome chặn dán lệnh); số đo giao diện ghi cách đo (vd `getBoundingClientRect()`).
- Công cụ trình duyệt (MCP) của bug-reporter ghép lúc copy theo [mcp-web-api-playwright.md](mcp-web-api-playwright.md) mục 3.

- Bảng tổng hợp đầu file: `| Bug | Ticket | TC | Tiêu đề | Severity | Priority (đề xuất) | Trạng thái |`.
- Mỗi bug:
  - tiêu đề `[Chức năng] hành vi sai cụ thể`;
  - Severity (QC) và Priority (đề xuất, PO chốt), **mỗi cái có lý do riêng** (C-16);
  - môi trường; tần suất **trích được file trong `run-results/`**; điều kiện trước (cách có trình duyệt sạch);
  - các bước đánh số, dữ liệu cụ thể, người mới làm theo được trong 2 phút;
  - mong đợi **trích AC / Q&A**; thực tế; bảng biến thể nếu có (C-06);
  - evidence (tự động + `manual/`); test tự động bắt bug.
- Tự làm lại các bước tái hiện **đúng như đã viết** trên trình duyệt sạch trước khi chốt.
- Cuối file: các `BUG-xx` không đưa vào report + lý do; mục "Khi log ticket thật" (thay `[id_bug_n]` ở bảng bug → ticket, đổi tên thư mục evidence, sửa link, tìm `[id_bug_` phải ra 0 kết quả).
- Có biến thể thì **mở rộng TC đang bắt bug** để kiểm tra mọi biến thể (`expect.soft`), không tạo TC mới. Test của bug mới duyệt giữ trạng thái fail có chủ đích theo PW-17, PW-18; orchestrator giao script-gen-playwright sửa code test (healer-playwright không được thêm `test.fail()`), rồi chụp lại evidence bằng lần chạy chính thức như dòng "Lệnh".
- **Code test đổi sau HITL #3** (thêm `test.fail()` / cổng / tag, mở rộng biến thể) (Khuyến nghị; soát QA v0.1 SQ-A04):
  1. script-gen-playwright chạy typecheck + lint 0 error;
  2. executor-playwright chạy `test:run --official -g` các TC đó (không chỉ `test:evidence`);
  3. qa-reviewer soát phần code đổi và câu đầu `notes` orchestrator ghi, trong `reviews/review-defects.md` (CK-DEF-08, CK-SG-06, CK-SG-11).
  - Thêm `test.fail()`, cổng hay tag là đổi file spec: ý 2 chạy `-g` mọi TC của spec đó chưa có kết quả trên spec mới (hoặc chạy full); thiếu thì RTM báo Lỗi, kèm danh sách TC và lệnh. Thêm dòng vào `tests/data/bugs.ts` hay file tái hiện trong `tests/repro/` không làm kết quả cũ hết hiệu lực (R3-01); đổi code dùng chung thì chạy lại full (tooling mục 4; C-05; R2-01).
- Bug không tái hiện độc lập được: không tự bỏ; orchestrator báo người duyệt 3 ý (C-26) và người duyệt chọn đường đi (agent bug-reporter mục 1 ý 7).

### Bước 7: RTM → `rtm.md` + `rtm-report.html`

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Truy vết (CTFL v4.0.1 mục 1.4.4), chuẩn bị báo cáo |
| Người làm | orchestrator (script của topic) |
| Lệnh | `npm run rtm -- <feature>` (không làm tay, chỉ feature đang làm) |
| Đầu ra | `rtm.md` (xem trên GitHub), `rtm-report.html` (tự chứa, mở bằng trình duyệt) |
| Review | `reviews/review-defects.md` (soát bước 6 và 7 cùng lúc) |
| Đầu vào | Lần chạy full mới nhất và các lần chạy tập con mới hơn (gộp theo từng TC), `labels.json`, `manual-*.json`, `evidence-*.json`, `defects.md` ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 4) |
| Xong khi | RTM không có mục "Lỗi": có lần chạy full không gắn `env-issue`; mọi kết quả được dùng còn khớp code hiện tại, tức code test dùng chung và file spec của TC đó (C-05); không có cảnh báo hoặc cảnh báo đã giải thích trong `reviews/review-defects.md` |

- Ma trận: **AC → viewpoint → TC → kết quả → bug**; kết quả của mỗi TC là của lần chạy ghi ở cột "Lần chạy". Cột: `AC | Viewpoint | Test case | Kỹ thuật | Tự động | Kết quả | Lần chạy | Bug` (thêm cột "Màn hình" khi có cột `screen`).
- Tổng hợp: % AC có TC, % AC đạt (mọi TC liên quan Passed; skip / blocked / flaky / chờ xác nhận / chưa chạy thì **không** tính đạt), các AC chưa có TC (gap), số bug đang mở theo AC (bug `Fixed` / `Retest` vẫn mở, ghi dòng "chờ test xác nhận"), số TC flaky / cần làm tay. Cột "Lần chạy" ghi lần chạy cho ra kết quả của từng TC. (Khuyến nghị cho cách gộp; soát QA v0.1 SQ-A01, SQ-A05, SQ-A06)

### Chốt flaky (trước bước 8, khi còn test gắn `flaky`)

| Trường | Nội dung |
|---|---|
| Người làm | orchestrator giao executor-playwright; người duyệt quyết khi chưa rõ nguyên nhân |
| Điều kiện vào | `triage.md` / `labels.json` còn TC gắn `flaky` chưa chốt |
| Lệnh | `npm run test:stability -- <feature> --official 10 -g "TC-xxx"` (web thêm `--cpu 4`; N ≥ 10, không retry, giữ trace lần fail) |
| Đầu ra | `run-results/stability-*.json`; mục "Flaky" của `triage.md` ghi so trace lần fail với lần pass, ≥ 2 giả thuyết, phép thử loại trừ, kết luận; khóa `flaky_closed` của `labels.json` khi đã có kết luận (tooling mục 4) |
| Rẽ nhánh | Lỗi code test → script-issue, bước 5; lỗi sản phẩm → real-bug kèm tần suất x/N, HITL #3; chưa rõ → người duyệt quyết: cách ly theo PW-31 (vẫn chặn điều kiện xong) hoặc điều tra tiếp |
| Review | Gộp vào `reviews/review-defects.md` (CK-EXEC-03) |
| Xong khi | Không còn TC `flaky` chưa có kết luận; nhãn chỉ đóng ở bước này (executor-playwright ghi `flaky_closed` khi đã sửa nguyên nhân gốc và chạy lặp xanh, hoặc khi đã chuyển thành real-bug) hoặc do người duyệt; lần pass sau không xoá nhãn, RTM giữ "Flaky" tới khi đóng (R2-03) |

(Khuyến nghị cho cách chốt; chặn điều kiện xong là Bắt buộc, PW-21; soát QA v0.1 SQ-E01)

### Bước 8: review cuối và cổng commit / push

| Trường | Nội dung |
|---|---|
| Hoạt động ISTQB | Kiểm thử tĩnh (review) cho cả feature |
| Agent | qa-reviewer |
| Điều kiện vào | `reviews/review-defects.md` đã xử lý; không còn TC `flaky` chưa chốt |
| Đầu ra | `reviews/review-final.md` (có dòng `> Tiến độ:` cập nhật sau mỗi phần) |
| Việc sau review | Sửa nhóm chặn việc + sai sự thật, còn lại backlog (C-24); chạy lại toàn bộ (lần chạy chính thức nếu code đổi), RTM, quét bảo mật (C-39) |
| Cổng | Lượt 2 hoặc orchestrator tự kiểm ([pipeline-principles-core.md](pipeline-principles-core.md) mục 4.2), rồi cổng commit / push (C-35) |
| Xong khi | Người dùng duyệt danh sách commit; orchestrator in tóm tắt: số TC, Passed / Failed, số bug, % AC đạt |

`qa-reviewer` soát **toàn bộ** chức năng + khả năng dùng làm mẫu cho feature sau, theo điều kiện xong ở mục 11.

### Bước 9: hoàn tất đợt test

Chạy khi kết thúc một đợt test (một feature hoặc một nhóm feature), chi tiết ở mục 10. (Khuyến nghị; O ISTQB CTFL v4.0.1 mục 1.4.1, 1.4.3; ADD-07)

## 5. Điểm duyệt của người (HITL)

### 5.1 Bảng cổng

Người quyết ghi tên / vai ở phiếu setup-env (CK-KICKOFF-05). Không có chế độ bỏ qua cổng nào. "QA lead", "người duyệt" và "người dùng" (cách gọi của orchestrator) là cùng một người khi đồ án không có đội thật; có đội thật thì theo bảng dưới.

Cột theo bảng cổng của bản gộp hướng dẫn v0.2 (G-05): vị trí, người quyết, loại (cổng của người hay luật do orchestrator áp).

| Điểm | Vị trí | Người quyết | Loại | Người quyết gì | Lựa chọn | Kết quả ghi vào |
|---|---|---|---|---|---|---|
| HITL #0 | Sau `[0a]` + review; trước request đầu tiên tới hệ thống; bổ sung khi khám phá gặp đích mới | Chủ đồ án | Cổng của người | Phạm vi, danh sách đích được phép, quyền test, ngân sách request khám phá, câu hỏi blocking ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3.2) | Duyệt / sửa / duyệt một phần (câu oracle chuyển HITL #1); gộp vào HITL #1 khi feature sau cùng đích, không câu blocking | dòng mốc `Chốt HITL #0` (bổ sung: `Chốt HITL #0 (bổ sung n)`) của `intake.md`; danh sách đích vào phiếu setup-env và `qa-targets.json` |
| HITL #1 | Sau `[1]` + review | Người duyệt requirement (PO / BA; không có đội thật thì QA lead đóng vai) | Cổng của người | Trả lời câu hỏi mở về requirement (kèm review test-design); feature đầu tiên: duyệt kế hoạch test (CK-KICKOFF-17) | Trả lời từng câu; "theo đề xuất" phải xác nhận cho câu nào (C-18) | cột Trả lời của `q-and-a.md`; câu dùng lại được thêm vào `knowledge-base/q-and-a-archive.md` |
| HITL #2 | Sau `[2]` + review | QA lead | Cổng của người | Duyệt viewpoint + test case, hoặc góp ý để test-impl sửa | Duyệt / góp ý | cột `status` của `test-cases.csv` |
| Luật trước lần chạy chính thức | Sau `[3]` + review | orchestrator | Luật | Còn Nghiêm trọng / Lớn thì chưa chạy (mục 5.2) | không | bảng "Xử lý sau review" của `reviews/review-script-gen.md` |
| Luật đích | Mọi lần khám phá, chạy | orchestrator | Luật | Chỉ đích `scheme://host:cổng` trong danh sách được phép (C-47) | Đích ngoài danh sách: dừng, HITL #0 bổ sung | `q-and-a.md` mục "Tiếp nhận", mốc bổ sung ở `intake.md` |
| HITL #3 | Sau `[4]` + review, khi có bug cần duyệt | QA lead (severity); priority là đề xuất, PO chốt | Cổng của người | Duyệt bug thật và severity (gồm bug đã biết chưa có report); bug bị bác đi theo nguyên nhân (mục 5.3); xác nhận kết quả test tay M2, M7; xem danh sách flaky | Duyệt tất cả / duyệt một số TC / bác kèm lý do / hoãn kèm lý do | mục "Quyết định HITL #3" của `triage.md` (mọi TC cần duyệt có một dòng); danh sách bug chuyển cho bug-reporter |
| Commit / push | Sau `[8]` | Chủ repo | Cổng của người | Duyệt danh sách commit sau review cuối | Đồng ý / sửa | lịch sử git |

- Phiếu HITL do orchestrator tóm tắt (gộp câu hỏi, thêm đề xuất) cũng phải qua qa-reviewer đối chiếu với `q-and-a.md` trước khi đưa người duyệt, để không sót câu hay đổi ý.
- Vì sao có từng cổng: [pipeline-principles-core.md](pipeline-principles-core.md) mục 3.

Thông báo của orchestrator ở từng cổng (dừng pipeline, đặt `hitl_pending`):

```
HITL #0: tiếp nhận đã xong.
Review: [kết luận + số phát hiện trong reviews/review-intake.md; không gọi được qa-reviewer: "tự soát, chưa độc lập"]
Tóm tắt (≤ 15 dòng): [feature, topic, bản công khai để tham khảo, môi trường chạy test, phạm vi trong / ngoài, RN-nn]
Đích được phép: [scheme://host:cổng | vai trò | được tác động] để xác nhận; đích cục bộ: localhost / 127.0.0.1 / ::1 cùng cổng là một đích?
Ngân sách request khám phá: [đề xuất]
Giới hạn request của lần chạy chính thức: [đề xuất; đích loopback riêng: "không giới hạn"]
Bí mật trong tài liệu (khi có): [file + mục; đề xuất thu hồi / đổi]
Câu hỏi blocking: [từ q-and-a.md mục "Tiếp nhận", kèm "Đề xuất"]
Gõ "HITL #0 approved" hoặc "HITL #0 feedback: <ý kiến>"
```

```
HITL #0 (bổ sung n): khám phá gặp đích ngoài danh sách, đã dừng.
Đích mới: [scheme://host:cổng | vai trò | bằng chứng: request nào, từ trang nào]
Request khám phá đã dùng / ngân sách: [x / y]
Gõ "HITL #0 approved" hoặc "HITL #0 feedback: <ý kiến>"
```

```
HITL #1: test-design đã xong.
Review: [kết luận + số phát hiện trong reviews/review-test-design.md]
Tiếp nhận (khi gộp HITL #0): [tóm tắt intake, danh sách đích]
Khám phá: [request đã dùng / ngân sách]
Kế hoạch test (feature đầu tiên): [file kế hoạch, review-test-plan.md] để duyệt (CK-KICKOFF-17)
Câu hỏi Open: [liệt kê từ q-and-a.md, kèm "Đề xuất"]
Trả lời trong chat (orchestrator ghi vào cột Trả lời) hoặc tự sửa file, rồi gõ: "HITL #1 done"
```

- Dòng "Tiếp nhận", "Kế hoạch test" chỉ có khi áp dụng; chưa có tác giả commit thì mỗi phiếu nhắc lại (phiếu setup-env mục 6).

```
HITL #2: test-impl đã xong.
Cần duyệt: viewpoint.csv (X viewpoint), test-cases.csv (X TC: Y automatable)
   [bảng tóm tắt: TC id | title | technique | priority]
Gõ "HITL #2 approved" hoặc "HITL #2 feedback: <ý kiến>"
```

```
HITL #3: executor-playwright đã phân loại xong.
Real bug cần duyệt: [TC id | tóm tắt | expected vs actual | severity]
Gõ "HITL #3 approved" | "HITL #3 approved: TC-001, TC-003" | "HITL #3 rejected: TC-002 <lý do>"
```

Phiếu HITL #3 kèm thêm (Khuyến nghị; soát QA v0.1 SQ-A02, SQ-D02, SQ-C02): bug đã biết chưa có trong `defects.md`, danh sách TC `flaky` (để người duyệt thấy), kết quả test tay M2, M7 cần xác nhận, câu hỏi `spec-gap`.

**Xác nhận kết quả test tay** (Khuyến nghị; R2-04):

- Chỉ người duyệt xác nhận, bằng câu "xác nhận TC-005" hoặc sửa kết quả kèm lý do.
- Orchestrator chép câu đó vào mục "Quyết định HITL #3" và ghi `confirmed_by` (vai, ngày, cổng) vào đúng dòng của `manual-*.json` ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 4).
- Tới lúc đó RTM ghi "Chờ xác nhận", AC chưa đạt.
- Lần chạy không cần HITL #3 thì orchestrator hỏi trong phần "Cần người dùng quyết" (C-27) trước bước 7.

**Duyệt một phần** ("HITL #3 approved: TC-001, TC-003"): orchestrator hỏi lại từng TC còn lại trong cùng phiếu: bác kèm nguyên nhân (mục 5.3) hay hoãn kèm lý do. Không đóng HITL #3 (`hitl_pending` giữ nguyên, mục "Quyết định HITL #3" chưa đủ) khi còn TC real-bug chưa có quyết định. (Khuyến nghị; soát QA v0.1 SQ-E05)

### 5.2 Luật trước lần chạy chính thức

Áp sau khi soát xong bước 3, trước lần chạy chính thức của bước 4 (quyết định chủ kit 10):

> Còn Nghiêm trọng hoặc Lớn: sửa xong, qa-reviewer kiểm lại phần đã sửa, rồi mới chạy chính thức. Còn Nghi ngờ: kiểm trước bằng lần chạy thử không ghi vào `qa-runs/` (`npx playwright test -g`), rồi xếp lại thành mức thật và áp luật theo mức đó. Chỉ còn Nhỏ: được chạy chính thức, ghi vào bảng 'Xử lý sau review' để sửa sau.

- Nghi ngờ không kiểm nhanh được mà liên quan oracle, `test.fail()` hay số test đã chạy thì coi như Lớn. Các trường hợp khác được chạy tiếp, nhưng ghi rõ "chưa kiểm" trong bảng "Xử lý sau review" và báo người dùng.
- Lần chạy thử ở đây theo PW-20: `npx playwright test tests/specs/<feature>.spec.ts --project=<project> -g "<TC>"`, kết quả ra thư mục nháp.
- Lý do và quan hệ với luật lượt 2: [pipeline-principles-core.md](pipeline-principles-core.md) mục 4.3.

### 5.3 Bug bị bác ở HITL #3

Người duyệt bác một bug thì orchestrator ghi lý do bác vào `triage.md` và chuyển theo nguyên nhân:

| Nguyên nhân | Đi về đâu | File thay đổi | Hiệu lực |
|---|---|---|---|
| Báo nhầm do code test sai | Chuyển lại thành script-issue, vào vòng healer (bước 5); tính vào `heal_counters` | code test, `healing-log.md` | Bắt buộc (P) |
| Expected của TC viết sai (không phải bug, không phải lỗi script) | test-impl sửa expected → máy kiểm → qa-reviewer soát riêng TC đó (CK-TI-09) → `hitl_pending = "HITL #2"` → người duyệt duyệt lại riêng TC đó (HITL #2 thu nhỏ) → script-gen-playwright sửa code → soát theo mục 5.2 → executor-playwright chạy lại. healer-playwright không sửa expected | `test-cases.csv`, spec | Bắt buộc (K quyết định 11); bước soát: Khuyến nghị (SQ-E03) |
| Sản phẩm làm một việc mà requirement và Q&A không nói tới | Thành câu hỏi mới trong `q-and-a.md`, người duyệt trả lời như HITL #1 rồi mới chốt bug hay không | `q-and-a.md` | Khuyến nghị (K soát QA v0.1, F-06) |

## 6. Phân loại kết quả, vòng lặp và giới hạn

### 6.1 Nhãn phân loại

| Nhãn | Nghĩa | Đi tiếp | Chặn gì |
|---|---|---|---|
| `script-issue` | Lỗi của code test (locator, chờ, logic test), kể cả lỗi hết giờ / `ReferenceError` trong test bug đã biết (PW-19) | Bước 5 healer-playwright | Chặn RTM tới khi xử lý hoặc `needs-manual-fix` |
| `real-bug` | Sản phẩm làm sai so với expected; không chắc thì chọn nhãn này để người quyết | HITL #3 | Chặn bước 6 tới khi duyệt |
| `flaky` | Fail rồi pass 2/2 khi chạy lại riêng, có bằng chứng nguyên nhân ở phía test (PW-21) | Bước 7; thẻ "Chốt flaky" trước bước 8 (mục 4) | Không chặn bước sau; chặn điều kiện xong của feature (Bắt buộc, mục 11) |
| `env-issue` (lỗi môi trường) | 503, máy chủ ngủ, lỗi mạng, cổng bị chặn, hết ngân sách request (C-08, PW-25); ghi `Blocked` | Tạm dừng ([pipeline-principles-core.md](pipeline-principles-core.md) mục 8), chạy lại khi môi trường sống | Chặn lần chạy; không tính là bug hay pass (RTM ghi "Blocked (môi trường)"); không gửi healer-playwright, không vào HITL #3 |
| `spec-gap` | Sản phẩm làm điều requirement và Q&A không nói tới hoặc nói mâu thuẫn; chưa đủ bằng chứng thì chọn `real-bug` | Câu hỏi mới trong `q-and-a.md`, HITL #3 | Chặn bước 6 cho TC đó tới khi người duyệt trả lời |
| `needs-manual-fix` | Healer sửa 2 vòng chưa được; orchestrator gắn khi `heal_counters[tc] >= 2` (bước 5) | Báo người dùng | Chặn điều kiện xong tới khi người duyệt quyết |
| bug đã biết, chưa có report | Test `test.fail()` fail đúng assertion, `BUG-xx` chưa có trong `defects.md` | HITL #3 (chốt severity), rồi bước 6 | Chặn bước 7 cho tới khi có report hoặc người duyệt bác (Khuyến nghị; SQ-A02) |
| `reclassify: real-bug` | Healer debug thấy sản phẩm làm sai | HITL #3 | Như `real-bug` |

Hai nhãn `env-issue`, `spec-gap` chỉ dùng khi có bằng chứng; agent executor-playwright quyết nhãn, danh sách nhãn chính thức của `triage.md` ở agent đó. Nhãn của từng lần chạy ghi thêm vào `run-results/labels.json` để RTM đọc. (Khuyến nghị; ADD-27 bản QA sửa, SQ-A06)

### 6.2 Vòng lặp và giới hạn

| Vòng | Giới hạn | Vượt thì | Nguồn |
|---|---|---|---|
| Review kết luận Phải làm lại | 1 lần làm lại mỗi bước | Dừng, báo người dùng 3 ý (Khuyến nghị) | P orchestrator; K F-18 |
| Kiểm lại sau sửa theo review | Lượt 2 chỉ khi còn Nghiêm trọng / Lớn; còn lại orchestrator tự kiểm | | K quyết định 9 |
| Sửa trước lần chạy chính thức | Tới khi không còn Nghiêm trọng / Lớn (mục 5.2) | Áp vòng làm lại ở trên | K quyết định 10 |
| healer-playwright | 2 vòng mỗi TC | `needs-manual-fix` | P orchestrator |
| Góp ý ở HITL #2 | Không giới hạn số vòng | Người duyệt quyết khi nào dừng | P orchestrator |
| Bug bị bác vì expected sai | Mỗi TC đi một lần qua test-impl → soát CK-TI-09 → HITL #2 thu nhỏ → script-gen-playwright | Lần bác thứ hai cho cùng TC: dừng, báo người dùng 3 ý (C-26); người dùng chọn: sửa requirement / AC rồi đi lại từ bước 1 cho TC đó, đổi TC thành `manual-only` hay bỏ khỏi phạm vi kèm lý do, hoặc chấp nhận kết quả hiện tại thành câu hỏi mới ở `q-and-a.md` (Khuyến nghị; ST-17) | K quyết định 11 |
| Chốt flaky | Một lần chạy lặp N ≥ 10 cho mỗi TC flaky | Chưa rõ nguyên nhân: người duyệt quyết cách ly (PW-31) hay điều tra tiếp | PW-21; SQ-E01 |
| Hỏi dev ở luồng test lại (mục 9) | 1 lần hỏi qua `q-and-a.md` | Chưa có trả lời: báo người dùng, không tự chọn bộ hồi quy | Khuyến nghị; SQ-D01 |
| Máy chủ API đặt lại dữ liệu | Làm lại cả test 1 lần sau khi đủ 3 dấu hiệu | Test fail kèm ghi chú; nhiều test cùng bị thì dừng lần chạy | PW-25 |

## 7. Bắt đầu feature mới, đặt tên, đánh số

Làm mẫu theo feature tốt nhất đã qua review cuối của đồ án (đồ án mẫu: `qa-runs/saucedemo-login-screen/`, đã qua review cuối `reviews/review-final.md`).

1. Đặt tên `<feature>` theo màn hình, **kết thúc bằng `-screen`**, vd `saucedemo-login-screen`, `saucedemo-products-cart-screen`, `saucedemo-checkout-screen` (ví dụ của đồ án mẫu).
   - Tên web lấy theo thứ tự: tên hệ thống trong tài liệu hay lời yêu cầu → tiêu đề trang (chỉ sau HITL #0) → AI đặt; tên do AI đặt ghi `Giả định (AI đặt theo quy ước)` ở `intake.md`, người duyệt chốt ở HITL #0.
   - Feature **API** (không có màn hình) kết thúc bằng **`-api`**, mỗi nhóm endpoint một feature, vd `restful-booker-auth-api` (RB-101), `restful-booker-booking-api` (RB-102) (chốt ở đồ án mẫu 2026-11-26).
   - **Tên này dùng chung** cho thư mục `qa-runs/<feature>/` và file `tests/specs/<feature>.spec.ts` (evidence lấy thư mục theo tên spec; script chọn project theo đuôi `-api`).
2. Tiếp nhận `[0a]` và HITL #0 (thẻ "Bước 0a"), rồi tạo `qa-runs/<feature>/requirement/requirement.md` theo [template-requirement-web-api-playwright.md](template-requirement-web-api-playwright.md). AC **phải** viết dạng `- **AC-n**: …` (RTM đọc theo dạng này).
3. Chạy `/qa-orchestrator <feature>`, đi qua từng bước và 4 điểm HITL (#0 → #3).
4. Đánh số:
   - `TC-xxx`, `TVP-xxx`, `Qn`, `O-xx`, `IMP-xx`: **riêng từng feature**, bắt đầu từ 001 / 1.
   - `BUG-xx`: **chung cả repo**, nối tiếp số lớn nhất đã có trong mọi `known-issues.md`. Số trống tiếp theo ghi ở `CLAUDE.md` của đồ án (đồ án mẫu: Login đã dùng BUG-01 → BUG-04, sản phẩm + giỏ BUG-05 → BUG-21, thanh toán BUG-22 → BUG-36, Restful Booker auth BUG-37 → BUG-40, booking BUG-41 → BUG-60, feature sau bắt đầu từ **BUG-61**).
   - Bug mới hay **biến thể** của bug cũ: cùng thành phần / cùng chỗ sửa → biến thể của bug cũ (giữ số cũ); cùng điểm kiểm ở trang khác → ghi là biến thể của bug đã có; khác form / khác điểm kiểm → cấp số mới. Ghi rõ lý do trong `known-issues.md`.
   - **Ai quyết**: agent thấy bug (test-design ở `known-issues.md`, executor-playwright ở `triage.md`) và qa-reviewer đề xuất kèm lý do theo luật trên; người duyệt chốt ở HITL #3, hoặc ở HITL #1 với bug thấy khi phân tích ở bước 1; bug-reporter dùng số đã chốt, thấy cần đổi thì ghi đề xuất (agent bug-reporter mục 2 "Một bug một report", cùng luật). (Khuyến nghị; ST-07, ST-27)
5. Bug đã biết: PW-17, PW-18.
6. Dữ liệu dùng chung: PW-06.
7. Feature gồm **nhiều màn hình**:
   - Mọi tài liệu phải **ghi rõ màn hình** để không nhầm.
   - `q-and-a.md`, `known-issues.md` chia mục theo màn hình (mục "Chung" cho thứ ảnh hưởng nhiều màn hình)
   - Bảng quan sát, `improvements.md` có cột "Màn hình"
   - `viewpoint.csv`, `test-cases.csv` có cột `screen` (nhiều màn hình ghi `A + B`, `A → B` hoặc `Cả n`; RTM tự tách để đếm theo màn hình).
   - Code: `test.describe('Màn hình n: …')` cho từng màn hình và `test.describe('Chung: …')` cho test đi qua nhiều màn hình (mục lục evidence nhóm theo tên describe), tag màn hình kiểu `@list` / `@detail` / `@cart`.
   - Xếp describe theo cột `screen`: một màn hình hoặc `A → B` vào **màn hình A** (nơi có thao tác); `A + B`, `Cả n` vào "Chung" (từ SD-103; SD-102 đã xếp `A → B` theo màn hình đích, giữ nguyên).

Mã của sản phẩm trong đồ án:

| Mã | Là gì | Phạm vi số | Ghi ở |
|---|---|---|---|
| `AC-n` | Tiêu chí chấp nhận | riêng feature | `requirement.md` |
| `BR-n` | Business rule | riêng feature | `spec-review.md` |
| `O-xx` | Quan sát khi khám phá | riêng feature | `spec-review.md` |
| `TVP-xxx` | Test viewpoint | riêng feature | `viewpoint.csv` |
| `Qn` | Câu hỏi cho người duyệt | riêng feature | `q-and-a.md` |
| `IMP-xx` | Đề xuất cải tiến | riêng feature | `improvements.md` |
| `TC-xxx` | Test case | riêng feature | `test-cases.csv`, tên test |
| `TD-xx`, `MSG-xx` | Dữ liệu test, thông báo nguyên văn | riêng feature | `test-data.md` |
| `BUG-xx` | Bug | chung cả repo | `known-issues.md`, `defects.md`, tag `@BUG-xx` |

## 8. Nơi lưu kết quả, trạng thái, chạy tiếp

### 8.1 Nơi lưu

- Mỗi feature một thư mục `qa-runs/<feature>/` (requirement, tài liệu phân tích, test case, `run-results/` gồm `labels.json`, `triage.md`, `defects.md`, `rtm.md` + `rtm-report.html`, `evidence/`, `reviews/`); `.qa-state.json` giữ trạng thái chờ HITL và số vòng healer, không commit.
- `qa-runs/<feature>/session-notes.md`: ghi chú trước khi nén ngữ cảnh hay chuyển phiên ([pipeline-principles-core.md](pipeline-principles-core.md) mục 7), ghi đè mỗi lần, commit cùng bước đang làm; phiên mới đọc file này trước bảng chạy tiếp. (Khuyến nghị; ST-15)
- Việc của cả đợt (báo cáo hoàn tất, review hoàn tất, review kế hoạch test) nằm ở cấp repo: `docs/test-completion-report-<đợt>.md`, `reviews/review-completion-<đợt>.md`, `reviews/review-test-plan.md` (mục 10).
- Code test dùng chung trong `tests/`.
- Cây thư mục đầy đủ: [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 2.
- Khuôn file trạng thái và nguyên tắc suy trạng thái từ file kết quả: [pipeline-principles-core.md](pipeline-principles-core.md) mục 7.

### 8.2 Chạy tiếp

Gọi lại pipeline: `/qa-orchestrator <feature>` (tự suy bước từ bảng dưới) hoặc `/qa-orchestrator <feature> --from=<bước>` với `<bước>` là `intake` | `design` | `impl` | `script` | `execute` | `report`.

Đọc từ trên xuống, dòng đầu tiên khớp quyết định việc tiếp theo; không dòng nào cho phép bỏ qua review hay cổng commit.

| Có gì trong `qa-runs/<feature>/` | Nghĩa | Việc tiếp theo |
|---|---|---|
| `.qa-state.json` có `hitl_pending != null` | Đang chờ người duyệt HITL đó (hay cổng `"Test lại"` của mục 9) | Nhắc người duyệt, không chạy bước sau |
| `triage.md` có mục `## Kế hoạch test lại <ngày>` chưa có dòng "Duyệt bộ hồi quy" (người duyệt, ngày) | Luồng test lại: chờ duyệt bộ hồi quy | Nhắc người duyệt (mục 9), không chạy |
| Mục "Kế hoạch test lại" đã có lần chạy chính thức `-g`, bug còn `Retest`, chưa có dòng "Quyết định test lại" (`Closed` / `Reopened`) | Luồng test lại: chờ người duyệt chốt bug | Nhắc người duyệt chốt (mục 9) |
| Chưa có `intake.md` mang mốc `Chốt HITL #0` (và **Trạng thái** không ghi "gộp HITL #1") | Chưa tiếp nhận, hoặc chờ HITL #0 | `[0a]`: chưa có `intake.md` thì gọi intake; chưa có `reviews/review-intake.md` thì soát; có review thì HITL #0 |
| `intake.md` có mốc `Chốt HITL #0` (hoặc trạng thái "gộp HITL #1"), chưa có `requirement/requirement.md` | HITL #0 xong | Viết requirement (thẻ "Bước 0a"); lần đầu: copy kit, bước 0 trước |
| Chỉ có `requirement/requirement.md` | Chưa bắt đầu | Bước 1 |
| `spec-review.md` + `viewpoint.csv`, chưa có `reviews/review-test-design.md` | Bước 1 xong, chưa soát | Soát bước 1 |
| `reviews/review-test-design.md`, `q-and-a.md` chưa có dòng mốc `Chốt HITL #1` | Chờ HITL #1 | HITL #1 |
| `q-and-a.md` có mốc `Chốt HITL #1`, chưa có `test-cases.csv` | HITL #1 xong | Bước 2 |
| Chưa có `triage.md`, mục "Sau HITL #1" của `q-and-a.md` có câu `Open` chưa có mốc `Chốt HITL #1 (bổ sung n)` | Lần chạy thử cần đổi nghĩa câu yêu cầu hay AC | HITL #1 bổ sung ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3.1) |
| `test-cases.csv` có TC chưa `approved` | Bước 2 xong, đang góp ý, hoặc TC sửa expected sau HITL #3 | Soát bước 2 (nếu chưa có review; TC sửa expected: CK-TI-09), rồi HITL #2 |
| Mọi TC dùng được ở trạng thái `approved`, chưa có `tests/specs/<feature>.spec.ts` | HITL #2 xong | Bước 3 |
| Có spec, chưa có `reviews/review-script-gen.md` | Bước 3 xong, chưa soát | Soát bước 3 |
| Có `reviews/review-script-gen.md`, chưa có `run-results/run-*.json` | Chờ luật trước lần chạy chính thức | Áp mục 5.2, rồi bước 4 |
| `run-results/labels.json` gắn `env-issue` cho lần chạy mới nhất | Tạm dừng vì lỗi môi trường | Kiểm tiêu chí chạy lại ([pipeline-principles-core.md](pipeline-principles-core.md) mục 8), báo người dùng; môi trường sống thì chạy lại bước 4 |
| Có `triage.md`, chưa có `reviews/review-executor.md` | Bước 4 xong, chưa soát | Soát bước 4 |
| `triage.md` còn script-issue (kiểm `heal_counters`) | Đang vòng healer | Bước 5 hoặc `needs-manual-fix` |
| Mục "needs-manual-fix" của `triage.md` có TC chưa có quyết định | Chờ người duyệt quyết | Nhắc người duyệt (phần "Cần người dùng quyết", C-27) |
| `triage.md` có real-bug hoặc bug đã biết chưa có trong `defects.md`, mục "Quyết định HITL #3" chưa có quyết định cho mọi TC đó | Chờ HITL #3 | HITL #3 |
| `triage.md` có `spec-gap` chưa thành câu trả lời trong `q-and-a.md` | Chờ người duyệt trả lời câu hỏi mới | HITL #3 (Khuyến nghị) |
| Mục "Quyết định HITL #3" có bug đã duyệt, chưa có `defects.md` hoặc `defects.md` chưa có bug đó | HITL #3 xong | Bước 6 |
| Bug trong `defects.md` mà spec chưa có tag `@BUG-xx`, hoặc chưa có lần chạy chính thức `-g` sau khi đánh dấu | Đang đánh dấu bug sau bước 6 | script-gen-playwright đánh dấu, executor-playwright chạy `-g`, soát CK-DEF-08 (bước 6) |
| Có `defects.md` (hoặc không có bug cần duyệt), chưa có `rtm.md` | Bước 6 xong | Bước 7 |
| Có `rtm.md` + `rtm-report.html`, chưa có `reviews/review-defects.md` | Bước 7 xong, **chưa hoàn tất** | Soát bước 6 + 7 |
| Có `reviews/review-defects.md`, `labels.json` / `triage.md` còn TC `flaky` chưa chốt | Chờ chốt flaky | Thẻ "Chốt flaky" (mục 4) |
| Có `reviews/review-defects.md`, chưa có `reviews/review-final.md` | Chờ review cuối | Bước 8 |
| `reviews/review-final.md` còn Nghiêm trọng / Lớn chưa xử lý, hoặc chưa có lượt 2 / mục "Orchestrator tự kiểm" | Đang sửa theo review cuối | Sửa, kiểm lại ([pipeline-principles-core.md](pipeline-principles-core.md) mục 4.2) |
| Review cuối đã xử lý, commit của feature chưa được duyệt | Chờ cổng commit / push | Trình danh sách commit |
| Commit của feature đã được người dùng duyệt | Feature hoàn tất | Feature sau, hoặc bước 9 khi hết đợt |

- Mốc của cổng nằm trong file có commit (`Chốt HITL #0` ở `intake.md`, `Chốt HITL #1` ở `q-and-a.md`, `status = approved` ở `test-cases.csv`, mục "Quyết định HITL #3" ở `triage.md`), nên mất `.qa-state.json` thì bảng vẫn không nhảy qua cổng nào; `hitl_pending` chỉ là đường tắt. (Khuyến nghị; soát QA v0.1 SQ-E04)
- Các dòng tạm dừng vì môi trường, chờ quyết định `needs-manual-fix`, đánh dấu bug sau bước 6, chốt flaky thêm sau soát QA v0.1 (SQ-E04); hai dòng của luồng test lại (mục 9) thêm sau soát lượt 2 (R2-08). (Khuyến nghị)

- Bảng này là bảng chạy tiếp duy nhất của topic: lệnh điều phối trỏ tới đây, không chép (v0.2; hướng dẫn PM v0.2 mục 3.2). Hai dòng `[0a]` theo [pipeline-principles-core.md](pipeline-principles-core.md) mục 12.5 (quyết định chủ kit 30).

Mốc hoàn tất sau review cuối và cổng commit theo soát QA F-08 (Khuyến nghị; sổ xung đột dòng 27); các dòng còn lại theo P orchestrator mục "Resume".

## 9. Luồng test lại và hồi quy sau khi sửa

Khi bug được sửa: chạy lại TC bắt bug (bỏ `test.fail()` khi pass thật) **và** test hồi quy khu vực liên quan (**regression test**). Mục này tổ chức việc đó thành một luồng riêng, không chạy lại cả pipeline. (Khuyến nghị cho cách tổ chức luồng; O ISTQB CTFL v4.0.1 mục 2.2.3; ADD-08, ADD-25 bản QA sửa)

- **Điều kiện vào**: bug ở trạng thái `Fixed` / `Retest` trong `defects.md` (dev báo đã sửa). Test bug đã biết bỗng pass ("Passed (bug có vẻ đã sửa, kiểm tra lại)" trong RTM) mà chưa có báo sửa: hỏi dev / người duyệt qua `q-and-a.md` trước.
- **Kiểm thử xác nhận**: chạy lại mọi TC từng fail vì bug đó và mọi biến thể đã ghi; thêm TC nếu bản sửa đổi hành vi (qua test-impl và HITL #2 thu nhỏ).
- **Kiểm thử hồi quy**: chọn bằng **phân tích ảnh hưởng của bản sửa trên sản phẩm** (CTFL v4.0.1 mục 2.2.3), không chọn theo diff của repo test (bản sửa nằm ở code của dev, diff của repo test thường rỗng). Đầu vào:
  - vùng và AC bị ảnh hưởng của bug (`defects.md`: màn hình / endpoint, AC, biến thể; `known-issues.md`);
  - ghi chú sửa của dev hoặc PR được liên kết (phần nào của sản phẩm đổi: màn hình, API, thành phần dùng chung, dữ liệu); chưa có thì hỏi một lần qua `q-and-a.md`;
  - rủi ro (C-16, kế hoạch test mục 3): chọn TC cùng AC, cùng màn hình / endpoint, TC đi qua phần đã đổi, cộng `@smoke`; bản sửa chạm thành phần dùng chung (đăng nhập, giỏ, thanh toán, client API, dữ liệu chung) thì mọi feature dùng nó; phạm vi không rõ thì chạy cả feature.
  - Code test cũng đổi (gỡ `test.fail()`, sửa Page Object, fixture, config) thì thêm: spec dùng phần code test đã đổi; fixture dùng chung, `playwright.config.ts`, lockfile, workflow CI thì chạy toàn bộ.
- **Người duyệt duyệt bộ hồi quy** trước lần chạy: orchestrator ghi mục `## Kế hoạch test lại <ngày>` vào `triage.md` (bug, bản sửa và nguồn, vùng ảnh hưởng, TC chọn, lý do từng nhóm), đặt `hitl_pending = "Test lại"`; người duyệt duyệt hoặc thêm TC; orchestrator ghi dòng "Duyệt bộ hồi quy: <người duyệt>, <ngày>" trong mục đó rồi đặt `hitl_pending = null`. (Khuyến nghị; soát QA v0.1 SQ-D01, R2-08)
- **Đổi trạng thái bug** (`Retest` → `Closed` hoặc `Reopened`) là quyết định của người duyệt: sau lần chạy, orchestrator đặt lại `hitl_pending = "Test lại"`, ghi câu của người duyệt thành dòng "Quyết định test lại: BUG-xx Closed / Reopened, <người duyệt>, <ngày>" trong mục kế hoạch (R2-08); sau đó:
  - gỡ `test.fail()` / cổng theo PW-17, PW-18 (script-gen-playwright, typecheck + lint 0 error);
  - executor-playwright chạy chính thức `-g` các TC đã gỡ và mọi TC khác của spec đó (gỡ đánh dấu là đổi spec; tooling mục 4, C-05), hoặc chạy full; qa-reviewer soát phần code đổi (CK-DEF-08);
  - cập nhật `defects.md` (bug-reporter), sinh lại RTM, review cuối và cổng commit như luồng chính.
  - Bug chỉ hết "đang mở" khi `Closed` (agent bug-reporter mục 4).
- **Chuyển sang pipeline đầy đủ** khi thấy bug mới mức Critical / High, hoặc hành vi đổi khác requirement.

Sơ đồ cho thấy luồng test lại và hồi quy từ lúc có báo sửa tới lúc bug đóng hoặc mở lại. Hình khối theo mục "Quy ước".

```mermaid
flowchart TD
    TG[/"Dev báo đã sửa bug<br/>hoặc test bug đã biết bỗng pass"/]
    CK{{"Bug ở trạng thái<br/>Fixed / Retest?"}}
    AQ[/"q-and-a.md: hỏi dev / người duyệt"/]
    SEL["orchestrator: phân tích ảnh hưởng<br/>của bản sửa, chọn TC"]
    HA{"Người duyệt: QA lead<br/>duyệt bộ hồi quy"}
    RUN["[4] executor-playwright<br/>lần chạy chính thức -g"]
    RV(["máy kiểm, qa-reviewer<br/>review-executor.md"])
    RS{{"Kết quả"}}
    TRI["Phân loại, HITL #3<br/>như mục 2.2"]
    FULL["Pipeline đầy đủ từ [1]"]
    HB{"Người duyệt: QA lead<br/>Closed hay Reopened"}
    UC["script-gen-playwright gỡ test.fail();<br/>executor-playwright chạy -g, soát CK-DEF-08;<br/>bug-reporter cập nhật defects.md"]
    UR["bug-reporter cập nhật defects.md<br/>giữ test.fail()"]
    RT["[7] RTM, [8] review cuối, cổng commit"]
    TG --> CK
    CK -- "chưa" --> AQ
    AQ -. "đã xác nhận" .-> CK
    CK -- "có" --> SEL --> HA --> RUN --> RV --> RS
    HA -. "thêm TC" .-> SEL
    RS -- "TC hồi quy fail" --> TRI
    RS -- "bug mới Critical / High<br/>hoặc hành vi khác requirement" --> FULL
    RS -- "TC của bug pass hoặc còn fail" --> HB
    HB -- "Closed" --> UC --> RT
    HB -- "Reopened" --> UR --> RT
    TRI --> RT

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class CK,SEL,RUN,RS,TRI,FULL,UC,UR,RT agent
    class RV review
    class HA,HB human
    class TG,AQ file
```

Đọc sơ đồ:

- Luồng chỉ bắt đầu khi bug ở trạng thái đã sửa; test bỗng pass mà chưa có báo sửa thì hỏi trước, không tự đóng bug.
- Bộ hồi quy chọn theo ảnh hưởng của bản sửa trên sản phẩm và được người duyệt duyệt trước khi chạy (CK-RT-01).
- Lần chạy vẫn là lần chính thức của executor-playwright (PW-20) và vẫn qua review; chỉ phạm vi TC nhỏ hơn. RTM gộp kết quả của lần chạy tập con này theo từng TC khi code test không đổi (bản sửa chỉ ở sản phẩm); code test đổi thì theo luật ở bước 5, 6 (tooling mục 4).
- Đóng hay mở lại bug luôn do người duyệt quyết; luồng kết thúc ở cổng commit như luồng chính.

## 10. Hoàn tất đợt test

Mỗi đợt test (một feature hoặc một nhóm feature) kết thúc bằng hoạt động hoàn tất. (Khuyến nghị; O ISTQB CTFL v4.0.1 mục 1.4.1, 1.4.3; ADD-07)

| Trường | Nội dung |
|---|---|
| Điều kiện vào | Mọi feature của đợt đã qua cổng commit / push (mục 8.2) |
| Việc | Danh sách CK-CLOSE-01 → 06 ở [kickoff-checklist-core.md](kickoff-checklist-core.md) mục 7: bug chưa sửa thành backlog có chủ, testware dùng lại, môi trường về trạng thái đã thỏa thuận (dữ liệu API dọn sót 0, PW-23), chọn vài test xanh lâu ngày cố tình làm hỏng một lần |
| Đầu ra | Báo cáo `docs/test-completion-report-<đợt>.md` theo [template-test-completion-report-core.md](template-test-completion-report-core.md); số liệu sinh bằng script (C-14); review `reviews/review-completion-<đợt>.md` cấp repo; `<đợt>`: ngày `yyyymmdd` hoặc tên đợt (SP-11) |
| Người làm | orchestrator điền khung; qa-reviewer soát (người lập khác người soát) |
| Cổng | Người duyệt duyệt báo cáo và danh sách commit cuối (CK-CLOSE-06) |
| Xong khi | Review báo cáo không còn Nghiêm trọng / Lớn; báo cáo ghi người duyệt, ngày |

Đóng đồ án (đánh dấu ai-log chung / riêng, gửi bài học về kit): CK-CLOSE-07, 08.

## 11. Định nghĩa xong cho một feature

Hai nhóm, báo trạng thái riêng từng nhóm. Feature xong khi nhóm 1 đạt; nhóm 2 không đạt không chặn đóng feature, nhưng phải ghi khuyến nghị phát hành.

**Nhóm 1: hoàn tất kiểm thử (quy trình)**

- [ ] `qa-runs/<feature>/` đủ: requirement, spec-review, viewpoint.csv, q-and-a.md (blocking Open 0), known-issues, improvements, test-cases.csv (approved), test-data, triage, defects (nếu có bug), rtm.md + rtm-report.html, evidence/, run-results/, review-test-design / test-impl / script-gen / executor / defects / final (và review-healer nếu có vòng healer).
- [ ] 100 % AC có ít nhất 1 test case; mọi viewpoint `in` có TC; mọi `BUG-xx` chưa đóng có TC bắt và fail đúng assertion (PW-19); bug đã đóng có TC pass ở lần chạy chính thức sau khi gỡ đánh dấu (mục 9; SQ-C07).
- [ ] Mọi test case `automatable` đã có code, và hoặc **Passed**, hoặc **Failed kèm bug report đã duyệt** (C-13). Không ghi "toàn bộ test pass".
- [ ] Mọi test case `manual-only` / `semi-auto` có kết quả trong `run-results/manual-*.json`: Passed, Failed kèm bug đã duyệt, hoặc Blocked có quyết định của người duyệt; kết quả M2, M7 có người duyệt xác nhận (`confirmed_by`; RTM không còn "Chờ xác nhận"). (Khuyến nghị; O ISTQB CTFL v4.0.1 mục 5.1.3; SQ-B01, R2-04)
- [ ] Không còn test chập chờn chưa rõ nguyên nhân (PW-21): mọi TC `flaky` đã qua thẻ "Chốt flaky" (RTM không còn "Flaky", `labels.json` có `flaky_closed`); test cách ly (PW-31) vẫn tính là chưa đạt.
- [ ] TC `needs-manual-fix`, `Not run`, `Blocked` liệt kê riêng, có quyết định của người duyệt.
- [ ] Mọi TC có evidence (ảnh khoanh đỏ + ghi chú + video theo luật của evidence); mọi bug có thư mục `bugs/` + `manual/`.
- [ ] RTM tạo từ lần chạy full mới nhất và các tập con mới hơn, mọi kết quả khớp code hiện tại (code dùng chung và spec của TC; C-05): không có mục "Lỗi", không có cảnh báo chưa giải thích.
- [ ] Số liệu giữa các file khớp nhau (C-14); máy kiểm tài liệu 0 lỗi; mọi link tương đối mở được; không còn tên cũ sau khi đổi tên.
- [ ] CI xanh (PW-27) và 0 test flaky (pass nhờ retry) trong báo cáo của lần chạy CI gần nhất. (Khuyến nghị cho phần flaky của CI; SQ-D05)
- [ ] Phát hiện của review cuối đã xử lý (C-24); không còn Nghiêm trọng / Lớn chưa xử lý.
- [ ] Tài liệu của feature theo giọng văn ở [doc-standard-core.md](doc-standard-core.md) mục 15 (CK-FINAL-05); mọi dòng của bảng "Cổng ủy quyền" ở `q-and-a.md` đã có ngày xác nhận của chủ đồ án ([pipeline-principles-core.md](pipeline-principles-core.md) mục 3; CK-FINAL-06). (Khuyến nghị; W bài học 15, 18)
- [ ] Quét bảo mật sạch (C-39, C-40). Đã hỏi người trước mọi commit / push (C-35).
- [ ] `docs/ai-log.md` ghi các lỗi AI mắc trong lần này và quyết định quan trọng (C-33). Quy tắc mới ghi trong đồ án, cuối đồ án mới đưa về kit (không sửa kit giữa chừng, [lessons-learned-core.md](lessons-learned-core.md) mục 3).

**Nhóm 2: sẵn sàng phát hành (chất lượng sản phẩm)**

- [ ] Không còn bug **Critical / High** đang mở, trừ bug có quyết định chấp nhận rủi ro ghi rõ (ai chốt, ngày, lý do). "Đang mở" là mọi trạng thái trừ `Closed`, `Rejected`, `Duplicate`: bug `Fixed` / `Retest` chưa test xác nhận vẫn đang mở; `Deferred` cần quyết định ghi rõ (SQ-A05).
- [ ] Mọi bug P1 đã biết có test bắt được (`test.fail()` + tag `@BUG-xx`), kể cả các biến thể đã tái hiện.
- [ ] Báo cáo ghi rõ khuyến nghị phát hành (phát hành / không phát hành, điều kiện kèm theo).

Ngưỡng cụ thể của đồ án (thời gian CI, ngân sách request) ghi ở kế hoạch test ([template-test-plan-core.md](template-test-plan-core.md) mục 7; ví dụ đã điền ở [example-test-plan-web-api-playwright.md](example-test-plan-web-api-playwright.md) mục 7).

## 12. Sau pipeline: CI

CI (GitHub Actions, không phải AI; file `.github/workflows/playwright.yml` ở đồ án mẫu) có 3 job:

- **PR**: job `test` chạy typecheck + lint rồi web `@smoke`; job `api-smoke` chạy API `@smoke` trên bản cục bộ của hệ thống API (Docker trong runner, ảnh ghim theo digest). Cả hai lỗi là đỏ thật (không `continue-on-error`); cả hai là **check bắt buộc**: nhánh chính bật branch protection, đỏ thì không gộp được.
- **Push vào nhánh chính** (và chạy tay): job `test` chạy typecheck + lint rồi toàn bộ test web.
- **`api-full`**: toàn bộ API, hằng tuần trên máy chủ công khai; chạy tay chọn `public` hoặc `local`.

Executor không sửa code: lint hay typecheck fail trên CI là lỗi của code test, trả về script-gen-playwright / healer-playwright. Quy tắc CI: PW-27; an toàn workflow: PW-36; cấu hình job chi tiết: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md) mục 7.

## 13. Tối ưu thời gian (làm đủ, test kỹ, nhanh hơn)

1. **Dùng lại khung** thay vì viết lại: code mẫu của topic và bảng việc cần chỉnh ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6). Phần dựng dự án chỉ còn chỉnh `baseURL`, test id, data.
2. **Khám phá một lần, rộng**: một script khám phá chạy mọi tình huống (mỗi tình huống một context sạch, PW-09) và ghi hết quan sát `O-xx`, quan sát **mọi phần tử** bị ảnh hưởng, thử biến thể ngay (C-06). Tránh phải quay lại khám phá.
3. **Gom câu hỏi** vào một phiếu, có đề xuất sẵn, để người duyệt trả lời một lần ở HITL #1 (C-19).
4. **Reviewer dùng checklist của bước** ngay từ đầu (danh sách "Bắt buộc soát" ở bước 1, checklist của qa-reviewer), không đợi review mới bổ sung luồng bảo mật / chuyển trạng thái.
5. **Chạy theo lô**: lần chạy chính thức toàn feature một lần; đo ổn định theo PW-21; evidence chụp **một lần cho cả feature** sau khi hết script-issue (PW-22).
6. **Chỉ dùng script** cho file kết quả, mục lục evidence, RTM (C-14).
7. **Song song**: trong lúc chờ người duyệt HITL, chỉ chuẩn bị phần không phụ thuộc câu trả lời, ở thư mục nháp ([pipeline-principles-core.md](pipeline-principles-core.md) mục 6); reviewer chạy nền, ghi tiến độ vào file.
8. **Sửa một lượt** sau review: chặn việc + sai sự thật; backlog phần còn lại (C-24).
9. **Commit theo nhóm việc** (mỗi bước pipeline 1–2 commit), hỏi một lần cho cả nhóm (C-35).

## 14. So với agent có sẵn của Playwright

Từ bản 1.56, Playwright có 3 agent tạo bằng `npx playwright init-agents` (tài liệu Test Agents: https://playwright.dev/docs/test-agents): **planner** (khám phá web, viết kế hoạch test), **generator** (biến kế hoạch thành code), **healer** (chạy và sửa test hỏng). Topic không dùng 3 agent này mà viết agent riêng, chỉ mượn công cụ MCP của Playwright.

| Pipeline của topic | Agent Playwright tương ứng | Khác biệt |
|---|---|---|
| test-design (requirement, viewpoint, Q&A) | planner (một phần) | planner đi từ web đang chạy, không đọc requirement, không hỏi lại BA / PO |
| test-impl (test case có kỹ thuật, có duyệt) | planner (một phần) | Kế hoạch của planner không có EP / BVA, không có bước duyệt |
| script-gen-playwright | generator | Cùng việc, cùng công cụ trình duyệt |
| executor-playwright (chạy + phân loại flaky / script-issue / real-bug) | không có | Playwright không có bước phân loại |
| healer-playwright | healer | Theo tài liệu Playwright, healer trả về "a passing test, or a skipped test if the healer believes that functionality is broken", tức có thể skip test để che bug. Healer của topic không được skip, chỉ sửa script-issue |
| qa-reviewer, cổng HITL, bug report, RTM | không có | Phần quy trình QA, Playwright không làm |

Tóm lại: agent của Playwright lo phần viết và sửa code test; pipeline của topic bọc thêm quy trình QA ở trước (phân tích yêu cầu, thiết kế test case) và ở sau (phân loại lỗi, bug report, truy vết), có người duyệt ở giữa.

Playwright khuyên tạo lại định nghĩa agent mỗi khi nâng cấp. Topic dùng agent tự viết, nên khi nâng Playwright phải đối chiếu lại danh sách công cụ MCP trong dòng `tools:` của từng agent ([tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 8).

**Ngoài thực tế** (cuối 2026): AI agent cho testing còn mới, chưa có chuẩn chung.

- Team nhỏ, cần nhanh bộ hồi quy cho web có sẵn: thường dùng thẳng agent có sẵn (Playwright, Copilot…).
- Team cần truy vết và người duyệt (outsource có khách yêu cầu viewpoint, RTM; tài chính, y tế): tự dựng pipeline nhiều agent theo quy trình của mình, như topic này.
- Cái "chuẩn" nằm ở quy trình QA (ISTQB: phân tích → thiết kế → thực thi → báo cáo); AI làm từng bước nhanh hơn, không thay quy trình.

| Tình huống | Nên dùng |
|---|---|
| Có requirement, cần test case được duyệt, cần RTM | Pipeline như topic này |
| Web có sẵn, chưa có tài liệu, cần nhanh bộ smoke / hồi quy | Agent có sẵn của Playwright |
| Bộ test cũ hay hỏng vì đổi giao diện | healer (của Playwright hoặc của topic), có người xem lại trước khi merge |

Đánh đổi: pipeline của topic tốn nhiều token, thời gian và file phải bảo trì hơn; đổi lại mọi test truy được về yêu cầu và có người chịu trách nhiệm duyệt.

## Nguồn

- Mục 1: nguồn P: `docs/ai-agent-workflow.md` mục 1 (commit `867d71c`), nguyên văn trừ tên agent mới (quyết định chủ kit 7) và câu về repo v1 viết dạng chung; "Vai trò và mục tiêu": L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 1 (commit `bfdb6e8`), nguyên văn trừ "mục 0" đổi thành phiếu setup-env.
- Mục 2:
  - sơ đồ vẽ lại theo quy ước ở [doc-standard-core.md](doc-standard-core.md) mục 11 từ nguồn P: `docs/ai-agent-workflow.md` mục 2 và nguồn P: `.claude/commands/qa-orchestrator.md` mục "Pipeline";
  - sửa 7 lệch sơ đồ của soát QA (D-1 → D-7: màu một nghĩa, vòng làm lại, review sau healer, HITL #3 bác theo nguyên nhân, bỏ link HTML, thêm bước hoàn tất, thêm khối cập nhật sau HITL #1);
  - lục giác cho rẽ nhánh do máy hay agent quyết theo soát QA mục 4.1.
- Mục 3: nguồn P: `docs/ai-agent-workflow.md` mục 3, nguyên văn trừ tên agent và link `triage.md` đổi thành chữ; cột "Không được" từ L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 7.
- Mục 4:
  - khung thẻ bước theo soát QA mục 2.6;
  - nội dung bước 1–7 từ L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 5 (nguyên văn, mã R đổi sang `C-` / `PW-`);
  - và từ nguồn P: `.claude/commands/qa-orchestrator.md` các mục từ "Bước 1" tới "Bước 7" và "Vòng lặp healer" (câu P thắng khi khác: lệnh `--official`, không `--repeat-each=2`, tái hiện độc lập sau HITL #3);
  - bước 0 → [kickoff-checklist-core.md](kickoff-checklist-core.md) mục 3; bước 8 từ L mục 5 "Bước 7"; bước 9 theo ADD-07.
- Mục 5: nguồn P: `docs/ai-agent-workflow.md` mục 4 (bảng cổng, thêm cột người quyết, lựa chọn) và nguồn P: `.claude/commands/qa-orchestrator.md` mục "HITL #1" → "HITL #3" (thông báo bỏ biểu tượng trang trí); mục 5.2, 5.3 theo quyết định chủ kit 10, 11 và soát QA F-06.
- Mục 6: nguồn P: `.claude/agents/executor.md`, `.claude/agents/healer.md`, nguồn P: `.claude/commands/qa-orchestrator.md`; giới hạn vòng theo quyết định chủ kit 9–11 và soát QA F-18.
- Mục 7: P `CLAUDE.md` mục "Bắt đầu chức năng mới" ý 1–4, 7 nguyên văn (chi tiết đồ án mẫu giữ làm ví dụ); ý 5, 6 chuyển thành PW-17, PW-18, PW-06.
- Mục 8: nguồn P: `docs/ai-agent-workflow.md` mục 6; bảng chạy tiếp từ nguồn P: `.claude/commands/qa-orchestrator.md` mục "Cách dùng", "Resume", thêm dòng soát và cổng commit theo soát QA F-08.
- Mục 9: nguồn P: `.claude/agents/bug-reporter.md` mục 4 (câu đầu, nguyên văn); ADD-08, ADD-25 theo kết luận soát QA.
- Mục 10: ADD-07; CK-CLOSE ở core.
- Mục 11: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 9 hợp nhất với nguồn P: `docs/ke-hoach-kiem-thu.md` mục 7 (hai nhóm tiêu chí ra); câu "toàn bộ test chạy pass" của L thay bằng câu của P (sổ xung đột dòng 19); câu "bổ sung quy tắc vào file yêu cầu" của L bỏ (sổ xung đột dòng 20).
- Mục 12: nguồn P: `docs/ai-agent-workflow.md` mục 7, nguyên văn trừ tên hệ thống API và ngày bật branch protection viết dạng chung.
- Mục 13: L `MyHanhThem/yeu-cau-build-he-thong-qa.md` mục 8, viết lại để tự đứng được (soát QA mục 2.7), ý trùng quy tắc trỏ mã; `--repeat-each=2` thay bằng PW-21 (sổ xung đột dòng 29).
- Mục 14: nguồn P: `docs/ai-agent-workflow.md` mục 8, nguyên văn trừ "dự án" đổi thành "topic" và tên agent mới.
- Sửa sau soát v0.1 (Khuyến nghị trừ chỗ ghi khác; mã ở [sources-core.md](sources-core.md) mục 7.3):
  - sơ đồ 2.1, 2.2 thêm đường `spec-gap`, bug đã biết chưa có report, chốt flaky, soát TC sửa expected (SP-09, SQ-A02, SQ-E01, SQ-E03); thẻ "Chốt flaky";
  - bước 6 lần chạy chính thức sau khi đánh dấu bug (SQ-A04); bước 7 gộp lần chạy (SQ-A01); HITL #3 duyệt một phần (SQ-E05);
  - bảng chạy tiếp đọc mốc có commit, thêm các dòng trạng thái (SQ-E04);
  - mục 9 chọn hồi quy theo phân tích ảnh hưởng, người duyệt duyệt bộ hồi quy (SQ-D01); mục 10 nơi lưu cấp repo (SP-11);
  - mục 11 thêm TC làm tay, bug đã đóng, flaky của CI, định nghĩa "đang mở" (SQ-B01, SQ-C07, SQ-D05, SQ-A05);
  - mục 7 ai quyết biến thể (ST-07); trỏ đúng mục 6.2 và câu "chưa kiểm" ở mục 5.2 (ST-05).
- Sửa sau soát v0.1 lượt 2 (Khuyến nghị; mã ở [sources-core.md](sources-core.md) mục 7.4):
  - kết quả còn hiệu lực theo code dùng chung và file spec, bước 5, 6, 7, mục 9 (R2-01); lần chạy gốc `env-issue` là Lỗi (R2-15);
  - nhãn flaky giữ tới thẻ "Chốt flaky" (R2-03); xác nhận kết quả test tay (R2-04);
  - ba đường ra của chốt flaky ở sơ đồ 2.1, chuỗi đánh dấu bug ở sơ đồ 2.2 (R2-05); cột RTM (R2-06);
  - hai cổng của luồng test lại trong bảng chạy tiếp (R2-08); biến thể ở trang khác, HITL #1 (ST-07, ST-27).
- Sửa ở v0.2 (cụm 8-0; quyết định chủ kit 24, 30; đề xuất tiếp nhận của PM, bản lưu chỉ ở kit):
  - thẻ "Bước 0a", HITL #0 ở sơ đồ 2.1, bảng vai, bảng cổng (thêm cột vị trí, loại theo G-05 của bản gộp hướng dẫn v0.2), mẫu tin nhắn, hai dòng `[0a]` của bảng chạy tiếp;
  - phần khám phá web của bước 1 chuyển nguyên văn từ agent test-design (P `.claude/agents/test-design.md` mục "Khám phá web", ý 8 tách dòng); phần riêng web của bước 6 chuyển nguyên văn từ agent bug-reporter (P `.claude/agents/bug-reporter.md` mục "Output", mục 5) để agent dùng chung cho mọi topic (hướng dẫn PM v0.2 mục 3.1, 3.7).
- Sửa ở v0.2 theo bài học của đồ án đầu tiên dựng từ kit (nguồn W, [sources-core.md](sources-core.md) mục 2.8):
  - thẻ bước 0: smoke thuộc tính test id, tên gói; thẻ bước 1: chi phí một phiên mới, cách tiết kiệm request;
  - thẻ bước 2: PW-42; thẻ bước 3: dòng "Chạy thử" (PW-39), lượt 2 đọc `git diff`, TC `draft`; thẻ bước 4: `--serial` (PW-20).
- Bỏ so với bản gom: khung chia theo nguồn (kiểu "Nguồn X1"), sơ đồ dạng chữ của P orchestrator (thay bằng Mermaid mục 2), lệnh không `--official` và `--repeat-each=2` của L, chế độ bỏ qua HITL #2 (sổ xung đột dòng 2).
