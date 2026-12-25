# qa-agent-kit

Bộ kiến thức cho đội AI agent làm kiểm thử: quy tắc, chuẩn, định nghĩa agent, pipeline và bài học rút từ đồ án thật, để đồ án mới chỉ cần cung cấp môi trường test.

- **Phiên bản**: v0.3.0
- **Topic**: `web-api-playwright`, `security-web-api`, `performance-k6`, `database-sql`, `api-contract-pact`, `api-fuzzing-schemathesis`
- **Agent**: 18, cùng lệnh điều phối `/qa-orchestrator` theo topic
- **Nguồn**: đồ án mẫu Playwright đã hoàn tất: 5 feature, 231 test case, 57 bug
- **Dùng với**: Claude Code (`.claude/agents/`, `.claude/commands/`)

## Summary (English)

- **What it is**: a knowledge kit for a team of AI testing agents: rules, standards, agent definitions, pipelines and lessons learned from real projects, so that a new test project only needs to provide the test environment
- **Topics (v0.3.0)**: `web-api-playwright`, `security-web-api`, `performance-k6`, `database-sql`, and advanced API testing: `api-contract-pact` (consumer-driven contracts) and `api-fuzzing-schemathesis` (OpenAPI fuzzing and property-based tests); each topic has been run for real in a public project; `mobile-appium` left for the future
- **Agents**: 18, with the `/qa-orchestrator` command per topic; used with Claude Code
- **Life cycle**: template first → real project → lessons learned, template fixed; **Mandatory** rules cover only what a real project has used, practices from external sources carry the **Recommended** label until a project uses them
- **How to use**: section [Mở một đồ án mới](#mở-một-đồ-án-mới) (in Vietnamese): intake, copy with `node tools/kickoff-copy.mjs`, approve the test plan, run `/qa-orchestrator <feature>` per feature
- **Documents**: [AGENTS.md](AGENTS.md), [topics/README.md](topics/README.md), [CHANGELOG.md](CHANGELOG.md)

## Kit là gì

- Kit là bộ khung mà mỗi đồ án test copy vào: agent, lệnh điều phối, quy tắc, pipeline, bài học, khung mẫu, code mẫu. Đồ án copy xong thì tự chứa đủ, không phụ thuộc kit.
- Vòng đời của kit: **template có trước → làm đồ án thật → rút kinh nghiệm, sửa template**. Topic mới viết đủ như bình thường; đồ án thật dùng nó, rồi bài học của đồ án quay về sửa kit.
- Hiệu lực của từng quy tắc theo nguồn: quy tắc **Bắt buộc** chỉ gồm thứ đã dùng thật ở đồ án; thực hành từ nguồn ngoài vào với nhãn **Khuyến nghị** cho tới khi một đồ án dùng thật.

## Cấu trúc thư mục

Sơ đồ cho thấy các thư mục của kit liên hệ với nhau thế nào. Hình khối: hình bình hành = thư mục, file; chữ nhật = lệnh điều phối, agent; bo tròn = máy kiểm của kit.

```mermaid
flowchart LR
    AG[/"AGENTS.md<br/>cửa vào cho AI"/]
    CO[/"core/<br/>đúng với mọi kiểu test"/]
    TO[/"topics/topic/<br/>pipeline, rules, lessons, setup-env"/]
    ST[/"topics/topic/starter/<br/>code mẫu"/]
    CM["commands/<br/>qa-orchestrator"]
    AS["agents/<br/>15 agent theo bước"]
    CK(["tools/check-kit.mjs"])
    RV[/"reviews/<br/>biên bản soát kit"/]
    LOG[/"CHANGELOG.md, BACKLOG.md"/]
    AG -- "thứ tự đọc, bảng copy" --> CO
    AG -- "chọn topic" --> TO
    TO -- "đọc sau file core cùng loại" --> CO
    TO --> ST
    TO -- "bảng Agent tham gia" --> AS
    CM -- "gọi theo pipeline topic" --> AS
    AS -- "đọc docs/qa-kit/" --> CO
    CK -. "kiểm" .-> CO
    CK -. "kiểm" .-> TO
    CK -. "kiểm" .-> AS
    RV -. "soát trước khi tag" .-> LOG

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class CM,AS agent
    class CK review
    class AG,CO,TO,ST,RV,LOG file
```

Đọc sơ đồ:

- `core/` và `topics/<topic>/` là tài liệu; agent và lệnh đọc chúng ở `docs/qa-kit/` sau khi copy.
- Bảng "Agent tham gia" của pipeline topic quyết định agent nào được copy; agent không gọi nhau, chỉ lệnh điều phối gọi.
- `tools/`, `reviews/`, file ở gốc kit chỉ dùng ở repo kit.

| Thư mục, file | Nội dung | README |
|---|---|---|
| `AGENTS.md` | Cửa vào cho AI: thứ tự đọc, chọn topic, bảng copy, thêm topic, đưa bài học về kit | |
| `agents/` | Kho agent: intake (tiếp nhận), 15 agent theo bước, qa-reviewer, project-manager | [agents/README.md](agents/README.md) |
| `commands/` | Mỗi topic một lệnh điều phối, copy thành `/qa-orchestrator` | [commands/README.md](commands/README.md) |
| `core/` | Quy tắc `C-nn`, nguyên tắc pipeline, bài học `LC-nn`, chuẩn tài liệu, thuật ngữ, nguồn, danh sách kiểm mở / đóng đồ án, khung mẫu | [core/README.md](core/README.md) |
| `topics/` | Mỗi thư mục con một topic | [topics/README.md](topics/README.md) |
| `topics/web-api-playwright/` | Pipeline `[0a]`, `[0]` → `[9]`, checklist riêng của qa-reviewer, quy tắc `PW-nn`, bài học `LPW-nn`, phiếu môi trường, tooling, hướng dẫn, MCP, code mẫu | [topics/web-api-playwright/README.md](topics/web-api-playwright/README.md) |
| `topics/api-contract-pact/` | Kiểm thử hợp đồng do phía gọi API (consumer) dẫn dắt, bằng Pact JS, Pact Broker, kèm phần chịu lỗi bằng Toxiproxy, trên microservice chạy cục bộ; nhóm API nâng cao, topic tự đủ: quy tắc `CDC-nn`, checklist `CK-CDC`, khung kế hoạch hợp đồng, đối chứng âm NC, kịch bản RS | [topics/api-contract-pact/README.md](topics/api-contract-pact/README.md) |
| `topics/api-fuzzing-schemathesis/` | Fuzz API theo đặc tả OpenAPI bằng Schemathesis, kèm kiểm thử dựa trên thuộc tính bằng Hypothesis, trên hệ thống cục bộ; nhóm API nâng cao, tự đủ, code mẫu Python: quy tắc `FZ-nn`, checklist `CK-FZ`, khung kế hoạch fuzz, triage theo chữ ký, NC | [topics/api-fuzzing-schemathesis/README.md](topics/api-fuzzing-schemathesis/README.md) |
| `topics/security-web-api/` | Kiểm thử bảo mật web và API trên hệ thống cục bộ, topic nền `web-api-playwright`: pipeline có `[4z]`, quy tắc `SEC-nn`, checklist `CK-SEC`, khung RoE, máy kiểm đích, script ZAP trong Docker | [topics/security-web-api/README.md](topics/security-web-api/README.md) |
| `topics/performance-k6/` | Kiểm thử hiệu năng phía máy chủ qua HTTP bằng k6 trong Docker trên hệ thống cục bộ, topic tự đủ: quy tắc `PF-nn`, checklist `CK-PF`, khung mô hình tải, cổng pre-flight, bảng SLO sinh bằng script | [topics/performance-k6/README.md](topics/performance-k6/README.md) |
| `topics/database-sql/` | Kiểm thử cơ sở dữ liệu quan hệ bằng SQL, pytest, psycopg trên PostgreSQL cục bộ, topic tự đủ: quy tắc `DB-nn`, checklist `CK-DB`, bản chụp ghim checksum, sổ truy vấn đối soát, kiểm "không để lại dấu" | [topics/database-sql/README.md](topics/database-sql/README.md) |
| `tools/` | Máy kiểm của kit, script copy kit sang đồ án | [tools/README.md](tools/README.md) |
| `reviews/` | Biên bản soát kit theo phiên bản | [reviews/README.md](reviews/README.md) |
| `CHANGELOG.md`, `BACKLOG.md`, `CLAUDE.md` | Lịch sử phiên bản; việc hoãn, bác; quy ước khi sửa kit | |

## Topic và lộ trình

| Nhóm | Topic | Đối tượng, công cụ | Trạng thái |
|---|---|---|---|
| Web và API | `web-api-playwright` | Web (màn hình, luồng người dùng) và REST API, Playwright + TypeScript | Có ở v0.1 |
| API nâng cao | `api-contract-pact` | Kiểm thử hợp đồng giữa dịch vụ (kỹ thuật kiểm thử tích hợp), Pact JS + Pact Broker; chịu lỗi bằng Toxiproxy | Có ở v0.3.0 |
| API nâng cao | `api-fuzzing-schemathesis` | Fuzz API theo đặc tả, kiểm thử dựa trên thuộc tính (sinh dữ liệu test tự động), Schemathesis + Hypothesis | Có ở v0.3.0 (quyết định chủ kit 46, 47) |
| Bảo mật | `security-web-api` | Bảo mật web và API, Playwright + ZAP (Docker) | Có ở v0.2 (đang làm) |
| Hiệu năng | `performance-k6` | Hiệu năng phía máy chủ qua HTTP, k6 (Docker) | Có ở v0.2 (đang làm) |
| Cơ sở dữ liệu | `database-sql` | Cơ sở dữ liệu quan hệ, SQL, pytest + psycopg (PostgreSQL trong Docker) | Có ở v0.2 (đang làm) |
| Di động | `mobile-appium` | Ứng dụng di động, Appium | Tương lai (dời khỏi v0.2, quyết định chủ kit 43) |
| Chatbot | `ai-chatbot-llm` | Chatbot dùng LLM | Không làm topic trong kit; đã chạy ở dự án [ai-chatbot-testing](https://github.com/MyHanhYuuki/ai-chatbot-testing) (quyết định chủ kit 44) |

- Nhóm API nâng cao gồm kỹ thuật áp lên API, không phải kiểu test ngang hàng bảo mật hay hiệu năng: contract testing là kỹ thuật kiểm thử tích hợp; fuzzing và kiểm thử dựa trên thuộc tính là sinh dữ liệu test tự động (quyết định chủ kit 46).

Quy ước tên topic, khuôn file của một topic và thứ tự nguồn khi viết topic mới: [topics/README.md](topics/README.md).

## Mở một đồ án mới

1. Đưa yêu cầu cho AI ở repo kit, vd "Test màn hình X ở `<URL>`, tài liệu ở `<thư mục>`". AI tiếp nhận `[0a]` theo `agents/intake.md`, ghi `intake.md`, rồi dừng ở HITL #0: người duyệt chốt phạm vi, danh sách đích được phép, câu hỏi. Chưa có request nào tới hệ thống trước bước này.
2. AI copy kit bằng `node tools/kickoff-copy.mjs --topic=<topic> --to=<thư mục đồ án>` (bảng ở [AGENTS.md](AGENTS.md) mục 3), điền phiếu `setup-env-<topic>.md` từ `intake.md`, làm danh sách kiểm `CK-KICKOFF-01` → `21` ([core/kickoff-checklist-core.md](core/kickoff-checklist-core.md)).
3. Duyệt kế hoạch test, rồi chạy `/qa-orchestrator <feature>` cho từng feature.
4. Hết đợt test: báo cáo hoàn tất và danh sách `CK-CLOSE-01` → `08`.

Thêm feature vào đồ án đã có, cấu trúc đồ án sau khi copy: mục "Cách dùng" ở README của từng topic.

## Bài học chảy về kit

- Trong đồ án: mọi sai sót, quyết định quan trọng của AI ghi vào `docs/ai-log.md`; không sửa `docs/qa-kit/`.
- Đóng đồ án: đánh dấu mỗi mục "chung" hay "riêng topic", gửi về kit kèm phiên bản kit đã dùng.
- Ở repo kit: bài học thành mã `LC-` / `L<topic>-` mới, quy tắc mới vào với hiệu lực Khuyến nghị, chạy máy kiểm, soát, ghi CHANGELOG, tag phiên bản.
- Quy trình đầy đủ và sơ đồ: [core/lessons-learned-core.md](core/lessons-learned-core.md) mục 3; cách làm ở repo kit: [AGENTS.md](AGENTS.md) mục 6.

## Nguyên tắc thiết kế

- **Đồ án tự chứa đủ**: file của kit được copy vào đồ án, đồ án không link về kit.
- **Một kho agent**: agent gắn một công cụ mang hậu tố công cụ (`script-gen-playwright`); agent không gắn công cụ giữ tên và dùng cho mọi topic.
- **Pipeline theo topic**: mỗi kiểu test một pipeline thẳng, không rẽ nhánh theo loại test.
- **Hai tầng quy tắc và bài học**: core cho mọi kiểu test, topic cho phần riêng; quy tắc topic thắng khi trái nhau.
- **Một sự thật một nơi**: chỗ khác trỏ bằng mã (`C-nn`, `PW-nn`…) hoặc tên file + mục; Mermaid trong md là nguồn chuẩn duy nhất của sơ đồ.
- **Máy kiểm trước, người soát sau**: `node tools/check-kit.mjs` trước mỗi commit, qa-reviewer soát phần máy không kiểm được.
