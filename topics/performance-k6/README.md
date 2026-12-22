# Topic performance-k6

Tài liệu và code mẫu của topic kiểm thử hiệu năng phía máy chủ qua HTTP bằng k6 trên hệ thống cục bộ.

- **Pipeline**: `[0a]`, `[0]` → `[9]`; HITL #0 → #3, pre-flight, commit / push
- **Mã**: `PF-01` → `PF-15`, `LPF-01` → `LPF-02`, `CK-PF`
- **Topic nền**: không có (quyết định chủ kit 39)
- **Đích khi copy**: `docs/qa-kit/`, `readme-performance-k6.md`; `starter/` vào gốc repo
- **Đã kiểm chứng**: chưa có đồ án đóng; lần thử môi trường trên QuickPizza 0.15.32 cục bộ

## Mục tiêu

- Nói đủ cho một AI mới mở đồ án hiệu năng: được phép trước khi tạo tải, chỉ tải vào đích cục bộ đã duyệt, ngưỡng từ NFR đã duyệt, oracle đỏ được, kết luận từ nhiều lần chạy có dấu vân tay môi trường.
- Topic không kéo Playwright vào đồ án tải: code mẫu tự đủ (k6, vài script Node), phần chung nhỏ chép từ code mẫu web có ghi nguồn.
- Quy ước link: README này và file md của topic cùng nằm ở `docs/qa-kit/` sau khi copy, nên link bằng tên trần; file core, agent, code mẫu ghi tên trong dấu `…`.

## Cách dùng

**Mở đồ án mới** (ở repo kit)

1. Đưa yêu cầu cho AI, vd "Đo hiệu năng hành trình `<hành trình>` của `<hệ thống>` chạy cục bộ ở `<URL>`". AI tiếp nhận `[0a]`, ghi `intake.md` (gồm mục cho phép tải) rồi dừng ở HITL #0; chưa có request nào tới đích.
2. Sau HITL #0: `node tools/kickoff-copy.mjs --topic=performance-k6 --to=<thư mục đồ án>`; điền `docs/qa-kit/setup-env-performance-k6.md`; làm `CK-KICKOFF-01` → `21`; bước 0 dựng hệ thống bằng ảnh ghim digest, smoke nháp, kiểm âm ([pipeline-performance-k6.md](pipeline-performance-k6.md) mục 4).
3. Ở repo đồ án: `/qa-orchestrator <feature>`; AI đi bước 1 → 9, dừng ở HITL #1 → #3, cổng pre-flight và cổng commit.

**Thêm feature vào đồ án đã có**

- Chạy `/qa-orchestrator <feature mới>`; bảng chạy tiếp ([pipeline-performance-k6.md](pipeline-performance-k6.md) mục 8.2) bắt đầu từ `[0a]` hay gộp HITL #0 vào HITL #1 khi cùng đích và cùng phần cho phép tải.
- Dùng lại: bước 0, máy kiểm đích, `docker-compose.yml`, `k6/lib/`, CI; thêm hành trình mới ở `k6/journeys/`. Khung giờ, môi trường hay hình tải đổi thì pre-flight mới.
- Đặt tên, đánh số: pipeline mục 7.

**Cấu trúc đồ án sau khi copy**

```text
<đồ án>/
├── CLAUDE.md, README.md            # thứ tự đọc cho AI; trang đầu cho người đọc
├── .claude/agents/, commands/      # agent của topic, lệnh /qa-orchestrator
├── .github/workflows/checks.yml    # CI: test đơn vị, máy kiểm; không bắn tải
├── docs/qa-kit/                    # file core và topic, readme-performance-k6.md, bản đồ README.md
├── docs/ke-hoach-kiem-thu.md, ai-log.md
├── qa-targets.json, docker-compose.yml   # đích được phép; hệ thống được test ghim digest
├── k6/journeys/, k6/lib/, k6/data/ # hành trình, thư viện chung, dữ liệu
├── qa-runs/<feature>/              # intake, requirement, nfr.csv, workload-model, scenarios.csv,
│                                   # pre-flight, q-and-a, triage, defects, slo.md, reviews/
├── run-results/                    # run-<UTC>.json của lần chạy chính thức
├── scripts/                        # run-k6, check-k6, build-slo, check-docs, check-target
└── tests/unit/                     # test đơn vị của script (node --test)
```

Cây đầy đủ và tên file chính xác: [tooling-performance-k6.md](tooling-performance-k6.md) mục 2.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `pipeline-performance-k6.md` | Bước, bảng vai (agent phải copy), 4 sơ đồ (luồng chính, số nghiệp vụ → VU, một lần chạy, loại test), bảng cổng, nhãn phân loại, bảng chạy tiếp, định nghĩa xong | Mở đồ án; mỗi feature | Orchestrator, mọi agent, người duyệt | Người giữ kit |
| `rules-performance-k6.md` | Quy tắc `PF-01` → `PF-15` | Mọi bước | Mọi agent, qa-reviewer | Người giữ kit |
| `lessons-learned-performance-k6.md` | Bài học `LPF-01` → `LPF-02` và bài học core áp cho topic | Trước mỗi lượt soát, trước khi thiết kế tải | qa-reviewer, test-design, script-gen-k6, executor-k6 | Người giữ kit, sau mỗi đồ án |
| `checklist-performance-k6.md` | Họ checklist `CK-PF-01` → `CK-PF-16` của qa-reviewer | Mỗi lượt soát | qa-reviewer | Người giữ kit |
| `setup-env-performance-k6.md` | Phiếu môi trường: hệ thống được test, cho phép tải, máy tạo tải, số nghiệp vụ, NFR, tài khoản, dữ liệu | Trước bước 0 | AI mở đồ án | Chủ đồ án điền ở bản copy |
| `tooling-performance-k6.md` | Công nghệ ghim bản, cây thư mục, lệnh, hợp đồng script, khuôn `nfr.csv`, `scenarios.csv`, `run-results/*.json`, việc cần chỉnh, bảng tra điểm nghẽn, công cụ của agent | Bước 0; khi chạy, khi phân tích | Mọi agent, người dựng dự án | Người giữ kit |
| `template-workload-model-performance-k6.md` | Khung `workload-model.md`: nguồn số, nhịp cao điểm, tỉ trọng, think time, quy đổi VU, kịch bản | Bước 1, 2 | test-design, test-impl, qa-reviewer, người duyệt | Đồ án điền; kit giữ khung |
| `glossary-performance-k6.md` | Thuật ngữ hiệu năng và k6 | Gặp thuật ngữ lạ | Mọi người | Người giữ kit |
| `starter/` | Code mẫu: hành trình k6, thư viện chung, script chạy k6 qua Docker, máy kiểm script, bảng SLO, máy kiểm đích, compose, CI, test đơn vị | Bước 0 | Người dựng dự án | Người giữ kit; đồ án chỉnh bản copy |

## Thứ tự đọc và file nào dẫn tới file nào

Sơ đồ cho thấy file của topic đọc sau file core. Hình khối: hình bình hành = file; chữ nhật = agent, lệnh.

```mermaid
flowchart TD
    subgraph CORE["core"]
        RC[/"rules-core.md"/]
        PP[/"pipeline-principles-core.md"/]
        LC[/"lessons-learned-core.md"/]
    end
    subgraph TOP["topic performance-k6"]
        SE[/"setup-env"/]
        WM[/"template-workload-model"/]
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
    WM --> OR
    RU --> OR
    LL --> OR
    CK --> OR

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR agent
    class RC,PP,LC,SE,WM,PL,RU,LL,TO,CK file
```

Đọc sơ đồ:

- Quy tắc và bài học đọc theo thứ tự core → topic này; quy tắc của topic thắng khi trái, lý do ghi trong khối.
- Mở đồ án: phiếu setup-env trước, rồi tooling và code mẫu; khung mô hình tải dùng ở bước 1, 2.

Thứ tự đọc dạng danh sách:

1. Mở đồ án: `kickoff-checklist-core.md` → [setup-env-performance-k6.md](setup-env-performance-k6.md) → [tooling-performance-k6.md](tooling-performance-k6.md) → `readme-starter-performance-k6.md`.
2. Mỗi feature: `rules-core.md` → [rules-performance-k6.md](rules-performance-k6.md); `pipeline-principles-core.md` → [pipeline-performance-k6.md](pipeline-performance-k6.md); `lessons-learned-core.md` → [lessons-learned-performance-k6.md](lessons-learned-performance-k6.md); [template-workload-model-performance-k6.md](template-workload-model-performance-k6.md) ở bước 1.
3. Khi cần: [glossary-performance-k6.md](glossary-performance-k6.md), [checklist-performance-k6.md](checklist-performance-k6.md).

## Liên hệ với thư mục khác

- `agents/`: `intake`, 5 agent của bảng vai (gồm `script-gen-k6`, `executor-k6`, agent mới của topic), `qa-reviewer`, `project-manager`; bảng công cụ của agent ở tooling mục 7 (topic không có file `mcp-`).
- `commands/`: `qa-orchestrator-performance-k6.md` (copy thành `/qa-orchestrator`).
- `topics/web-api-playwright/`: không phải topic nền; vài file của code mẫu chép phần chung nhỏ từ đó, ghi nguồn ở đầu file.

## Nguồn

- Khuôn file: `topics/README.md` của kit (chỉ ở kit) mục "Khuôn file của một topic"; dàn ý theo hướng dẫn PM v0.2 mục 2.2 và hướng dẫn QA v0.2 mục 4 (bản lưu ở `reviews/`, chỉ ở kit); quyết định chủ kit 27, 36 → 39.
- File hoãn (hướng dẫn tự động hoá, kế hoạch test mẫu, khung requirement riêng): `BACKLOG.md` của kit (chỉ ở kit), BL-57.
