# Topic api-contract-pact

Tài liệu và code mẫu của topic kiểm thử hợp đồng bằng Pact, kèm phần chịu lỗi bằng Toxiproxy, trên microservice chạy cục bộ.

- **Pipeline**: `[0a]`, `[0]` → `[9]`; HITL #0 → #3, commit / push
- **Mã**: `CDC-01` → `CDC-20`, `LCDC-01` → `LCDC-17`, `CK-CDC`
- **Nhóm**: API nâng cao (quyết định chủ kit 46)
- **Topic nền**: không có (quyết định chủ kit 45)
- **Đích khi copy**: `docs/qa-kit/`; `starter/` vào gốc repo
- **Đã kiểm chứng**: thăm dò, đồ án C

## Mục tiêu

- Nói đủ cho một AI mới mở đồ án kiểm thử hợp đồng: chỉ gửi request tới đích cục bộ đã duyệt, nguồn consumer tải theo commit ghim và checksum, pact sinh từ code consumer thật, verify trên ảnh ghim digest, đối chứng âm đỏ đúng chỗ, phần chịu lỗi có oracle từ code và không để lại toxic.
- Topic không kéo Playwright vào đồ án: code mẫu tự đủ (Node, Pact JS, `node:test`, vài script), không trình duyệt, không MCP.
- Quy ước link: README này và file md của topic cùng nằm ở `docs/qa-kit/` sau khi copy, nên link bằng tên trần; file core, agent, code mẫu ghi tên trong dấu `…`.

## Cách dùng

**Mở đồ án mới** (ở repo kit)

1. Đưa yêu cầu cho AI, vd "Kiểm thử hợp đồng luồng `<luồng>` giữa `<consumer>` và `<provider>` của `<hệ thống>` chạy cục bộ". AI tiếp nhận `[0a]`, ghi `intake.md` (đích, ảnh và digest, nguồn consumer, cặp) rồi dừng ở HITL #0; chưa có request nào tới hệ thống.
   - Lời giao việc đã định đích, bản ghim, cặp (và ủy quyền cổng): AI vẫn viết `intake.md` đầu tiên, chép quyết định từ lời giao việc, ghi dòng ủy quyền ở bảng "Cổng ủy quyền" của `q-and-a.md`, rồi mới copy kit và dựng bước 0. (Khuyến nghị; D bài học 9)
2. Sau HITL #0: `node tools/kickoff-copy.mjs --topic=api-contract-pact --to=<thư mục đồ án>`; điền `docs/qa-kit/setup-env-api-contract-pact.md`; làm `CK-KICKOFF-01` → `21`; bước 0: `npm ci`, tải nguồn ghim, dựng bộ bằng ảnh ghim digest, chứng minh đường qua Toxiproxy ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 4).
3. Ở repo đồ án: `/qa-orchestrator <feature>`; AI đi bước 1 → 9, dừng ở HITL #1 → #3 và cổng commit.

**Phạm vi code mẫu, việc đồ án tự làm trước lần chính thức**

- Code mẫu có NC-1, NC-3, NC-5 và RS-2, RS-3, RS-NC; định nghĩa xong ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 11) đòi đủ NC-1 → NC-5 và RS-1 → RS-6.
- Đồ án tự viết NC-2, NC-4: một proxy đột biến nhỏ bằng Node đứng trước provider (đổi tên, bỏ trường, đổi kiểu `id`), cổng của proxy thêm vào `qa-targets.json` (HITL #0 bổ sung), đường mismatch mong đợi ghi ở `contract-plan.md`.
- Đồ án tự viết RS-1, RS-4, RS-5, RS-6 theo oracle ở pipeline mục 4; RS-6 cần hơn 100 lời gọi trên gateway vừa restart.
- Cỡ việc ước lượng: proxy đột biến và hai test NC khoảng 2–3 giờ; bốn RS khoảng 3–5 giờ (RS-6 chiếm nhiều nhất). Số này chưa đo ở đồ án thật. (Khuyến nghị; K ước lượng của kit)
- Proxy đột biến dựng sẵn trong code mẫu đang hoãn ở BL-80 (chỉ ở kit).

**Thêm feature vào đồ án đã có**

- Chạy `/qa-orchestrator <feature mới>`; bảng chạy tiếp ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 8.2) bắt đầu từ `[0a]` hay gộp HITL #0 vào HITL #1 khi cùng đích và cùng bản ghim.
- Dùng lại: bước 0, template, `scripts/`, broker, Toxiproxy; thêm test ở `tests/<phần>/<feature>/`. Cặp mới hay nguồn consumer mới thì thêm dòng ở `sut/sources.json` và tải lại.
- Đặt tên, đánh số: pipeline mục 7.

**Cấu trúc đồ án sau khi copy**

```text
<đồ án>/
├── CLAUDE.md, README.md            # thứ tự đọc cho AI; trang đầu cho người đọc
├── .claude/agents/, commands/      # agent của topic, lệnh /qa-orchestrator
├── docs/qa-kit/                    # file core và topic, readme-api-contract-pact.md, bản đồ README.md
├── docs/ke-hoach-kiem-thu.md, ai-log.md
├── qa-targets.json, docker-compose.yml, toxiproxy.json   # đích được phép; bộ ghim digest
├── package.json, package-lock.json
├── sut/                            # sources.json; downloads/ (không commit)
├── pacts/                          # pact của lần chạy chính thức
├── qa-runs/<feature>/              # intake, requirement, contract-plan, test-cases.csv,
│                                   # viewpoint.csv, q-and-a, triage, defects, rtm,
│                                   # reviews/, run-results/, evidence/bugs/<BUG>/
├── scripts/                        # fetch_sources, stack, run_tests, máy kiểm, build_rtm, repro, lib/
└── tests/                          # consumer/, provider/, negative/, resilience/, unit/
```

Cây đầy đủ và tên file chính xác: [tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 2.

## Agent của topic

Sơ đồ cho thấy agent của từng bước theo bảng vai ([pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 3), file chính mỗi agent ghi, cổng của người và vòng soát của qa-reviewer. Hình khối: chữ nhật = orchestrator, agent theo bước; bo tròn = qa-reviewer; hình thoi = cổng của người; lục giác = luật do orchestrator, script áp; hình bình hành = file.

```mermaid
flowchart TD
    OR["orchestrator<br/>/qa-orchestrator"]
    S0A["[0a] intake"]
    F0[/"intake.md, q-and-a.md"/]
    H0{"HITL #0: chủ hệ thống<br/>đích, bản ghim, cặp"}
    S1["[1] test-design<br/>đọc nguồn, GET chỉ đọc"]
    F1[/"spec-review, viewpoint,<br/>contract-plan: tương tác nháp"/]
    H1{"HITL #1: người duyệt<br/>câu trả lời, quy ước"}
    S2["[2] test-impl"]
    F2[/"test-cases.csv,<br/>contract-plan: state, NC, RS"/]
    H2{"HITL #2: QA lead<br/>TC, NC, oracle RS, N"}
    S3["[3] script-gen-pact<br/>lần nháp, NC đỏ"]
    F3[/"tests/phần/feature/"/]
    GD{{"Luật trước lần chạy chính thức<br/>check_contract, ba nhãn cổng"}}
    S4["[4] executor-pact<br/>broker sạch, một lần"]
    FR[/"run-results/run-UTC.json,<br/>pacts/, triage.md"/]
    S5["[5] script-gen-pact<br/>khi có script-issue"]
    H3{"HITL #3: QA lead<br/>bug, spec-gap"}
    S6["[6] bug-reporter"]
    F6[/"defects.md, evidence/bugs/"/]
    F7[/"rtm.md"/]
    QR(["qa-reviewer: sau mỗi bước, [8], [9]<br/>họ chung, CK-CDC"])
    HC{"Cổng commit / push<br/>chủ repo"}
    OR -- "gọi theo bước" --> S0A
    S0A --> F0 --> H0 --> S1 --> F1 --> H1 --> S2 --> F2 --> H2 --> S3 --> F3 --> GD
    GD -- "đạt" --> S4
    S4 --> FR
    S4 -. "script-issue" .-> S5
    S5 -. "code đã sửa, nháp lại" .-> S4
    FR -- "real-bug, spec-gap" --> H3 --> S6 --> F6
    F6 -- "[7] orchestrator: build_rtm.mjs" --> F7
    OR -- "gọi soát đầu ra" --> QR
    QR -. "Phải làm lại, tối đa 1 lần" .-> OR
    F7 -- "[8] review cuối" --> QR
    QR -- "review-final.md" --> HC

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR,S0A,S1,S2,S3,GD,S4,S5,S6 agent
    class QR review
    class H0,H1,H2,H3,HC human
    class F0,F1,F2,F3,FR,F6,F7 file
```

Đọc sơ đồ:

- `run_tests.mjs --official` kiểm lại ba nhãn `Chốt HITL #0` (`intake.md`), `Chốt HITL #1` (`q-and-a.md`), `Chốt HITL #2` (`contract-plan.md`) trước khi chạy; thiếu nhãn thì dừng (CDC-18; [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md) mục 5.1).
- Topic không có healer: vòng `[5]` là script-gen-pact sửa code test, tối đa 2 vòng mỗi TC (pipeline mục 3).
- Bước 7 không có dòng riêng trong bảng vai ngoài orchestrator: `rtm.md` sinh bằng `node scripts/build_rtm.mjs <feature>`, chỉ từ lần chạy chính thức hợp lệ ([tooling-api-contract-pact.md](tooling-api-contract-pact.md) mục 4).
- Thứ tự bốn phần của lần chính thức, đường đặt Toxiproxy: pipeline mục 2.2, 2.3; NC, RS: pipeline mục 4; việc cấm của từng agent: mục 3.

## Cấu trúc vận hành

Sơ đồ cho thấy những gì chạy trên máy trong một lần chạy chính thức: phiên AI, script, máy kiểm, bộ dịch vụ trong Docker, broker, kết quả. Hình khối: hình thoi = người; chữ nhật = phiên AI, script, container đang chạy; lục giác = máy kiểm (cho qua hay chặn); bo tròn = kiểm tra trên CI; hình bình hành = file, thư mục, broker; subgraph = máy, Docker, repo, CI.

```mermaid
flowchart LR
    NG{"Người duyệt<br/>HITL, commit / push"}
    subgraph MAY["Máy chạy test"]
        AI["Phiên Claude Code<br/>/qa-orchestrator, agent"]
        subgraph REPO["Repo đồ án"]
            FS["fetch_sources.mjs<br/>SHA-256"]
            RT["run_tests.mjs<br/>--draft / --official, node:test"]
            RTM["build_rtm.mjs"]
            GK{{"qa-targets.json, ba nhãn cổng,<br/>check_contract, cây sạch"}}
            SRC[/"sut/sources.json,<br/>downloads: không commit"/]
            OUT[/"pacts/, qa-runs/feature/:<br/>run-results/, rtm.md"/]
        end
        subgraph DK["Docker, cổng 127.0.0.1"]
            PC["PetClinic 4.2.0<br/>gateway, service, Eureka"]
            TX["Toxiproxy 2.13.0"]
            BK[/"Pact Broker + PostgreSQL<br/>dựng sạch mỗi lần chính thức"/]
        end
    end
    subgraph CI["CI: checks.yml"]
        CK(["test đơn vị, máy kiểm, bộ trên runner,<br/>nháp so chính thức, Gitleaks"])
    end
    NG -- "duyệt, quyết định" --> AI
    AI -- "chạy" --> FS
    AI -- "chạy" --> RT
    AI -- "chạy" --> RTM
    SRC -- "URL theo commit" --> FS
    RT -- "kiểm trước khi chạy" --> GK
    GK -- "đạt: publish, verify" --> BK
    GK -- "đạt: request, state handler" --> PC
    GK -- "đạt: toxic, gỡ ở cuối" --> TX
    TX --> PC
    RT -- "ghi run-UTC.json" --> OUT
    RTM -- "đọc run-results/, ghi rtm.md" --> OUT
    CK -. "bộ của chính CI,<br/>không tới máy khác" .-> OUT

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class AI,FS,RT,RTM,GK,PC,TX agent
    class CK review
    class NG human
    class SRC,OUT,BK file
```

Đọc sơ đồ:

- `run_tests.mjs` không đạt điều kiện (đích ngoài `qa-targets.json`, nhãn cổng chưa điền ở lần chính thức, nguồn sai SHA-256) thì không chạy test nào, mã 2 (CDC-01, CDC-03, CDC-18).
- Mỗi lần chính thức dựng lại broker sạch; consumer version là SHA commit trên cây sạch; toxic gỡ ở cuối kể cả khi lỗi (CDC-04, CDC-12, CDC-16).
- Lần nháp `--draft` ghi hồ sơ ở `test-results/contract-draft/<feature>/`, không vào `run-results/` hay `pacts/` (tooling mục 4).
- Publish, `record-deployment`, `can-i-deploy` đi qua API HTTP của broker; pact-cli chỉ để tra tay.
- CI dựng bộ của chính nó trên runner, chạy nháp mọi feature và so với lần chính thức; CI không tạo lần chính thức (pipeline mục 12).

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `pipeline-api-contract-pact.md` | Bước, bảng vai (agent phải copy), 3 sơ đồ (luồng chính, thứ tự lần chính thức, đường đặt Toxiproxy), NC, RS, bảng cổng, nhãn, kết cục, cách báo đạt sai, bảng chạy tiếp, định nghĩa xong | Mở đồ án; mỗi feature | Orchestrator, mọi agent, người duyệt | Người giữ kit |
| `rules-api-contract-pact.md` | Quy tắc `CDC-01` → `CDC-20` | Mọi bước | Mọi agent, qa-reviewer | Người giữ kit |
| `lessons-learned-api-contract-pact.md` | Bài học `LCDC-01` → `LCDC-17` (lần thăm dò, lần chạy thử code mẫu, đồ án C) và bài học đã có mã áp cho topic | Trước mỗi lượt soát, trước khi viết test | qa-reviewer, test-design, script-gen-pact, executor-pact | Người giữ kit, sau mỗi đồ án |
| `checklist-api-contract-pact.md` | Họ checklist `CK-CDC-01` → `CK-CDC-21` của qa-reviewer | Mỗi lượt soát | qa-reviewer | Người giữ kit |
| `setup-env-api-contract-pact.md` | Phiếu môi trường: hệ thống mẫu, đích, nguồn ghim, cặp, broker, đường chịu lỗi, người quyết | Trước bước 0 | AI mở đồ án | Chủ đồ án điền ở bản copy |
| `tooling-api-contract-pact.md` | Công nghệ ghim bản, cây thư mục, dựng môi trường, lệnh và hợp đồng script, khuôn file, việc cần chỉnh, bảng công cụ của agent, nâng phiên bản | Bước 0; khi chạy, khi phân tích | Mọi agent, người dựng dự án | Người giữ kit |
| `template-contract-plan-api-contract-pact.md` | Khung `contract-plan.md`: cặp, tương tác và nguồn từng trường, state, NC, RS | Bước 1, 2, 3 | test-design, test-impl, script-gen-pact, qa-reviewer | Đồ án điền; kit giữ khung |
| `glossary-api-contract-pact.md` | Thuật ngữ Pact, broker, Toxiproxy, circuit breaker | Gặp thuật ngữ lạ | Mọi người | Người giữ kit |
| `starter/` | Code mẫu: compose, tải nguồn, dựng bộ, script chạy test, máy kiểm `CC-0` → `CC-13`, RTM, tái hiện, CI, feature mẫu `example` (NC-1, NC-3, NC-5, RS-2, RS-3, RS-NC), test đơn vị (ca đỏ `FG-00` → `FG-33`) | Bước 0 | Người dựng dự án | Người giữ kit; đồ án chỉnh bản copy |

## Thứ tự đọc và file nào dẫn tới file nào

Sơ đồ cho thấy file của topic đọc sau file core. Hình khối: hình bình hành = file; chữ nhật = agent, lệnh.

```mermaid
flowchart TD
    subgraph CORE["core"]
        RC[/"rules-core.md"/]
        PP[/"pipeline-principles-core.md"/]
        LC[/"lessons-learned-core.md"/]
    end
    subgraph TOP["topic api-contract-pact"]
        SE[/"setup-env"/]
        CP[/"template-contract-plan"/]
        PL[/"pipeline"/]
        RU[/"rules"/]
        LL[/"lessons-learned"/]
        TO[/"tooling, starter/"/]
        CK[/"checklist"/]
    end
    OR["/qa-orchestrator và agent"]
    RC --> RU
    LC --> LL
    PP --> PL
    SE --> TO
    PL -- "bảng vai" --> OR
    CP --> OR
    RU --> OR
    LL --> OR
    CK --> OR

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR agent
    class RC,PP,LC,SE,CP,PL,RU,LL,TO,CK file
```

Đọc sơ đồ:

- Quy tắc và bài học đọc theo thứ tự core → topic này; quy tắc của topic thắng khi trái, lý do ghi trong khối.
- Mở đồ án: phiếu setup-env trước, rồi tooling và code mẫu; khung kế hoạch hợp đồng dùng ở bước 1, 2, 3.

Thứ tự đọc dạng danh sách:

1. Mở đồ án: `kickoff-checklist-core.md` → [setup-env-api-contract-pact.md](setup-env-api-contract-pact.md) → [tooling-api-contract-pact.md](tooling-api-contract-pact.md) → `readme-starter-api-contract-pact.md`.
2. Mỗi feature: `rules-core.md` → [rules-api-contract-pact.md](rules-api-contract-pact.md); `pipeline-principles-core.md` → [pipeline-api-contract-pact.md](pipeline-api-contract-pact.md); `lessons-learned-core.md` → [lessons-learned-api-contract-pact.md](lessons-learned-api-contract-pact.md); [template-contract-plan-api-contract-pact.md](template-contract-plan-api-contract-pact.md) ở bước 1.
3. Khi cần: [glossary-api-contract-pact.md](glossary-api-contract-pact.md), [checklist-api-contract-pact.md](checklist-api-contract-pact.md).

## Liên hệ với thư mục khác

- `agents/`: `intake`, 5 agent của bảng vai (gồm `script-gen-pact`, `executor-pact`, agent mới của topic), `qa-reviewer`, `project-manager`; bảng công cụ của agent ở tooling mục 7 (topic không có file `mcp-`).
- `commands/`: `qa-orchestrator-api-contract-pact.md` (copy thành `/qa-orchestrator`).
- `topics/database-sql/`: không phải topic nền; cách làm nguồn ghim checksum, nhãn cổng máy đọc, lần chính thức do script kiểm theo topic đó, viết lại trong khối của topic này.
- Đồ án thật dựng từ topic: `qa-api-contract-testing-pact` (làm sau topic, bài học về kit theo vòng đời; quyết định chủ kit 45).

## Nguồn

- Khuôn file: `topics/README.md` của kit (chỉ ở kit) mục "Khuôn file của một topic"; khuôn theo topic `database-sql`; quyết định chủ kit 45.
- Sơ đồ agent và vận hành: bảng vai, thẻ bước và bảng cổng ở pipeline mục 3 → 5; tooling mục 2 → 4.
- Lần thăm dò môi trường của topic 2026-12-24 (K): bộ PetClinic tối thiểu, Pact JS trên Node 26 và Node 24, broker, Toxiproxy qua Eureka.
- Nguồn O: tài liệu Pact, README Toxiproxy, tài liệu Resilience4j, repo PetClinic ([sources-core.md](sources-core.md) mục 2.15).
- Thứ tự viết `intake.md` khi lời giao việc đã định đích: bài học đồ án D ([sources-core.md](sources-core.md) mục 2.14), hiệu lực Khuyến nghị.
