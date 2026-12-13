# Khung bản đồ tài liệu kit trong đồ án (template-qa-kit-map-core)

Khung trống của `docs/qa-kit/README.md`: bản đồ file kit đã copy vào đồ án, sơ đồ quan hệ với agent, lệnh và kết quả chạy, trỏ tới các `readme-*.md`.

- **Dùng khi**: mở đồ án, ngay sau khi copy kit (CK-KICKOFF-07)
- **Đích**: `docs/qa-kit/README.md` của đồ án; file mẫu này không copy giữ tên
- **Người điền**: AI mở đồ án; người duyệt xem cùng phiếu setup-env
- **Nguồn**: quyết định chủ kit 22 (nguồn K); bảng copy ở [kickoff-checklist-core.md](kickoff-checklist-core.md) mục 2

## Cách dùng

1. Copy **chỉ phần trong khối khung** dưới (giữa hai dòng ` ```` `) vào `docs/qa-kit/README.md`, thay mọi `<…>` (phiên bản kit, topic, tên agent của topic); phần "Cách dùng" và "Nguồn" của file mẫu này không copy.
2. Bảng "File trong `docs/qa-kit/`" ghi đúng file đã copy; sơ đồ giữ nguyên hình khối, đổi tên agent và thư mục kết quả theo `pipeline-<topic>.md` của topic.
3. Topic không có code mẫu thì bỏ dòng `readme-starter-<topic>.md`; topic có thư mục kết quả khác `qa-runs/<feature>/` thì đổi theo pipeline của topic.
4. Bảng "Tra nhanh" ghi số mục của topic `web-api-playwright`; topic khác thay bằng số mục trong file của mình, giữ đủ các dòng.
5. Đọc lại file sau khi ghi: mọi link trong bản đồ trỏ tới file có trong `docs/qa-kit/` (CK-KICKOFF-09).

## Khung

````markdown
# Bản đồ tài liệu kit của đồ án

Bản đồ các file kit đã copy vào đồ án và quan hệ giữa agent, lệnh điều phối, tài liệu kit và kết quả chạy.

- **Phiên bản kit**: <vX.Y.Z>
- **Topic**: <topic>
- **Agent**: <số agent> trong `.claude/agents/`, lệnh `/qa-orchestrator` trong `.claude/commands/`
- **Thứ tự đọc**: `CLAUDE.md` của đồ án, mục "Đọc trước"
- **Khi file lệch nhau**: rules → pipeline → orchestrator → agent (mục "Thứ tự hiệu lực")

## Sơ đồ quan hệ

Sơ đồ cho thấy file nào gọi, đọc, ghi file nào trong đồ án. Hình khối: chữ nhật = lệnh điều phối, agent theo bước; bo tròn = qa-reviewer, máy kiểm; hình thoi = người duyệt; hình bình hành = file, thư mục.

```mermaid
flowchart LR
    subgraph CFG["Cấu hình AI"]
        CM[/"CLAUDE.md<br/>quy ước, thứ tự đọc"/]
        OR["/qa-orchestrator<br/>.claude/commands/"]
        AG[".claude/agents/<br/>agent theo bước"]
        QR(["qa-reviewer<br/>.claude/agents/"])
    end
    subgraph KIT["docs/qa-kit/"]
        KC[/"file core<br/>rules, pipeline-principles, lessons"/]
        KT[/"file topic<br/>pipeline, rules, tooling"/]
        RM[/"README.md (bản đồ)<br/>readme-*.md"/]
    end
    subgraph RUN["Kết quả chạy"]
        QF[/"qa-runs/feature/<br/>tài liệu, triage, defects, rtm"/]
        RV[/"qa-runs/feature/reviews/<br/>reviews/ cấp repo: hoàn tất, kế hoạch"/]
        TS[/"tests/, scripts/<br/>code test, máy kiểm"/]
        AL[/"docs/ai-log.md<br/>knowledge-base/"/]
    end
    US{"Người duyệt<br/>HITL, commit"}
    CM -- "trỏ tới" --> KC
    CM -- "trỏ tới" --> KT
    RM -. "giải thích" .-> KC
    RM -. "giải thích" .-> AG
    OR -- "gọi" --> AG
    OR -- "gọi" --> QR
    AG -- "đọc" --> KT
    AG -- "ghi" --> QF
    AG -- "ghi" --> TS
    QR -- "đọc" --> KC
    QR -- "ghi" --> RV
    OR -- "dừng ở cổng" --> US
    OR -- "ghi" --> AL

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR,AG agent
    class QR review
    class US human
    class CM,KC,KT,RM,QF,RV,TS,AL file
```

Đọc sơ đồ:

- Agent không gọi nhau; chỉ `/qa-orchestrator` gọi agent và qa-reviewer, rồi dừng ở cổng của người.
- `docs/qa-kit/` chỉ đọc trong lúc làm đồ án; bài học mới ghi vào `docs/ai-log.md`, cuối đồ án mới đưa về kit.
- `readme-*.md` giải thích từng nhóm file; README của thư mục không nằm trong `.claude/`.

## Tra nhanh

Câu hỏi hay gặp và nơi trả lời (số mục theo topic <topic>).

| Cần tra | File, mục |
|---|---|
| Cổng của người: HITL #1, #2, #3, commit / push; duyệt một phần | `pipeline-<topic>.md` mục 5; vì sao có cổng: `pipeline-principles-core.md` mục 3 |
| Vòng lặp và giới hạn: làm lại, lượt 2, healer, góp ý HITL #2, bác lần hai | `pipeline-<topic>.md` mục 6.2; luật lượt 2 và tiêu chí kết luận review: `pipeline-principles-core.md` mục 4.2 |
| Luật trước lần chạy chính thức | `pipeline-principles-core.md` mục 4.3; `pipeline-<topic>.md` mục 5.2 |
| Ai chạy lần chính thức, chạy thử ghi ra đâu | `rules-<topic>.md` PW-20; `pipeline-principles-core.md` mục 6 |
| Đánh số bug, biến thể hay bug mới, ai quyết | `pipeline-<topic>.md` mục 7 ý 4 |
| Flaky: nhãn, chốt, đường ra | `rules-<topic>.md` PW-21; `pipeline-<topic>.md` mục 4 (thẻ "Chốt flaky"), mục 6.1 |
| Test lại và hồi quy sau khi bug được sửa | `pipeline-<topic>.md` mục 9 |
| Chạy tiếp sau khi phiên đứt | `pipeline-<topic>.md` mục 8.2; file trạng thái, mốc cổng, ghi chú phiên: `pipeline-principles-core.md` mục 7 |
| Khuôn CSV (`viewpoint.csv`, `test-cases.csv`), hợp đồng script, RTM chọn lần chạy | `tooling-<topic>.md` mục 4, 5 |
| Khuôn `triage.md`, `defects.md`, `q-and-a.md` | file agent trong `.claude/agents/` (executor, bug-reporter, test-design) |
| Severity, priority | `rules-core.md` C-16; bản của đồ án ở kế hoạch test mục 5.1 |
| Định nghĩa xong của feature | `pipeline-<topic>.md` mục 11 |
| Quyết định chủ kit n, mã soát (F, ADD, SQ, SP, ST…) | `sources-core.md` mục 6, 7 |

## Thứ tự hiệu lực

Khi hai file nói khác nhau, file đứng trước thắng: `rules-core.md`, `rules-<topic>.md` → `pipeline-principles-core.md`, `pipeline-<topic>.md` → `.claude/commands/qa-orchestrator.md` → `.claude/agents/*.md`; trong cùng nhóm, file topic thắng file core. Ghi chỗ lệch vào `docs/ai-log.md`; cuối đồ án đưa về kit để sửa file thua (`rules-core.md` mục 1).

## File trong `docs/qa-kit/`

| File | Là gì |
|---|---|
| [readme-core.md](readme-core.md) | Bản đồ các file core: quy tắc chung, nguyên tắc pipeline, bài học chung, chuẩn tài liệu, mẫu |
| [readme-<topic>.md](readme-<topic>.md) | Bản đồ các file của topic: thứ tự đọc, file nào dẫn tới file nào |
| [readme-agents.md](readme-agents.md) | Agent ở từng bước: đọc file nào, ghi file nào, quy tắc chính (file agent ở `.claude/agents/`) |
| [readme-commands.md](readme-commands.md) | Lệnh `/qa-orchestrator` (file ở `.claude/commands/`) |
| [readme-starter-<topic>.md](readme-starter-<topic>.md) | Code mẫu đã copy vào gốc repo và việc cần chỉnh |
| `*-core.md`, `*-<topic>.md` | Tài liệu kit, giữ nguyên tên file như ở kit |

## Không sửa ở đây

- Không sửa tài liệu trong `docs/qa-kit/` khi đang làm đồ án; ghi đề xuất vào `docs/ai-log.md`.
- Phiên bản kit đã copy ghi ở `CLAUDE.md` và mục #1 của `docs/ai-log.md`.
````

## Nguồn

- Khung: quyết định chủ kit 22 (bản đồ `docs/qa-kit/README.md`, tên `readme-*.md`); thư mục kết quả theo `pipeline-<topic>.md` của topic có sẵn (đồ án mẫu: `qa-runs/<feature>/`, `qa-runs/<feature>/reviews/`).
- Quan hệ gọi / đọc / ghi: [pipeline-principles-core.md](pipeline-principles-core.md) mục 1, 2 (agent không gọi nhau, orchestrator điều phối); quy tắc không sửa kit khi đang làm đồ án: [lessons-learned-core.md](lessons-learned-core.md) mục 3.
- Bảng "Tra nhanh", "Thứ tự hiệu lực": thêm sau lần thử copy và 10 câu kiểm hiểu v0.1 (ST-13; soát PM v0.1 SP-04); thứ tự hiệu lực định nghĩa ở [rules-core.md](rules-core.md) mục 1.
