#!/usr/bin/env python3
"""Requirement traceability matrix: python scripts/build_rtm.py <feature>  ->  qa-runs/<feature>/rtm.md

Reads requirement.md (AC-n), test-cases.csv, run-results/run-*.json. A result counts only from a VALID OFFICIAL run
(outcome passed, failed or incomplete; never run-error, invalid-*, nor a draft); the latest such run wins per TC.
Status of a TC:
  Passed                 passed in a run of the current code; a TC with an invariant also needs its negative control
                         recorded red in that test (property negative_control)
  Chưa đủ bằng chứng     passed, but the invariant has no red negative control
  Failed / Failed (xfail) / Skipped
  Hết hiệu lực           result of a run whose code_hash differs from the current code (C-05): run again
  Chưa chạy              no valid official run has the TC
An AC is "Đạt" only when it has TCs and every one is Passed. Exit 0; 1 when the feature folder or CSV is missing."""
import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib import record  # noqa: E402
from lib.csvutil import read_csv, split  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
AC_DEF = re.compile(r"^(?:- \*\*|\|\s*|#+\s*)(AC-\d+)\b")
STATUS = {"passed": "Passed", "failed": "Failed", "xpassed": "Failed", "xfailed": "Failed (xfail)", "skipped": "Skipped",
          "error": "Lỗi chạy"}


def results_by_tc(runs, code_hash):
    res = {}
    for run in sorted(runs, key=lambda r: r.get("run_id", "")):
        if run.get("mode") != "official" or not run.get("valid"):
            continue
        for t in run.get("tests", []):
            status = STATUS.get(t["outcome"], t["outcome"])
            props = t.get("properties", {})
            if status == "Passed" and t.get("invariant") and not any(str(x).startswith("red") for x in props.get("negative_control", [])):
                status = "Chưa đủ bằng chứng"
            if run.get("code_hash") != code_hash:
                status = "Hết hiệu lực"
            reps = props.get("x_of_n", [])
            for tc in t.get("tc", []):
                res[tc] = {"status": status, "run_id": run["run_id"], "nodeid": t["nodeid"],
                           "x_of_n": "; ".join(f"{x['x']}/{x['n']} {x.get('what', '')}".strip() for x in reps)}
    return res


def cell(s):
    return str(s or "").replace("|", "\\|").replace("\n", " ")


def build(root, feature):
    fdir = Path(root) / "qa-runs" / feature
    if not (fdir / "test-cases.csv").is_file():
        raise FileNotFoundError(f"qa-runs/{feature}/test-cases.csv")
    acs = []
    req = fdir / "requirement" / "requirement.md"
    if req.is_file():
        for line in req.read_text(encoding="utf-8").splitlines():
            m = AC_DEF.match(line)
            if m and m.group(1) not in acs:
                acs.append(m.group(1))
    _, rows = read_csv(fdir / "test-cases.csv")
    runs = [json.loads(p.read_text(encoding="utf-8")) for p in sorted((fdir / "run-results").glob("run-*.json"))]
    res = results_by_tc(runs, record.code_hash(root))
    warns = [f"{tc} có kết quả nhưng không có trong test-cases.csv" for tc in res if tc not in {r['tc_id'] for r in rows}]
    lines = [f"# RTM của feature {feature}", "",
             "Ma trận truy vết AC → TC → kết quả lần chạy chính thức hợp lệ, sinh bằng `scripts/build_rtm.py`; không sửa tay.", "",
             f"- **Lần chạy đọc được**: {len(runs)}, hợp lệ chính thức {sum(1 for r in runs if r.get('mode') == 'official' and r.get('valid'))}",
             f"- **AC**: {len(acs)}; TC {len(rows)}",
             "- **Luật**: kết quả chỉ từ lần chạy chính thức hợp lệ của code hiện tại; bất biến cần đối chứng âm đỏ",
             "", "## Theo AC", "", "| AC | TC | Kết quả TC | Kết luận AC |", "|---|---|---|---|"]
    for ac in acs:
        tcs = [r["tc_id"] for r in rows if ac in split(r.get("linked_ac"))]
        st = [res.get(tc, {}).get("status", "Chưa chạy") for tc in tcs]
        verdict = "Đạt" if tcs and all(s == "Passed" for s in st) else "Không đạt" if any(s.startswith("Failed") for s in st) else "Cần xem lại"
        lines.append(f"| {ac} | {', '.join(tcs) or '–'} | {', '.join(st) or '–'} | {verdict} |")
    lines += ["", "## Chi tiết", "", "| TC | Tiêu đề | Đối tượng | Lớp dữ liệu | Bất biến | Kết quả | x/N | Lần chạy |", "|---|---|---|---|---|---|---|---|"]
    for r in rows:
        x = res.get(r["tc_id"], {})
        lines.append(f"| {r['tc_id']} | {cell(r.get('title'))} | {cell(r.get('object'))} | {cell(r.get('data_layer'))} | "
                     f"{cell(r.get('invariant'))} | {x.get('status', 'Chưa chạy')} | {x.get('x_of_n') or '–'} | {x.get('run_id', '–')} |")
        if not x and r.get("automation_feasibility") == "automatable":
            warns.append(f"{r['tc_id']} automatable chưa có kết quả hợp lệ")
    if warns:
        lines += ["", "## Cảnh báo", ""] + [f"- {w}" for w in warns]
    (fdir / "rtm.md").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    return res, warns


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1:
        print("Cần đúng một tham số: <feature>")
        return 2
    try:
        res, warns = build(ROOT, argv[0])
    except FileNotFoundError as e:
        print(f"Không có {e}")
        return 1
    print(f"rtm: qa-runs/{argv[0]}/rtm.md, {len(res)} TC có kết quả, {len(warns)} cảnh báo")
    return 0


if __name__ == "__main__":
    from lib import utf8_console
    utf8_console()
    sys.exit(main())
