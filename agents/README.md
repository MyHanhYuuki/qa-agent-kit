# Kho agent (agents)

Kho agent chung của kit: mỗi file định nghĩa một subagent của Claude Code, được copy vào `.claude/agents/` của đồ án theo bảng "Agent tham gia" của pipeline topic.

- **Agent**: 7 (6 agent theo bước + qa-reviewer)
- **Đích khi copy**: `.claude/agents/<tên>.md`; README này thành `docs/qa-kit/readme-agents.md`
- **Chuẩn file agent**: `doc-standard-core.md` mục 10
- **Tên**: agent gắn một công cụ mang hậu tố công cụ (`-playwright`); agent không gắn công cụ giữ tên
- **Điều phối**: lệnh `/qa-orchestrator` (`commands/`); agent không gọi nhau

## Mục tiêu

- Giữ một bản định nghĩa cho mỗi vai trong pipeline, dùng chung cho mọi topic có bước cần vai đó.
- Mỗi agent tự ghi: dùng khi nào, đọc gì, ghi gì, không được làm gì, ai soát, tra mã quy tắc ở đâu (khối `## Phạm vi sử dụng`).
- Quy ước link: README này được copy sang `docs/qa-kit/`, còn file agent nằm ở `.claude/agents/`, nên mọi tên file ở đây ghi trong dấu `…`, không làm link.

## File

| File | Là gì | Dùng khi nào | Ai đọc | Ai ghi |
|---|---|---|---|---|
| `test-design.md` | Bước [1]: phân tích requirement, khám phá hệ thống thật, viewpoint, phiếu câu hỏi HITL #1 | Feature mới đã có `requirement/requirement.md` | Claude Code khi `/qa-orchestrator` gọi; người duyệt khi soát agent | Người giữ kit; đổi agent thì sửa tài liệu pipeline cùng commit (C-31) |
| `test-impl.md` | Bước [2]: test case và dữ liệu test, mỗi TC truy vết về AC | Sau HITL #1 | như trên | như trên |
| `script-gen-playwright.md` | Bước [3]: Page Object và spec Playwright, kiểm locator trên trình duyệt thật | Sau HITL #2; sửa code khi orchestrator giao | như trên | như trên |
| `executor-playwright.md` | Bước [4]: lần chạy chính thức, phân loại test fail, evidence, test tay | Sau luật trước lần chạy chính thức; chạy lại sau healer; test lại sau khi bug được sửa | như trên | như trên |
| `healer-playwright.md` | Bước [5]: sửa tối thiểu code test của TC `script-issue`, tối đa 2 vòng mỗi TC | `triage.md` có `script-issue` | như trên | như trên |
| `bug-reporter.md` | Bước [6]: tái hiện độc lập bug đã duyệt, thử biến thể, viết `defects.md` | Sau HITL #3 | như trên | như trên |
| `qa-reviewer.md` | Soát tĩnh đầu ra của một bước theo checklist `CK-<bước>-nn`, chỉ báo cáo | Sau mỗi bước, mỗi vòng healer, review cuối [8], báo cáo hoàn tất [9] | như trên | như trên |

## Pipeline và agent ở từng bước

Sơ đồ gọn cho thấy agent ở từng bước, cổng của người và lượt soát của qa-reviewer; luồng đầy đủ (vòng làm lại, nhánh bác bug) ở `pipeline-<topic>.md` mục 2. Hình khối: chữ nhật = lệnh điều phối, agent theo bước; bo tròn = qa-reviewer; hình thoi = cổng của người; lục giác = luật do orchestrator áp.

```mermaid
flowchart TD
    OR["/qa-orchestrator"]
    S1["[1] test-design"]
    H1{"HITL #1<br/>trả lời câu hỏi"}
    S2["[2] test-impl"]
    H2{"HITL #2<br/>duyệt test case"}
    S3["[3] script-gen-playwright"]
    G3{{"Luật trước lần<br/>chạy chính thức"}}
    S4["[4] executor-playwright"]
    S5["[5] healer-playwright<br/>khi có script-issue"]
    H3{"HITL #3<br/>duyệt bug"}
    S6["[6] bug-reporter"]
    S7["[7] RTM (script)"]
    QR(["qa-reviewer<br/>soát sau mỗi bước"])
    S8(["[8] qa-reviewer<br/>review cuối"])
    HC{"Cổng commit / push"}
    S9["[9] hoàn tất đợt test"]
    OR --> S1 --> H1 --> S2 --> H2 --> S3 --> G3 --> S4
    S4 -. "script-issue" .-> S5
    S5 -. "chạy lại" .-> S4
    S4 -- "real-bug, spec-gap" --> H3 --> S6 --> S7
    S4 -- "không có bug" --> S7
    S7 --> S8 --> HC --> S9
    S1 -.-> QR
    S2 -.-> QR
    S3 -.-> QR
    S4 -.-> QR
    S5 -.-> QR
    S7 -.-> QR

    classDef agent fill:#E1F5EE,stroke:#1D9E75,color:#1b1b1b
    classDef review fill:#E8E6FA,stroke:#6a5fc9,color:#1b1b1b
    classDef human fill:#FAEEDA,stroke:#BA7517,color:#1b1b1b
    classDef file fill:#FAECE7,stroke:#D85A30,color:#1b1b1b
    class OR,S1,S2,S3,S4,S5,S6,S7,S9,G3 agent
    class QR,S8 review
    class H1,H2,H3,HC human
```

Đọc sơ đồ:

- Nét đứt tới qa-reviewer: sau mỗi bước (và sau bước 6 + 7 gộp) qa-reviewer soát rồi mới tới cổng kế tiếp; HITL #1 sau soát bước 1, HITL #2 sau soát bước 2.
- Bước [3] không có HITL ngay sau; lục giác là luật orchestrator áp trước lần chạy chính thức.
- Bước [5] là vòng, chỉ chạy khi có `script-issue`; bước [9] chạy khi hết đợt test.

## Agent đọc gì, ghi gì

Đường dẫn trong bảng là của đồ án mẫu (thư mục kết quả `qa-runs/<feature>/`); topic khác ghi đường dẫn của mình ở `pipeline-<topic>.md` mục 3.

| Agent | Đọc | Ghi | Quy tắc, checklist chính | Trình duyệt (MCP) |
|---|---|---|---|---|
| test-design | `requirement/`, `knowledge-base/q-and-a-archive.md` | `spec-review.md`, `viewpoint.csv`, `q-and-a.md`, `known-issues.md`, `improvements.md` | C-19, PW-09, PW-14, PW-37; CK-REQ, CK-TD | Có (Bash chỉ cho script khám phá, ra thư mục nháp) |
| test-impl | `viewpoint.csv`, `q-and-a.md` (câu `Answered`), `known-issues.md`, `spec-review.md` | `test-cases.csv`, `test-data.md`; khi có biến thể mới: `spec-review.md`, `viewpoint.csv`, `known-issues.md` | C-10, C-46, LC-16, PW-33, PW-37; CK-TI | Không |
| script-gen-playwright | `test-cases.csv`, `test-data.md`, `spec-review.md`, `tests/` | `tests/pages/`, `tests/specs/<feature>.spec.ts`, `tests/data/` | C-02, PW-01, PW-05, PW-17, PW-18, PW-33, PW-34; CK-SG | Có |
| executor-playwright | spec, phạm vi do orchestrator giao, `triage.md` (lần chạy lại) | `run-results/` (`run-*.json`, `evidence-*.json`, `manual-*.json`, `labels.json`), `triage.md`, `evidence/` | C-04, C-08, PW-19, PW-21, PW-24, PW-25; CK-EXEC | Có, chỉ cho test tay (lần chạy chính thức bằng CLI) |
| healer-playwright | `triage.md` mục script-issue, `run-results/`, `test-cases.csv` | `tests/` (chỉ TC được giao), `healing-log.md` | PW-01, PW-02, PW-03, PW-07, PW-18; CK-HEAL | Có |
| bug-reporter | bug đã duyệt trong `triage.md`, `known-issues.md`, `test-cases.csv`, `requirement/`, `q-and-a.md`, `run-results/`, `evidence/` | `defects.md`, `evidence/bugs/*/manual/`, `tests/repro/<feature>.repro.ts` | C-16, C-26, C-42, PW-26, LC-16, LC-19; CK-DEF | Có |
| qa-reviewer | đầu ra của bước, mọi tài liệu trước đó, cột "Lần sau soi chỗ nào" của hai file bài học | `reviews/review-<bước>.md` (review hoàn tất của đợt: `reviews/review-completion-<đợt>.md` cấp repo) | C-08, C-14, C-15, C-24, PW-18, PW-33, LC-15; 14 họ CK | Có |

- Mã `C-` tra ở `rules-core.md`, `PW-` ở `rules-<topic>.md`, `LC-` / `LPW-` ở `lessons-learned-*.md` (cùng thư mục `docs/qa-kit/` sau khi copy); nhãn **Tra mã** của mỗi agent ghi lại điều này.
- Cột MCP phải khớp dòng `tools:` của agent và bảng ở `mcp-<topic>.md` mục 3 (máy kiểm của kit, K9).

## Liên hệ với thư mục khác

- `commands/qa-orchestrator.md`: gọi agent theo bước, gọi qa-reviewer sau mỗi bước, dừng ở cổng; agent không tự gọi agent khác.
- `core/`: `pipeline-principles-core.md` (vai, luật vận hành, vòng soát), `rules-core.md`, `lessons-learned-core.md`, `doc-standard-core.md` mục 10 (khuôn file agent).
- `topics/<topic>/`: `pipeline-<topic>.md` mục 3 (bảng vai, cũng là danh sách agent phải copy), `rules-<topic>.md`, `mcp-<topic>.md` mục 3 (công cụ được cấp), `tooling-<topic>.md` mục 5 (khuôn CSV mà agent đọc, ghi).
- `tools/check-kit.mjs` (chỉ ở kit, không copy sang đồ án): kiểm frontmatter, bảng công cụ MCP (K9), độ dài thân bài so với bản nguồn (K11).
- Sau khi copy: agent nằm ở `.claude/agents/`, lệnh điều phối ở `.claude/commands/`, các file `core/`, `topics/<topic>/` nói ở trên nằm chung `docs/qa-kit/`; README này là `docs/qa-kit/readme-agents.md`.

## Nguồn

- Bảng file, bảng đọc / ghi: khối `## Phạm vi sử dụng` của từng agent và bảng vai ở `pipeline-web-api-playwright.md` mục 3, đối chiếu lúc viết README (kit v0.1).
- Quy ước README và tên khi copy: quyết định chủ kit 22; tên agent: quyết định chủ kit 7.
