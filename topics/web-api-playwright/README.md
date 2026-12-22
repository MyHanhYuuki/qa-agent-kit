# Topic web-api-playwright

Tài liệu và code mẫu của topic test web và REST API bằng Playwright + TypeScript với đội AI agent.

- **Pipeline**: bước `[0a]`, `[0]` → `[9]`, HITL #0 → #3 và cổng commit / push
- **Mã**: `PW-01` → `PW-42` (quy tắc), `LPW-01` → `LPW-23` (bài học)
- **Đích khi copy**: file md vào `docs/qa-kit/` giữ tên; README này thành `readme-web-api-playwright.md`; `starter/` vào gốc repo
- **Đã kiểm chứng**: đồ án mẫu, 5 feature (3 web, 2 API), 231 test case, 57 bug

## Mục tiêu

- Nói đủ cho một AI mới mở đồ án test web / API bằng Playwright: chọn đúng agent, đi đúng bước, theo đúng quy tắc riêng của công cụ.
- Quy ước link: README này và file md của topic cùng nằm ở `docs/qa-kit/` sau khi copy, nên link file của topic bằng tên trần đúng ở cả kit lẫn đồ án; file core, agent, code mẫu ghi tên trong dấu `…`.

## Cách dùng

**Mở đồ án mới** (ở repo kit)

1. Đưa yêu cầu cho AI, vd "Test màn hình đăng nhập của `<hệ thống>` ở `<URL cục bộ>`, tài liệu ở `<thư mục>`". AI tiếp nhận `[0a]`, ghi `intake.md` rồi dừng ở HITL #0; chưa có request nào tới hệ thống.
2. Sau HITL #0: `node tools/kickoff-copy.mjs --topic=web-api-playwright --to=<thư mục đồ án>`; điền `docs/qa-kit/setup-env-web-api-playwright.md`; làm `CK-KICKOFF-01` → `21`; bước 0: `npm ci`, `npx playwright install`, `npm run typecheck`, `npm run lint`, `npm run test:unit`, seed.
3. Ở repo đồ án: `/qa-orchestrator <feature>`; AI đi bước 1 → 9, dừng ở HITL #1 → #3 và cổng commit.

**Thêm feature vào đồ án đã có**

- Chạy `/qa-orchestrator <feature mới>`; bảng chạy tiếp ([pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 8.2) bắt đầu từ `[0a]` của feature.
- Dùng lại: bước 0, `qa-targets.json`, kế hoạch test, code chung (`tests/pages/`, `tests/fixtures/`, `tests/utils/`), CI. Đổi hệ thống, đích hay phạm vi thì HITL #0 bổ sung và cập nhật kế hoạch test.
- Đặt tên, đánh số: pipeline mục 7; số `BUG-xx`, `Qn` chạy tiếp, không bắt đầu lại.

**Cấu trúc đồ án sau khi copy**

```text
<đồ án>/
├── CLAUDE.md, README.md            # thứ tự đọc cho AI; trang đầu cho người đọc
├── .claude/agents/, commands/      # agent của topic, lệnh /qa-orchestrator
├── .github/workflows/checks.yml    # CI: kiểm tra không cần hệ thống được test
├── docs/qa-kit/                    # file core và topic, readme-*.md, bản đồ README.md
├── docs/ke-hoach-kiem-thu.md, ai-log.md
├── qa-targets.json                 # danh sách đích được phép
├── qa-runs/<feature>/              # intake, requirement, viewpoint, test-cases.csv, q-and-a, defects, rtm, reviews/, evidence/
├── run-results/                    # kết quả lần chạy (JSON)
├── scripts/                        # chạy test, bằng chứng, RTM, check-docs
└── tests/                          # specs/, pages/, fixtures/, utils/, data/, unit/, repro/, seed.spec.ts
```

Cây chi tiết và lệnh: [tooling-web-api-playwright.md](tooling-web-api-playwright.md).

## Agent của topic

Sơ đồ cho thấy agent của từng bước theo bảng vai ([pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 3), file chính mỗi agent ghi, cổng của người và vòng soát của qa-reviewer. Hình khối: chữ nhật = orchestrator, agent theo bước; bo tròn = qa-reviewer; hình thoi = cổng của người; lục giác = luật do orchestrator áp; hình bình hành = file.

```mermaid
flowchart TD
    OR["orchestrator<br/>/qa-orchestrator"]
    S0A["[0a] intake"]
    F0[/"intake.md, q-and-a.md"/]
    H0{"HITL #0: chủ đồ án<br/>phạm vi, đích được phép"}
    S1["[1] test-design"]
    F1[/"spec-review, viewpoint.csv, q-and-a,<br/>known-issues, improvements"/]
    H1{"HITL #1: người duyệt<br/>requirement"}
    S2["[2] test-impl"]
    F2[/"test-cases.csv, test-data.md"/]
    H2{"HITL #2: QA lead<br/>viewpoint, test case"}
    S3["[3] script-gen-playwright"]
    F3[/"Page Object, feature.spec.ts"/]
    G3{{"Luật trước lần<br/>chạy chính thức"}}
    S4["[4] executor-playwright"]
    F4[/"run-results/, labels.json,<br/>triage.md, evidence/"/]
    S5["[5] healer-playwright<br/>khi có script-issue"]
    H3{"HITL #3: QA lead<br/>bug, severity"}
    S6["[6] bug-reporter"]
    F6[/"defects.md, repro.ts,<br/>evidence/bugs/"/]
    F7[/"rtm.md, rtm-report.html"/]
    QR(["qa-reviewer: sau mỗi bước, [8], [9]<br/>reviews/review-bước.md"])
    HC{"Cổng commit / push<br/>chủ repo"}
    OR -- "gọi theo bước" --> S0A
    S0A --> F0 --> H0 --> S1 --> F1 --> H1 --> S2 --> F2 --> H2 --> S3 --> F3 --> G3 --> S4 --> F4
    S4 -. "script-issue" .-> S5
    S5 -. "code đã sửa, healing-log.md" .-> S4
    F4 -- "real-bug, spec-gap" --> H3 --> S6 --> F6
    F6 -- "[7] orchestrator: npm run rtm" --> F7
    F4 -. "không có bug: [7]" .-> F7
    OR -- "gọi soát đầu ra" --> QR
    QR -. "Phải làm lại, tối đa 1 lần" .-> OR
    F7 -- "[8] review cuối" --> QR
    QR -- "review-final.md" --> HC

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR,S0A,S1,S2,S3,G3,S4,S5,S6 agent
    class QR review
    class H0,H1,H2,H3,HC human
    class F0,F1,F2,F3,F4,F6,F7 file
```

Đọc sơ đồ:

- Mỗi bước: agent ghi file, orchestrator gọi qa-reviewer soát (máy kiểm `check:docs` chạy trước), rồi mới tới cổng kế tiếp; agent không gọi nhau.
- Bước 7 không có agent riêng: orchestrator chạy script RTM; bước 9 là báo cáo hoàn tất đợt và lượt soát `review-completion-<đợt>.md`.
- Vòng làm lại, nhánh bác bug, chốt flaky: [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 2; việc cấm của từng agent: mục 3.

## Cấu trúc vận hành

Sơ đồ cho thấy những gì chạy trên máy trong một lần chạy chính thức: phiên AI, script npm, Playwright, chặn đích, hệ thống được test và nơi ghi kết quả. Hình khối: hình thoi = người; chữ nhật = phiên AI, script, công cụ đang chạy; lục giác = chặn đích (script cho qua hay chặn); bo tròn = kiểm tra trên CI; hình bình hành = file, thư mục; subgraph = máy, Docker, repo, CI.

```mermaid
flowchart LR
    NG{"Người duyệt<br/>HITL, commit / push"}
    subgraph MAY["Máy chạy test"]
        AI["Phiên Claude Code<br/>/qa-orchestrator, agent"]
        subgraph REPO["Repo đồ án"]
            NPM["npm run test:run, test:evidence,<br/>test:stability, repro, rtm"]
            QT[/"qa-targets.json<br/>đích được phép"/]
            OUT[/"qa-runs/feature/: run-results/,<br/>evidence/, triage.md, rtm.md"/]
        end
        PW["Playwright Test<br/>project chromium, api"]
        TG{{"target-guard.ts<br/>chặn đích ngoài danh sách"}}
        subgraph DK["Docker (khi có bản cục bộ)"]
            SUT["Hệ thống được test<br/>bản cục bộ"]
        end
    end
    SH["Hệ thống được test<br/>máy chủ dùng chung"]
    subgraph CI["CI: checks.yml"]
        CK(["typecheck, lint, test:unit,<br/>check:docs, rtm khớp bản commit"])
    end
    NG -- "yêu cầu, quyết định" --> AI
    AI -- "chạy" --> NPM
    NPM -- "gọi, cờ --official" --> PW
    QT -- "danh sách đích" --> TG
    PW -- "mọi request" --> TG
    TG -- "đích được phép" --> SUT
    TG -. "đích được phép" .-> SH
    NPM -- "ghi kết quả JSON, bằng chứng" --> OUT
    CK -. "đọc file đã commit,<br/>không request tới đích" .-> OUT

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class AI,NPM,PW,TG,SUT,SH agent
    class CK review
    class NG human
    class QT,OUT file
```

Đọc sơ đồ:

- Mọi request của test, client API và script khám phá đi qua `target-guard.ts`; `playwright.config.ts` dừng trước khi chạy khi base URL ngoài `qa-targets.json` (C-47).
- Hệ thống được test là bản cục bộ (Docker) hay máy chủ dùng chung, theo phiếu [setup-env-web-api-playwright.md](setup-env-web-api-playwright.md); máy chủ dùng chung áp thêm [rules-web-api-playwright.md](rules-web-api-playwright.md) mục 6.
- Lần chạy chính thức cần cờ `--official` và ghi vào `qa-runs/<feature>/`; chạy thử ra thư mục nháp, không vào `qa-runs/` (PW-20, PW-39).
- CI của code mẫu (`.github/workflows/checks.yml`) không chạy test tới hệ thống được test; RTM dựng lại trên CI phải khớp bản đã commit.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `pipeline-web-api-playwright.md` | Bước [0a], [0] → [9], thẻ bước (gồm phần riêng của topic cho agent chung), 3 sơ đồ luồng, bảng vai (agent phải copy), bảng cổng HITL #0 → #3, phân loại kết quả, chạy tiếp, test lại, hoàn tất, định nghĩa xong | Mở đồ án (chọn agent); mỗi feature | Orchestrator, mọi agent, người duyệt | Người giữ kit |
| `checklist-web-api-playwright.md` | Họ checklist riêng của qa-reviewer: `CK-SG`, `CK-EXEC`, `CK-HEAL`, `CK-API`; lệnh máy kiểm và chạy thử của reviewer | Mỗi lượt soát bước 3 → 7 | qa-reviewer | Người giữ kit |
| `rules-web-api-playwright.md` | Quy tắc `PW-01` → `PW-38` (§8 là Khuyến nghị từ nguồn ngoài) | Viết, soát code test; chạy, phân loại | script-gen-playwright, executor-playwright, healer-playwright, qa-reviewer | Người giữ kit |
| `lessons-learned-web-api-playwright.md` | Bài học `LPW-01` → `LPW-15`, cột "Lần sau soi chỗ nào" | Trước mỗi lượt soát; trước khi viết code test | qa-reviewer, script-gen-playwright, executor-playwright, healer-playwright | Người giữ kit, sau mỗi đồ án |
| `setup-env-web-api-playwright.md` | Phiếu môi trường, điền trước từ `intake.md`: hệ thống, danh sách đích được phép, phạm vi, tài khoản, ngân sách request, người duyệt, repo | Trước bước 0 (CK-KICKOFF-02 → 06) | AI mở đồ án | Chủ đồ án điền ở bản copy |
| `tooling-web-api-playwright.md` | Công nghệ, cây thư mục, lệnh, hợp đồng script, khuôn CSV duy nhất, việc cần chỉnh ở code mẫu | Bước 0; khi agent đọc / ghi CSV; khi đổi script | Mọi agent, người dựng dự án | Người giữ kit |
| `guide-automation-web-api-playwright.md` | Cách dựng, chạy, mở rộng bộ test: Page Object, fixture, luồng chạy, CI, lỗi hay gặp, cách làm cho các khuyến nghị | Viết test mới; debug; CI | script-gen-playwright, healer-playwright, người làm cùng | Người giữ kit |
| `mcp-web-api-playwright.md` | MCP server `playwright-test`, công cụ được cấp cho từng agent (lớp công cụ ghép vào `tools:` của agent chung lúc copy), giới hạn, an toàn | Cài MCP; đổi `tools:` của agent | Người dựng dự án, qa-reviewer | Người giữ kit (sửa cùng commit với agent) |
| `glossary-web-api-playwright.md` | Thuật ngữ Automation và Playwright, API và máy chủ dùng chung | Gặp thuật ngữ lạ | Mọi người | Người giữ kit |
| `template-requirement-web-api-playwright.md` | Khung `requirement.md` của một feature, AC dạng `- **AC-n**: …` | Viết requirement của feature (CK-KICKOFF-16) | test-design, người viết ticket | Đồ án điền; kit giữ khung |
| `example-test-plan-web-api-playwright.md` | Kế hoạch kiểm thử đã điền của đồ án mẫu | Viết kế hoạch từ `template-test-plan-core.md` | Orchestrator, người duyệt | Người giữ kit (ví dụ, không sửa theo đồ án mới) |
| `starter/` | Code mẫu: cấu hình Playwright, script chạy, RTM, máy kiểm tài liệu, tiện ích evidence | Bước 0 | Người dựng dự án | Người giữ kit; đồ án chỉnh bản copy |

## Thứ tự đọc và file nào dẫn tới file nào

Sơ đồ cho thấy thứ tự đọc khi mở đồ án và khi làm một feature; mỗi file topic đọc sau file core cùng loại. Hình khối: hình bình hành = file; chữ nhật = agent, lệnh; nét đứt = tra khi cần.

```mermaid
flowchart TD
    subgraph CORE["core (docs/qa-kit/)"]
        KO[/"kickoff-checklist-core.md"/]
        RC[/"rules-core.md"/]
        PP[/"pipeline-principles-core.md"/]
        LC[/"lessons-learned-core.md"/]
    end
    subgraph TOP["topic web-api-playwright"]
        SE[/"setup-env"/]
        TO[/"tooling"/]
        ST[/"starter/"/]
        PL[/"pipeline"/]
        RU[/"rules"/]
        LL[/"lessons-learned"/]
        TR[/"template-requirement"/]
        GU[/"guide-automation, mcp,<br/>glossary, example-test-plan"/]
    end
    OR["/qa-orchestrator và agent"]
    KO --> SE --> TO --> ST
    KO --> PL
    PP --> PL
    RC --> RU
    LC --> LL
    PL -- "bảng vai: agent phải copy" --> OR
    TR -- "đầu vào bước 1" --> OR
    RU --> OR
    LL --> OR
    OR -. "tra khi cần" .-> GU

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR agent
    class KO,RC,PP,LC,SE,TO,ST,PL,RU,LL,TR,GU file
```

Đọc sơ đồ:

- Mở đồ án: danh sách kiểm của core → phiếu môi trường → tooling → dựng dự án từ code mẫu (bước 0).
- Làm một feature: pipeline, quy tắc, bài học của topic đọc sau bản core cùng loại; orchestrator gọi agent theo bảng vai.
- Sơ đồ luồng chi tiết của pipeline (bước, cổng, vòng lặp) ở [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md) mục 2; README không vẽ lại.

Thứ tự đọc dạng danh sách:

1. Mở đồ án: `kickoff-checklist-core.md` → [setup-env-web-api-playwright.md](setup-env-web-api-playwright.md) → [tooling-web-api-playwright.md](tooling-web-api-playwright.md) → `readme-starter-web-api-playwright.md` (README của `starter/`).
2. Mỗi feature: `rules-core.md` → [rules-web-api-playwright.md](rules-web-api-playwright.md); `pipeline-principles-core.md` → [pipeline-web-api-playwright.md](pipeline-web-api-playwright.md); `lessons-learned-core.md` → [lessons-learned-web-api-playwright.md](lessons-learned-web-api-playwright.md); requirement theo [template-requirement-web-api-playwright.md](template-requirement-web-api-playwright.md).
3. Khi cần: [guide-automation-web-api-playwright.md](guide-automation-web-api-playwright.md), [mcp-web-api-playwright.md](mcp-web-api-playwright.md), [glossary-web-api-playwright.md](glossary-web-api-playwright.md), [example-test-plan-web-api-playwright.md](example-test-plan-web-api-playwright.md).

## Liên hệ với thư mục khác

- Sau khi copy: file md của topic, file core và các `readme-*.md` nằm chung `docs/qa-kit/`; agent ở `.claude/agents/`, lệnh ở `.claude/commands/`; nội dung `starter/` ở gốc repo (`package.json`, `scripts/`, `tests/`). Tên `core/`, `agents/`, `commands/`, `starter/` dưới đây là thư mục của repo kit.
- `core/`: file cùng loại đọc trước (`rules-core.md`, `pipeline-principles-core.md`, `lessons-learned-core.md`, `glossary-core.md`); khung kế hoạch và báo cáo hoàn tất là `template-*-core.md`.
- `agents/`: `intake` và 7 agent trong bảng vai của pipeline mục 3, copy vào `.claude/agents/` (agent chung ghép công cụ theo `mcp-web-api-playwright.md` mục 3); bảng đọc / ghi của từng agent ở `readme-agents.md`.
- `commands/`: `qa-orchestrator-web-api-playwright.md` (copy thành `/qa-orchestrator`) thực thi pipeline này (bước, chạy tiếp mục 8.2).
- `starter/`: code mẫu; việc cần chỉnh ở [tooling-web-api-playwright.md](tooling-web-api-playwright.md) mục 6.

## Nguồn

- Bảng file: phần mở đầu và các mục của từng file topic (kit v0.1); thứ tự đọc theo khung `CLAUDE.md` ở `kickoff-checklist-core.md` mục 4.
- Quy ước README và tên khi copy: quyết định chủ kit 22.
- Sơ đồ agent và vận hành: bảng vai ở pipeline mục 3; tooling mục 2 → 4; code mẫu (`qa-targets.json`, `target-guard.ts`, `.github/workflows/checks.yml`).
