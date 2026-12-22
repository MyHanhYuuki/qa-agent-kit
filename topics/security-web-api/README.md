# Topic security-web-api

Tài liệu và code mẫu của topic kiểm thử bảo mật động web và REST API chạy cục bộ, bằng Playwright và ZAP trong Docker.

- **Pipeline**: bước `[0a]`, `[0]` → `[9]`, bước phụ `[4z]`; HITL #0 (gồm RoE) → #3 và cổng commit / push
- **Mã**: `SEC-01` → `SEC-15`, `LSEC-nn` (chưa có), `CK-SEC`
- **Topic nền**: `web-api-playwright`
- **Đã kiểm chứng**: lần chạy thử trên OWASP Juice Shop 20.5.0 cục bộ; một đồ án thật (nguồn S, một feature)

## Mục tiêu

- Nói đủ cho một AI mới mở đồ án kiểm thử bảo mật: được phép trước khi tác động, chỉ tác động đích cục bộ đã duyệt, phân biệt cảnh báo máy quét với bug, oracle có ca hiệu chuẩn.
- Đích khi copy: file md vào `docs/qa-kit/` giữ tên; README này thành `readme-security-web-api.md`; `starter/` vào gốc repo sau code mẫu của topic nền.
- Quy ước link: README này và file md của topic, của topic nền cùng nằm ở `docs/qa-kit/` sau khi copy, nên link bằng tên trần; file core, agent, code mẫu ghi tên trong dấu `…`.

## Cách dùng

**Mở đồ án mới** (ở repo kit)

1. Đưa yêu cầu cho AI, vd "Kiểm phân quyền API `<nhóm chức năng>` của `<hệ thống>` chạy cục bộ ở `<URL>`". AI tiếp nhận `[0a]`, ghi `intake.md` và RoE nháp rồi dừng ở HITL #0; chưa có request nào tới đích.
2. Sau HITL #0 (gồm duyệt RoE): `node tools/kickoff-copy.mjs --topic=security-web-api --to=<thư mục đồ án>` (copy cả topic nền); điền `docs/qa-kit/setup-env-security-web-api.md`; làm `CK-KICKOFF-01` → `21`; bước 0 như topic nền, thêm máy kiểm đích và lần quét thử `--draft` ([tooling-security-web-api.md](tooling-security-web-api.md) mục 4).
3. Ở repo đồ án: `/qa-orchestrator <feature>`; AI đi bước 1 → 9 và `[4z]`, dừng ở HITL #1 → #3 và cổng commit.

**Thêm feature vào đồ án đã có**

- Chạy `/qa-orchestrator <feature mới>`; bảng chạy tiếp ([pipeline-security-web-api.md](pipeline-security-web-api.md) mục 8.2) kiểm RoE còn hạn trước mọi request.
- Dùng lại: bước 0, máy kiểm đích, cấu hình ZAP, `known-vulns.ts`, CI. RoE hết hạn, đổi đích hay thêm quét chủ động thì HITL #0 bổ sung.
- Đặt tên, đánh số: pipeline mục 7.

**Cấu trúc đồ án sau khi copy**

```text
<đồ án>/
├── CLAUDE.md, README.md            # thứ tự đọc cho AI; trang đầu cho người đọc
├── .claude/agents/, commands/      # agent của topic, lệnh /qa-orchestrator
├── .github/workflows/checks.yml    # CI: kiểm tra không cần hệ thống được test
├── docs/qa-kit/                    # file core, topic nền và topic, readme-security-web-api.md, bản đồ README.md
├── docs/ke-hoach-kiem-thu.md, ai-log.md
├── qa-targets.json                 # danh sách đích được phép
├── security/                       # rules-of-engagement.md, zap/ (cấu hình, rules.tsv)
├── qa-runs/<feature>/              # intake, security-requirements, requirement, test-cases.csv, authz-matrix.csv,
│                                   # payloads, alerts.csv, q-and-a, defects, improvements, rtm, reviews/, evidence/
├── run-results/                    # kết quả lần chạy test và lần quét
├── scripts/                        # của topic nền, thêm check-target.mjs, run-zap.mjs
└── tests/                          # của topic nền, thêm security/known-vulns.ts (bắt đầu rỗng)
```

## Agent của topic

Sơ đồ cho thấy agent của từng bước theo bảng vai ([pipeline-security-web-api.md](pipeline-security-web-api.md) mục 3), file chính mỗi agent ghi, cổng của người và vòng soát của qa-reviewer. Hình khối: chữ nhật = orchestrator, agent theo bước; bo tròn = qa-reviewer; hình thoi = cổng của người; lục giác = luật do orchestrator, máy kiểm áp; hình bình hành = file.

```mermaid
flowchart TD
    OR["orchestrator<br/>/qa-orchestrator"]
    S0A["[0a] intake"]
    F0[/"intake.md, q-and-a.md,<br/>nháp RoE"/]
    H0{"HITL #0: chủ đồ án<br/>đích, phạm vi, RoE"}
    S1["[1] test-design"]
    F1[/"security-requirements, spec-review,<br/>viewpoint.csv, q-and-a"/]
    H1{"HITL #1: người duyệt<br/>requirement, câu SR"}
    S2["[2] test-impl"]
    F2[/"test-cases.csv, test-data.md,<br/>authz-matrix.csv, payloads.md"/]
    H2{"HITL #2: QA lead<br/>TC, kế hoạch quét"}
    S3["[3] script-gen-playwright"]
    F3[/"feature.spec.ts, known-vulns.ts"/]
    GD{{"Luật trước lần chạy chính thức;<br/>đích trong danh sách, RoE còn hạn"}}
    ZT["[4z] executor-zap<br/>quét thụ động"]
    S4["[4] executor-playwright<br/>test có chủ đích"]
    ZP["[4z] executor-zap<br/>quét chủ động khi RoE cho, xác minh"]
    FR[/"run-results/, labels.json,<br/>triage.md, alerts.csv"/]
    S5["[5] healer-playwright<br/>khi có script-issue"]
    H3{"HITL #3: QA lead, chủ hệ thống<br/>bug, dương tính giả"}
    S6["[6] bug-reporter"]
    F6[/"defects.md"/]
    F7[/"rtm.md"/]
    QR(["qa-reviewer: sau mỗi bước, [8], [9]<br/>họ chung, topic nền, CK-SEC"])
    HC{"Cổng commit / push<br/>chủ repo"}
    OR -- "gọi theo bước" --> S0A
    S0A --> F0 --> H0 --> S1 --> F1 --> H1 --> S2 --> F2 --> H2 --> S3 --> F3 --> GD
    GD -- "đạt" --> ZT --> S4 --> ZP --> FR
    GD -. "không đạt: HITL #0 bổ sung" .-> H0
    S4 -. "script-issue" .-> S5
    S5 -. "code đã sửa, healing-log.md" .-> S4
    FR -- "real-bug" --> H3 --> S6 --> F6
    F6 -- "[7] orchestrator: npm run rtm" --> F7
    OR -- "gọi soát đầu ra" --> QR
    QR -. "Phải làm lại, tối đa 1 lần" .-> OR
    F7 -- "[8] review cuối" --> QR
    QR -- "review-final.md" --> HC

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR,S0A,S1,S2,S3,GD,ZT,S4,ZP,S5,S6 agent
    class QR review
    class H0,H1,H2,H3,HC human
    class F0,F1,F2,F3,FR,F6,F7 file
```

Đọc sơ đồ:

- `[4z]` là một agent, gọi hai lần trong cùng vòng chạy: quét thụ động trước `[4]`; quét chủ động (khi RoE cho và HITL #2 đã duyệt kế hoạch quét) và xác minh cảnh báo sau `[4]` (SEC-04).
- Chỉ cảnh báo đã xác minh là `real-bug` vào HITL #3; `alerts.csv` ghi kết luận của mọi cảnh báo (SEC-05).
- Bước 7 không có dòng trong bảng vai: orchestrator chạy script RTM theo thẻ bước 7 ([pipeline-security-web-api.md](pipeline-security-web-api.md) mục 4).
- Lục giác gộp hai luật của bảng cổng (pipeline mục 5.1); luồng đầy đủ, vòng đời cảnh báo, thứ tự kiểm đích: pipeline mục 2; việc cấm của từng agent: mục 3.

## Cấu trúc vận hành

Sơ đồ cho thấy những gì chạy trên máy trong một lần chạy chính thức: phiên AI, script, Playwright, ZAP, hai máy kiểm đích, hệ thống được test, kết quả. Hình khối: hình thoi = người; chữ nhật = phiên AI, script, công cụ, container đang chạy; lục giác = máy kiểm đích (cho qua hay chặn); bo tròn = kiểm tra trên CI; hình bình hành = file, thư mục; subgraph = máy, Docker, repo, CI.

```mermaid
flowchart LR
    NG{"Người duyệt<br/>HITL, RoE, commit / push"}
    subgraph MAY["Máy chạy test"]
        AI["Phiên Claude Code<br/>/qa-orchestrator, agent"]
        subgraph REPO["Repo đồ án"]
            NPM["npm run test:run<br/>của topic nền"]
            RZ["run-zap.mjs --draft / --official<br/>kiểm RoE, rules.tsv, digest"]
            QT[/"qa-targets.json<br/>đích được phép"/]
            SEC[/"security/: RoE,<br/>zap/settings.json, rules.tsv"/]
            OUT[/"qa-runs/feature/: run-results/,<br/>zap-mode-UTC/, alerts.csv, rtm.md"/]
        end
        PW["Playwright Test"]
        TG{{"target-guard.ts"}}
        CT{{"check-target.mjs<br/>assertAllowed"}}
        subgraph DK["Docker"]
            ZAP["ZAP, ảnh ghim digest<br/>tùy chọn -silent"]
            SUT["Hệ thống được test<br/>ảnh ghim digest, cổng trên 127.0.0.1"]
        end
    end
    subgraph CI["CI: checks.yml"]
        CK(["typecheck, lint, test:unit,<br/>check:docs, rtm khớp bản commit"])
    end
    NG -- "duyệt RoE, quyết định" --> AI
    AI -- "chạy" --> NPM
    AI -- "chạy" --> RZ
    NPM --> PW
    PW -- "mọi request" --> TG
    TG -- "đích được phép" --> SUT
    SEC -- "RoE, luật, ảnh" --> RZ
    RZ -- "kiểm đích trước Docker" --> CT
    CT -- "đạt: docker run" --> ZAP
    ZAP -- "bí danh host hay<br/>mạng container" --> SUT
    QT -- "danh sách đích" --> TG
    QT -- "danh sách đích" --> CT
    NPM -- "ghi kết quả JSON" --> OUT
    RZ -- "ghi report, run.json" --> OUT
    CK -. "đọc file đã commit,<br/>không request tới đích" .-> OUT

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class AI,NPM,RZ,PW,TG,CT,ZAP,SUT agent
    class CK review
    class NG human
    class QT,SEC,OUT file
```

Đọc sơ đồ:

- Hai máy kiểm đọc cùng `qa-targets.json` theo cùng luật: `target-guard.ts` cho Playwright, `check-target.mjs` (hàm `assertAllowed`) cho công cụ ngoài Playwright; `run-zap.mjs` không đạt điều kiện thì không khởi động Docker, không có request nào tới đích (SEC-02).
- Container không tới được `127.0.0.1` của máy chủ: ZAP đi qua bí danh host của Docker (giữ cổng) hay chạy trong mạng của container hệ thống được test, theo `network` của `security/zap/settings.json` ([tooling-security-web-api.md](tooling-security-web-api.md) mục 4).
- Quét thử `--draft` ghi `test-results/zap-draft/`, không vào `qa-runs/`; sau quét chủ động, container của hệ thống được test được dựng lại từ ảnh ghim digest (SEC-12).
- CI của code mẫu là workflow của topic nền, không gửi request tới đích; quét thụ động trên CI với hệ thống chạy trong runner là Khuyến nghị ở [pipeline-security-web-api.md](pipeline-security-web-api.md) mục 12, code mẫu chưa có.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `pipeline-security-web-api.md` | Bước, bảng vai (agent phải copy), 3 sơ đồ (luồng chính, vòng đời cảnh báo, kiểm đích), bảng cổng, nhãn phân loại, bảng chạy tiếp, định nghĩa xong | Mở đồ án; mỗi feature | Orchestrator, mọi agent, người duyệt | Người giữ kit |
| `rules-security-web-api.md` | Quy tắc `SEC-01` → `SEC-15` | Mọi bước | Mọi agent, qa-reviewer | Người giữ kit |
| `lessons-learned-security-web-api.md` | Khung bài học `LSEC-nn` (chưa có mục) và bài học đã có mã áp cho topic | Trước mỗi lượt soát, trước khi thiết kế | qa-reviewer, test-design, executor-zap | Người giữ kit, sau mỗi đồ án |
| `checklist-security-web-api.md` | Họ checklist `CK-SEC-01` → `CK-SEC-13` của qa-reviewer | Mỗi lượt soát | qa-reviewer | Người giữ kit |
| `setup-env-security-web-api.md` | Phiếu môi trường: hệ thống được test (bản công khai, môi trường chạy test), đích, RoE, tài khoản theo vai, ảnh và digest | Trước bước 0 | AI mở đồ án | Chủ đồ án điền ở bản copy |
| `tooling-security-web-api.md` | Công nghệ, cây thư mục thêm, lệnh, hợp đồng `check-target.mjs`, `run-zap.mjs`, khuôn `authz-matrix.csv`, `alerts.csv`, việc cần chỉnh | Bước 0; khi chạy quét | Mọi agent, người dựng dự án | Người giữ kit |
| `template-rules-of-engagement-security-web-api.md` | Khung RoE `security/rules-of-engagement.md` | `[0a]`, HITL #0 | intake, orchestrator, người duyệt | Đồ án điền; kit giữ khung |
| `glossary-security-web-api.md` | Thuật ngữ bảo mật của topic | Gặp thuật ngữ lạ | Mọi người | Người giữ kit |
| `starter/` | Máy kiểm đích cho công cụ ngoài Playwright, script chạy ZAP trong Docker, cấu hình ZAP, danh sách lỗ hổng đã biết bắt đầu rỗng, test đơn vị | Bước 0 | Người dựng dự án | Người giữ kit; đồ án chỉnh bản copy |

## Thứ tự đọc và file nào dẫn tới file nào

Sơ đồ cho thấy file của topic đọc sau file core và file của topic nền. Hình khối: hình bình hành = file; chữ nhật = agent, lệnh.

```mermaid
flowchart TD
    subgraph CORE["core"]
        RC[/"rules-core.md"/]
        PP[/"pipeline-principles-core.md"/]
        LC[/"lessons-learned-core.md"/]
    end
    subgraph BASE["topic nền web-api-playwright"]
        RB[/"rules, lessons-learned,<br/>tooling, guide, mcp"/]
    end
    subgraph TOP["topic security-web-api"]
        SE[/"setup-env, template RoE"/]
        PL[/"pipeline"/]
        RU[/"rules"/]
        LL[/"lessons-learned"/]
        TO[/"tooling, starter/"/]
        CK[/"checklist"/]
    end
    OR["/qa-orchestrator và agent"]
    RC --> RB --> RU
    LC --> RB
    RB --> LL
    PP --> PL
    SE --> TO
    PL -- "bảng vai" --> OR
    RU --> OR
    LL --> OR
    CK --> OR

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR agent
    class RC,PP,LC,RB,SE,PL,RU,LL,TO,CK file
```

Đọc sơ đồ:

- Quy tắc và bài học đọc theo thứ tự core → topic nền → topic này; quy tắc của topic này thắng khi trái.
- Mở đồ án: phiếu setup-env và khung RoE trước, rồi tooling và code mẫu.

Thứ tự đọc dạng danh sách:

1. Mở đồ án: `kickoff-checklist-core.md` → [setup-env-security-web-api.md](setup-env-security-web-api.md) → [template-rules-of-engagement-security-web-api.md](template-rules-of-engagement-security-web-api.md) → [tooling-security-web-api.md](tooling-security-web-api.md) → `readme-starter-security-web-api.md`.
2. Mỗi feature: `rules-core.md` → [rules-web-api-playwright.md](rules-web-api-playwright.md) → [rules-security-web-api.md](rules-security-web-api.md); `pipeline-principles-core.md` → [pipeline-security-web-api.md](pipeline-security-web-api.md); bài học theo cùng thứ tự.
3. Khi cần: [glossary-security-web-api.md](glossary-security-web-api.md), [checklist-security-web-api.md](checklist-security-web-api.md), file của topic nền.

## Liên hệ với thư mục khác

- `agents/`: `intake`, 7 agent của bảng vai (gồm `executor-zap`, agent mới của topic) và `qa-reviewer`; agent chung ghép công cụ Playwright theo bảng của topic nền.
- `commands/`: `qa-orchestrator-security-web-api.md` (copy thành `/qa-orchestrator`).
- `topics/web-api-playwright/`: topic nền; tài liệu trừ README, pipeline, setup-env, example copy vào `docs/qa-kit/`, code mẫu copy trước code mẫu của topic này.

## Nguồn

- Khuôn file: `topics/README.md` của kit (chỉ ở kit) mục "Khuôn file của một topic"; dàn ý theo hướng dẫn PM v0.2 mục 2.1 và hướng dẫn QA v0.2 mục 3 (bản lưu ở `reviews/`, chỉ ở kit); quyết định chủ kit 24 → 30.
- Sơ đồ agent và vận hành: bảng vai, thẻ bước và bảng cổng ở pipeline mục 3 → 5; tooling mục 1 → 4; code mẫu (`check-target.mjs`, `run-zap.mjs`, `security/zap/settings.json`) và CI của topic nền.
