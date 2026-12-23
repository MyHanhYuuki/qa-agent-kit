#!/usr/bin/env python3
"""Compare the latest draft run of a feature with its latest valid official run: python scripts/compare_draft.py <feature>

Why: CI runs a draft of every feature (official runs need the human gates and happen on a local machine). A feature whose
official run found bugs fails its draft as well, so the exit code of the draft alone keeps CI red for as long as the
bugs stay open, and a red CI that is always red hides a new failure. CI therefore asks a stricter question: does the
draft reproduce the official run, test by test?
- the draft is the newest file of test-results/db-draft/<feature>/ (a file that cannot be read fails here, never an
  older draft instead), ran on the code of today (its code_hash equals lib/record.py code_hash now), is valid (outcome
  passed, failed or incomplete; run-error, invalid-dirty-template, invalid-leak fail here) and is not older than the
  official run (a stale draft left in test-results/ proves nothing about the code of today);
- the draft has the same tests (nodeid) as the official run, each with the same outcome (a test that now passes is a
  difference too: the bug may be fixed, the official run must be repeated, not the draft accepted);
- a test that fails in both fails at the same place of the test file with the same exception and the same size of
  violation: where (frame of the test file) and exc of the run record (lib/pytest_record.py), the row count of
  "returns N row(s)" in crash, path separators made equal; the innermost frame alone (a helper of lib/) is the same
  for every invariant, so it is not enough. A failed test without where (record of an older starter) is a
  difference: repeat the official run;
- every invariant recorded by neg in the official run is recorded again in the draft with the same query hash and the
  same counts of violating rows (before, repaired, repair_rows);
- x/N of repeated tests is printed for both runs; only the outcome of the test decides (x/N of a race may vary).
No valid official run yet: the draft must have passed (as without this script).
The code may have changed since the official run (code_hash differs): the comparison still applies and the output says
that the RTM shows the official results as "Hết hiệu lực" until a new official run (pipeline-database-sql.md section
5.2). CI runs this script after run_tests.py --draft for every feature with run-results/ (.github/workflows/checks.yml).
Exit 0 same, 1 differs or the draft is not valid, 2 wrong input (no draft, unknown feature)."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import re  # noqa: E402

from lib import record  # noqa: E402
from lib.record import VALID  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
ROWS = re.compile(r"\b(INV-\d{2})?\W*violation query returns (\d+) row")
ROWS_ANY = re.compile(r"returns (\d+) row")


def current_code_hash(root):
    return record.code_hash(root)


def newest(folder):
    """(run, problem) of the newest run-*.json of folder; a file that cannot be read is a problem, not skipped."""
    files = sorted(Path(folder).glob("run-*.json"))
    if not files:
        return None, None
    try:
        return json.loads(files[-1].read_text(encoding="utf-8")), None
    except (OSError, ValueError) as e:
        return None, f"lần nháp mới nhất {files[-1].name} không đọc được ({type(e).__name__}): chạy nháp lại"


def latest(folder, valid_only=False):
    runs = []
    for p in sorted(Path(folder).glob("run-*.json")):
        try:
            r = json.loads(p.read_text(encoding="utf-8"))
        except (OSError, ValueError):
            continue
        if not valid_only or (r.get("valid") and r.get("outcome") in VALID and r.get("mode") == "official"):
            runs.append(r)
    return runs[-1] if runs else None


def signature(test):
    """Where and how a failed test failed: (frame of the test file, exception type, violating rows), same on Windows and
    Linux; None for a test that did not fail, "" when the record has no where (older starter)."""
    if test.get("outcome") == "passed":
        return None
    if not test.get("where"):
        return ""
    crash = test.get("crash") or ""
    m = ROWS.search(crash)
    rows = (m.group(1), m.group(2)) if m else tuple(ROWS_ANY.findall(crash))
    return (test["where"].replace("\\", "/"), test.get("exc"), rows)


def by_test(run):
    out = {}
    for t in run.get("tests", []):
        negs = sorted((n.get("invariant"), n.get("query_sha256"), n.get("before", 0), n.get("repaired"),
                       n.get("repair_rows")) for n in t.get("properties", {}).get("negative_control", [])
                      if isinstance(n, dict))
        out[t["nodeid"]] = {"outcome": t.get("outcome"), "neg": negs, "signature": signature(t),
                            "x_of_n": [(r.get("x"), r.get("n")) for r in t.get("properties", {}).get("x_of_n", [])]}
    return out


def compare(draft, official):
    problems = []
    if draft.get("outcome") not in VALID or not draft.get("valid"):
        return [f"lần nháp {draft.get('run_id')} không hợp lệ: {draft.get('outcome')} {draft.get('reasons')}"]
    if official is not None and draft.get("run_id", "") < official.get("run_id", ""):
        return [f"lần nháp {draft.get('run_id')} cũ hơn lần chính thức {official.get('run_id')}: chạy nháp lại"]
    if official is None:
        if draft.get("outcome") != "passed":
            problems.append(f"chưa có lần chính thức hợp lệ, lần nháp phải đạt: {draft.get('outcome')}")
        return problems
    d, o = by_test(draft), by_test(official)
    for nodeid in sorted(set(o) - set(d)):
        problems.append(f"thiếu ở lần nháp: {nodeid}")
    for nodeid in sorted(set(d) - set(o)):
        problems.append(f"không có ở lần chính thức: {nodeid}")
    for nodeid in sorted(set(d) & set(o)):
        if d[nodeid]["outcome"] != o[nodeid]["outcome"]:
            problems.append(f"{nodeid}: chính thức {o[nodeid]['outcome']}, nháp {d[nodeid]['outcome']}")
        elif "" in (d[nodeid]["signature"], o[nodeid]["signature"]):
            problems.append(f"{nodeid}: bản ghi không có chỗ hỏng trong file test (where): chạy lại bằng code mẫu hiện tại")
        elif d[nodeid]["signature"] != o[nodeid]["signature"]:
            problems.append(f"{nodeid}: hỏng ở chỗ khác: chính thức {o[nodeid]['signature']!r}, "
                            f"nháp {d[nodeid]['signature']!r}")
        missing = [n for n in o[nodeid]["neg"] if n not in d[nodeid]["neg"]]
        if missing:
            problems.append(f"{nodeid}: đối chứng âm của lần chính thức (bất biến, hash, số dòng vi phạm) không có ở "
                            f"lần nháp: {missing}")
    return problems


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    if len(argv) != 1:
        print("Dùng: python scripts/compare_draft.py <feature>")
        return 2
    feature = argv[0]
    fdir = ROOT / "qa-runs" / feature
    if not fdir.is_dir():
        print(f"Không có qa-runs/{feature}/")
        return 2
    draft, problem = newest(ROOT / "test-results" / "db-draft" / feature)
    if problem:
        print(f"{feature}: {problem}")
        return 1
    if draft is None:
        print(f"Không có lần nháp của {feature} ở test-results/db-draft/")
        return 2
    if draft.get("code_hash") != current_code_hash(ROOT):
        print(f"{feature}: lần nháp {draft.get('run_id')} chạy trên code khác code hiện tại (code_hash): chạy nháp lại")
        return 1
    official = latest(fdir / "run-results", valid_only=True)
    problems = compare(draft, official)
    ref = official["run_id"] if official else "chưa có lần chính thức"
    if official and official.get("code_hash") != draft.get("code_hash"):
        print(f"Lưu ý: code đã đổi sau {ref} (code_hash khác); RTM ghi kết quả cũ là Hết hiệu lực")
    for nodeid, v in sorted(by_test(draft).items()):
        if v["x_of_n"]:
            o = by_test(official).get(nodeid, {}).get("x_of_n") if official else None
            print(f"x/N {nodeid}: nháp {v['x_of_n']}, chính thức {o}")
    if problems:
        print(f"{feature}: lần nháp {draft['run_id']} khác {ref}:")
        for p in problems:
            print(f"  - {p}")
        return 1
    res = draft.get("results", {})
    print(f"{feature}: lần nháp {draft['run_id']} khớp {ref} từng test "
          f"({res.get('passed', 0)} passed, {res.get('failed', 0)} failed)")
    return 0


if __name__ == "__main__":
    from lib import utf8_console
    utf8_console()
    sys.exit(main())
