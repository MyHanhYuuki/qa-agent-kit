# Hướng dẫn cho AI agent: dùng qa-agent-kit để mở một đồ án test

Cửa vào cho AI ở repo kit: tiếp nhận yêu cầu test, chọn topic, copy đúng file sang đồ án mới, rồi làm theo pipeline của topic.

- **Kit gồm**: agent, lệnh `/qa-orchestrator` theo topic, tài liệu core và topic
- **Topic có sẵn**: `web-api-playwright` (web, API), `security-web-api` (bảo mật), `performance-k6` (hiệu năng), `database-sql` (CSDL), `api-contract-pact`, `api-fuzzing-schemathesis` (v0.3)
- **Người dùng đưa**: yêu cầu test, URL, tài liệu, lưu ý
- **Phiên bản**: v0.2.0
- **Chỉ ở kit**: file này không copy sang đồ án

## 1. Đọc theo thứ tự

**Người dùng nói "test màn hình X" (hay đưa URL, tài liệu, ticket)**: việc đầu tiên là tiếp nhận `[0a]` theo `agents/intake.md` (ở repo kit: phiên chính làm theo file đó), ghi `intake.md` theo [core/template-intake-core.md](core/template-intake-core.md), rồi dừng ở HITL #0. Chưa mở trình duyệt, chưa gửi request nào tới hệ thống trước `Chốt HITL #0` (C-47; luật cổng: [core/pipeline-principles-core.md](core/pipeline-principles-core.md) mục 3.2).

- Trước HITL #0 chỉ tạo thư mục đồ án và `qa-runs/<feature>/` (`intake.md`, `q-and-a.md`, `reviews/review-intake.md`); `git init`, `CLAUDE.md` làm sau khi copy.
- Ở repo kit chưa có `.claude/agents/` nên không gọi được qa-reviewer: phiên chính tự soát theo họ CK-INT của `agents/qa-reviewer.md`, ghi `review-intake.md` có nhãn "tự soát, chưa độc lập", dòng "Review:" của phiếu ghi "tự soát" ([core/pipeline-principles-core.md](core/pipeline-principles-core.md) mục 4.1).

Ở repo kit, khi mở đồ án:

1. `AGENTS.md` (file này).
2. [core/kickoff-checklist-core.md](core/kickoff-checklist-core.md): danh sách kiểm `CK-KICKOFF-01` → `21` và `CK-CLOSE-01` → `08`, bảng copy, khung `CLAUDE.md` và `docs/ai-log.md` của đồ án.
3. `topics/<topic>/pipeline-<topic>.md` mục 3 "Agent tham gia": agent nào phải copy.
4. `topics/<topic>/setup-env-<topic>.md`: phiếu người dùng điền.
5. Khi cần biết một thư mục chứa gì: `README.md` của thư mục đó ([agents/](agents/README.md), [commands/](commands/README.md), [core/](core/README.md), [topics/](topics/README.md), [tools/](tools/README.md), [reviews/](reviews/README.md)).

Ở đồ án, sau khi copy (khung `CLAUDE.md` của đồ án, [kickoff-checklist-core.md](core/kickoff-checklist-core.md) mục 4):

1. `CLAUDE.md` của đồ án.
2. `docs/qa-kit/rules-core.md`, rồi `docs/qa-kit/rules-<topic nền>.md` (khi có topic nền), rồi `docs/qa-kit/rules-<topic>.md`.
3. `docs/qa-kit/pipeline-principles-core.md`, rồi `docs/qa-kit/pipeline-<topic>.md`.
4. `docs/qa-kit/lessons-learned-core.md`, rồi `docs/qa-kit/lessons-learned-<topic nền>.md` (khi có topic nền), rồi `docs/qa-kit/lessons-learned-<topic>.md`.
5. `docs/qa-kit/doc-standard-core.md`.
6. Khi cần: `tooling-<topic>.md`, `guide-*`, `mcp-<topic>.md`, `glossary-*`, `template-*`, `sources-core.md` trong `docs/qa-kit/`; chưa biết file nào ở đâu: bản đồ `docs/qa-kit/README.md`, rồi `readme-*.md` của nhóm cần tra.

**Khi hai file nói khác nhau** (ở kit và ở đồ án), file đứng trước thắng: `rules-core.md` / `rules-<topic>.md` → `pipeline-principles-core.md` / `pipeline-<topic>.md` → lệnh `qa-orchestrator.md` → file agent; trong cùng nhóm, file topic thắng file core. File thua: ở kit: sửa file thua trong cùng commit; ở đồ án: không sửa `docs/qa-kit/`, ghi vào ai-log để mang về kit khi đóng đồ án. Chi tiết: [core/rules-core.md](core/rules-core.md) mục 1.

## 2. Chọn topic

| Người dùng muốn test | Topic |
|---|---|
| Web (màn hình, luồng người dùng), REST API bằng Playwright | `web-api-playwright` (có sẵn) |
| Hợp đồng HTTP/JSON giữa các dịch vụ (consumer → provider), tương thích phiên bản, chịu lỗi của đường gọi, bằng Pact và Toxiproxy trên hệ thống cục bộ | `api-contract-pact` (v0.3, đang làm; nhóm API nâng cao; không có topic nền) |
| Fuzz REST API theo đặc tả OpenAPI, kiểm thử dựa trên thuộc tính (dữ liệu sinh tự động), bằng Schemathesis và Hypothesis trên hệ thống cục bộ | `api-fuzzing-schemathesis` (v0.3, đang làm; nhóm API nâng cao; không có topic nền) |
| Bảo mật web và REST API (OWASP) trên hệ thống chạy cục bộ, Playwright + ZAP | `security-web-api` (có sẵn; topic nền `web-api-playwright`) |
| Hiệu năng phía máy chủ của API, trang web qua HTTP trên hệ thống chạy cục bộ, k6 trong Docker | `performance-k6` (có sẵn; không có topic nền) |
| Cơ sở dữ liệu quan hệ (schema, ràng buộc, logic trong CSDL, giao dịch, migration, đối soát) bằng SQL, pytest, psycopg trên PostgreSQL cục bộ | `database-sql` (có sẵn; không có topic nền) |
| Ứng dụng di động | `mobile-appium` (tương lai, chưa có); báo người dùng, không tự chế pipeline |
| Chatbot dùng LLM | Không có topic; tham khảo dự án [ai-chatbot-testing](https://github.com/MyHanhYuuki/ai-chatbot-testing) (quyết định chủ kit 44) |
| Kiểu test chưa có topic | Không tự chế pipeline: báo người dùng, đề xuất viết topic mới trước (CK-KICKOFF-01; mục 5) |

Topic đề xuất ghi ở ô "Topic" của `intake.md`, kèm lý do; người duyệt chốt ở HITL #0.

## 3. Copy sang đồ án mới

Copy bằng script, không copy tay (CK-KICKOFF-07):

```bash
node tools/kickoff-copy.mjs --topic=<topic> --to=<thư mục đồ án>   # theo bảng dưới, ghép tools:, điền khung bản đồ
node tools/check-kit.mjs --project=<thư mục đồ án>                  # kiểm bản copy (K21)
```

Đồ án phải **tự chứa đủ**: sau khi copy, đồ án không trỏ ngược về kit (kit có thể private). Bảng dưới là tham chiếu của script, chép nguyên từ [kickoff-checklist-core.md](core/kickoff-checklist-core.md) mục 2 (bảng đó đi theo bản copy); `tools/check-kit.mjs` K17 so hai bảng từng dòng và giả lập đích copy; `--project=<thư mục đồ án>` kiểm một bản copy thật.

Sơ đồ cho thấy thư mục nào của kit đi tới chỗ nào trong đồ án. Hình khối: hình bình hành = file, thư mục; nhãn mũi tên ghi cách copy khi không giữ tên.

```mermaid
flowchart LR
    subgraph KIT["Repo kit"]
        KA[/"agents/tên.md<br/>intake + agent của topic"/]
        KC[/"commands/<br/>qa-orchestrator-topic.md"/]
        KR[/"core/*-core.md<br/>topics/topic/*.md, topic nền"/]
        KM[/"core/template-qa-kit-map-core.md"/]
        KD[/"README.md của agents/, commands/,<br/>core/, topics/topic/, starter/"/]
        KS[/"topics/topic/starter/"/]
        KO[/"Không copy: file ở gốc kit,<br/>tools/, reviews/, topics/README.md"/]
    end
    subgraph DA["Đồ án"]
        PA[/".claude/agents/"/]
        PC[/".claude/commands/"/]
        PK[/"docs/qa-kit/<br/>giữ tên file"/]
        PM[/"docs/qa-kit/README.md<br/>bản đồ"/]
        PD[/"docs/qa-kit/readme-*.md"/]
        PR[/"gốc repo<br/>package.json, scripts/, tests/"/]
    end
    KA -- "ghép tools: của topic" --> PA
    KC -- "đổi tên qa-orchestrator.md" --> PC
    KR --> PK
    KM -- "điền khung" --> PM
    KD -- "đổi tên" --> PD
    KS --> PR

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class KA,KC,KR,KM,KD,KS,KO,PA,PC,PK,PM,PD,PR file
```

Đọc sơ đồ:

- File md của core và topic vào chung `docs/qa-kit/`, giữ tên; tên file đã ghi phạm vi (`rules-core.md` khác `rules-web-api-playwright.md`) nên không nhầm.
- README của thư mục đổi tên thành `readme-*.md` để không trùng nhau và không nằm trong `.claude/`.
- Lệnh của topic đổi tên thành `qa-orchestrator.md` nên đồ án nào cũng gõ `/qa-orchestrator`; agent chung nhận thêm công cụ của topic ở dòng `tools:` (CK-KICKOFF-21).
- File ở gốc kit, `tools/`, `reviews/`, `topics/README.md` chỉ dùng ở repo kit.

| Từ kit | Tới đồ án |
|---|---|
| `agents/<tên>.md`: agent `intake` (mọi topic) và agent của topic theo nhãn **Agent tham gia** của `pipeline-<topic>.md` (danh sách của từng topic chỉ ở nhãn đó; `kickoff-copy.mjs` in số agent đã copy) | `.claude/agents/<tên>.md`; dòng `tools:` của agent chung ghép công cụ của topic theo `mcp-<topic>.md` mục 3 (hoặc `tooling-<topic>.md` mục 7) (CK-KICKOFF-21) |
| `agents/README.md` | `docs/qa-kit/readme-agents.md` |
| `commands/qa-orchestrator-<topic>.md` (lệnh điều phối của topic; orchestrator là lệnh `/qa-orchestrator`, không phải file agent) | `.claude/commands/qa-orchestrator.md` (đổi tên khi copy; người dùng vẫn gõ `/qa-orchestrator`) |
| `commands/README.md` | `docs/qa-kit/readme-commands.md` |
| `core/*.md` (trừ `README.md`, `template-qa-kit-map-core.md`) | `docs/qa-kit/` (giữ nguyên tên file) |
| `core/README.md` | `docs/qa-kit/readme-core.md` |
| `core/template-qa-kit-map-core.md` | `docs/qa-kit/README.md`: chỉ lấy phần trong khối khung, thay mọi `<…>`; bỏ phần "Cách dùng", "Nguồn" của file mẫu, không giữ tên mẫu |
| `topics/<topic>/*.md` (trừ `README.md`; gồm `checklist-<topic>.md`) | `docs/qa-kit/` (giữ nguyên tên file) |
| `topics/<topic>/README.md` | `docs/qa-kit/readme-<topic>.md` |
| `topics/<topic>/starter/README.md` | `docs/qa-kit/readme-starter-<topic>.md` |
| `topics/<topic>/starter/` (trừ `README.md`) | gốc repo đồ án, copy nguyên cả cây thư mục, gồm thư mục con và file ẩn (`.gitignore`); chỉnh ở bước 0 (CK-KICKOFF-11) theo `tooling-<topic>.md` mục "Code mẫu: việc cần chỉnh" |
| Chỉ khi `pipeline-<topic>.md` có nhãn **Topic nền**: `topics/<topic nền>/*.md` (trừ `pipeline-`, `setup-env-`, `example-`, `README.md`) | `docs/qa-kit/` (giữ nguyên tên file) |
| Chỉ khi có **Topic nền**: `topics/<topic nền>/starter/` (trừ `README.md`) | gốc repo đồ án, copy trước code mẫu của topic; code mẫu của topic chép đè, file trùng tên ghi ở `tooling-<topic>.md` mục 6 |
| `topics/README.md`, `tools/`, `reviews/`, file ở gốc kit | không copy (chỉ dùng ở repo kit) |

## 4. Sau khi copy

Làm theo [kickoff-checklist-core.md](core/kickoff-checklist-core.md), mỗi việc một mã:

Trước khi copy đã có `intake.md` chốt ở HITL #0 và danh sách đích được phép (CK-KICKOFF-18 → 20).

1. Phiếu `docs/qa-kit/setup-env-<topic>.md` điền từ `intake.md`, đủ ô bắt buộc; ô trống thì hỏi người dùng, gom một lần (C-19); danh sách đích vào file có commit của topic; bí mật chỉ ở `.env`, `.env` không bắt buộc (CK-KICKOFF-02 → 06, 20).
2. Đối chiếu file đã copy với bảng ở mục 3, ghép `tools:` của agent chung, điền bản đồ `docs/qa-kit/README.md`, kiểm link (CK-KICKOFF-07 → 10, 21).
3. Bước 0 của pipeline: dựng dự án từ code mẫu, chỉnh code mẫu theo `tooling-<topic>.md` mục "Code mẫu: việc cần chỉnh", smoke test fail được, CI xanh (CK-KICKOFF-11).
4. Viết `CLAUDE.md` của đồ án theo khung, ghi phiên bản kit (CK-KICKOFF-12); mục #1 của `docs/ai-log.md` (CK-KICKOFF-13).
5. Kế hoạch test, họp khởi động, requirement của feature đầu tiên, qa-reviewer soát kế hoạch (CK-KICKOFF-14 → 17).
6. Chạy `/qa-orchestrator <feature>` cho feature đầu tiên; người duyệt duyệt kế hoạch test ở phiếu HITL #1 của feature đó (CK-KICKOFF-17).

## 5. Thêm topic mới

- Tên theo quy ước `<đối tượng>-<công cụ>`; danh sách file bắt buộc và tùy chọn của một topic, lộ trình topic: [topics/README.md](topics/README.md).
- Mỗi topic có thêm ngoài thư mục topic: lệnh `commands/qa-orchestrator-<topic>.md` (giao thức chung ở [core/pipeline-principles-core.md](core/pipeline-principles-core.md) mục 12) và `checklist-<topic>.md` trong thư mục topic.
- Agent mới của topic vào kho chung `agents/`; agent gắn công cụ mang hậu tố công cụ (quyết định chủ kit 7, 21).
- Một đợt topic tăng số phụ của kit: v0.2 gồm 3 topic, mỗi topic xong có tag chú thích `kit-v0.2.0-<topic>`, tag `kit-v0.2.0` khi đủ 3 topic (quyết định chủ kit 28, 43, 44); v0.3 là nhóm API nâng cao: `api-contract-pact` rồi `api-fuzzing-schemathesis` (quyết định chủ kit 45, 46, 47); chạy `node tools/check-kit.mjs` (K9, K16, K17 kiểm pipeline, README, đích copy của topic mới).

## 6. Cuối đồ án: đưa bài học về kit

- Vòng đưa bài học về kit và sơ đồ của nó ở [core/lessons-learned-core.md](core/lessons-learned-core.md) mục 3; file này không vẽ lại.
- Trong đồ án chỉ ghi vào `docs/ai-log.md`; lúc đóng đồ án đánh dấu mỗi mục "chung" hay "riêng topic" và gửi về kit (CK-CLOSE-07, 08).
- Ở repo kit: cấp mã `LC-` / `L<topic>-` mới, quy tắc mới vào với hiệu lực Khuyến nghị (Bắt buộc khi lặp ở đồ án thứ hai hoặc từng gây lỗi Nghiêm trọng); chạy `node tools/check-kit.mjs`, qa-reviewer soát, ghi [CHANGELOG.md](CHANGELOG.md), người dùng duyệt commit và tag.
- Đề xuất chưa nhận ghi ở [BACKLOG.md](BACKLOG.md) kèm lý do và nguồn.

## 7. Không được

- Không copy cả kho agent vào đồ án (agent không liên quan có thể bị gọi nhầm).
- Không đặt README trong `.claude/agents/` hay `.claude/commands/` của đồ án.
- Không sửa tài liệu trong kit khi đang làm đồ án; ghi vào đồ án trước, cuối đồ án mới đưa về kit.
- Không để đồ án link tới kit.
- Không tự chế pipeline cho kiểu test chưa có topic.
- Không gửi request tới hệ thống trước HITL #0, không tác động host ngoài danh sách đích được phép (C-47).
