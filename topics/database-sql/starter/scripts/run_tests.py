#!/usr/bin/env python3
"""One test run of a feature: python scripts/run_tests.py <feature> --official|--draft [--keep]

Exactly one of --official (record in qa-runs/<feature>/run-results/) or --draft (test-results/db-draft/<feature>/).
Before any database work, stop with exit 2 when:
  - --official and a human gate is not filled: Chốt HITL #0 (intake.md), #1 (q-and-a.md), #2 (data-plan.md);
  - --official and a run file is not committed (tests/, scripts/, db/, pyproject.toml, requirements-lock.txt,
    docker-compose.yml, qa-targets.json; test-cases.csv, casebook.md and the three gate files of the feature);
  - --official and the database container does not run the image digest pinned in docker-compose.yml;
  - --official and the load record of a template (test-results/snapshots/<dataset>.json, content baseline) is missing;
  - check_sql.py finds an error; the server is not in qa-targets.json; a template of db/snapshots.json is not loaded.
Then: a fresh copy of every template for this run (qa_run_<run>_<dataset>), baseline of every table (rows + content
hash), pytest on the tests marked @pytest.mark.feature(<feature>) as the test role, baseline again, copies dropped.
Outcome and exit code (lib/record.py): passed 0; failed, incomplete (skipped / xfailed) 1; wrong input or gate 2;
run-error, invalid-dirty-template, invalid-leak 3. Record: run-<UTC>.json (section 5 of the tooling) and run-<UTC>.log."""
import argparse
import json
import os
import platform
import re
import subprocess
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import check_sql  # noqa: E402
from lib import dbutil, env, gates, record  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
RUN_FILES = ["tests", "scripts", "db", "pyproject.toml", "requirements-lock.txt", "docker-compose.yml", "qa-targets.json"]
FEATURE_FILES = ["test-cases.csv", "casebook.md", "data-plan.md", "intake.md", "q-and-a.md"]


def parse_args(argv):
    ap = argparse.ArgumentParser(prog="run_tests.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("feature")
    mode = ap.add_mutually_exclusive_group(required=True)
    mode.add_argument("--official", dest="mode", action="store_const", const="official")
    mode.add_argument("--draft", dest="mode", action="store_const", const="draft")
    ap.add_argument("--keep", action="store_true", help="lần nháp: giữ bản sao của lần chạy để xem (không dùng với --official)")
    a = ap.parse_args(argv)
    if a.keep and a.mode == "official":
        ap.error("--keep chỉ dùng với --draft")
    return a


def pinned_image(root):
    p = Path(root) / "docker-compose.yml"
    m = re.search(r"^\s*image:\s*(\S+@sha256:[0-9a-f]{64})", p.read_text(encoding="utf-8"), re.M) if p.is_file() else None
    return m.group(1) if m else None


def container_image(container):
    """Image of the running database container: id and repo digests (docker CLI, no shell)."""
    try:
        img = subprocess.run(["docker", "inspect", "--format", "{{.Image}}", container], capture_output=True, text=True, timeout=30)
        if img.returncode != 0:
            return {"container": container, "error": img.stderr.strip()[:200]}
        iid = img.stdout.strip()
        dg = subprocess.run(["docker", "image", "inspect", "--format", "{{json .RepoDigests}}", iid], capture_output=True, text=True, timeout=30)
        return {"container": container, "image_id": iid, "repo_digests": json.loads(dg.stdout or "[]") if dg.returncode == 0 else []}
    except (OSError, subprocess.TimeoutExpired, ValueError) as e:
        return {"container": container, "error": str(e)[:200]}


def versions():
    import psycopg
    import pytest
    return {"python": platform.python_version(), "psycopg": psycopg.__version__, "pytest": pytest.__version__}


def snapshot_all(dbs):
    res = {}
    for ds, name in dbs.items():
        with dbutil.connect(name) as c:
            res[ds] = dbutil.snapshot(c)
            c.rollback()
    return res


def load_baselines(datasets, root=ROOT):
    """Content baseline of each template written by db/load_snapshot.py; None when the record is missing."""
    res = {}
    for ds in datasets:
        p = Path(root) / "test-results" / "snapshots" / f"{ds}.json"
        res[ds] = json.loads(p.read_text(encoding="utf-8")).get("baseline") if p.is_file() else None
    return res


def preflight(root, a):
    issues = []
    if not (Path(root) / "qa-runs" / a.feature).is_dir():
        return [f"không có thư mục qa-runs/{a.feature}/"]
    if a.mode == "official":
        issues += gates.gate_issues(root, a.feature)
        files = RUN_FILES + [f"qa-runs/{a.feature}/{f}" for f in FEATURE_FILES]
        issues += [f"chưa commit: {f}" for f in gates.uncommitted(root, files)]
    issues += [f"check_sql: {x}" for x in check_sql.check_tree(root)]
    try:
        env.assert_target(env.get(env.HOST), int(env.get(env.PORT)), root=root)
    except env.TargetError as e:
        issues.append(str(e))
    return issues


def main(argv=None):
    a = parse_args(sys.argv[1:] if argv is None else argv)
    started = datetime.now(timezone.utc)
    rid = record.run_id(started)
    issues = preflight(ROOT, a)
    snapshots = json.loads((ROOT / "db" / "snapshots.json").read_text(encoding="utf-8"))["datasets"]
    image = container_image(env.get(env.CONTAINER))
    pinned = pinned_image(ROOT)
    if a.mode == "official" and not (pinned and any(d.split("@")[-1] == pinned.split("@")[-1] for d in image.get("repo_digests", []))):
        issues.append(f"container {image.get('container')} không chạy ảnh ghim {pinned} ({image.get('error') or image.get('repo_digests')})")
    if not issues:
        try:
            loaded = set(dbutil.list_dbs(""))
        except Exception as e:  # noqa: BLE001 (connection, password, target: all stop the run before it starts)
            issues.append(f"không kết nối được bằng vai test: {str(e).splitlines()[0]}")
            loaded = set()
        issues += [f"chưa nạp {ds}: python db/load_snapshot.py {ds}" for ds in snapshots if loaded and ds not in loaded]
        if a.mode == "official":
            issues += [f"thiếu hồ sơ nạp test-results/snapshots/{ds}.json (baseline nội dung): python db/load_snapshot.py {ds}"
                       for ds, b in load_baselines(snapshots).items() if b is None]
    if issues:
        for i in issues:
            print(f"❌ {i}")
        print(f"run_tests: dừng trước khi chạy ({len(issues)} vấn đề), mã thoát 2")
        return 2

    out = ROOT / ("qa-runs/" + a.feature + "/run-results" if a.mode == "official" else "test-results/db-draft/" + a.feature)
    out.mkdir(parents=True, exist_ok=True)
    stem = rid.lower().replace("-", "_")
    dbs = {ds: f"{dbutil.RUN_PREFIX}{stem[4:]}_{ds}" for ds in snapshots}
    # every database of the server, not only the qa_tmp_ prefix: a test may create one under any name and leave it
    dbs_before = set(dbutil.list_dbs(""))
    report, before, after, leftover, log, made = None, {}, {}, [], "", []
    try:
        for ds, name in dbs.items():
            dbutil.create_db(name, ds)
            made.append(name)
        before = snapshot_all(dbs)
        with dbutil.connect(dbs[next(iter(dbs))]) as c:
            server = dbutil.server_info(c)
            c.rollback()
        with tempfile.TemporaryDirectory() as td:
            res_file = Path(td) / "results.json"
            run_env = {**os.environ, "QA_RESULTS_FILE": str(res_file), "PYTHONDONTWRITEBYTECODE": "1",
                       "PYTHONPATH": os.pathsep.join([str(ROOT / "scripts"), str(ROOT / "db")]),
                       **{f"QA_RUN_DB_{ds.upper()}": n for ds, n in dbs.items()}}
            cmd = [sys.executable, "-m", "pytest", "tests", "--ignore=tests/unit", "--feature", a.feature,
                   "-p", "lib.pytest_record", "-q"]
            p = subprocess.run(cmd, cwd=ROOT, env=run_env, capture_output=True, text=True, encoding="utf-8", errors="replace")
            log = p.stdout + p.stderr
            report = json.loads(res_file.read_text(encoding="utf-8")) if res_file.is_file() else None
            if report is not None and report.get("exitstatus") != p.returncode:
                report["exitstatus_process"] = p.returncode
        after = snapshot_all(dbs)
        leftover = sorted(set(dbutil.list_dbs("")) - dbs_before - set(made))
    except Exception as e:  # noqa: BLE001 (any failure here is a run error, recorded below)
        log += f"\nrun_tests: {type(e).__name__}: {e}\n"
        server = {}
    finally:
        if not a.keep:
            for name in made:
                try:
                    dbutil.drop_db(name)
                except Exception as e:  # noqa: BLE001
                    log += f"\nrun_tests: không xoá được {name}: {e}\n"
    expected = {ds: snapshots[ds]["row_counts"] for ds in dbs}
    result = record.evaluate(report, expected, before, after, leftover, expected_baseline=load_baselines(dbs))
    if report is not None and "exitstatus_process" in report:
        result = {**result, "outcome": "run-error", "valid": False,
                  "reasons": result["reasons"] + [f"pytest thoát {report['exitstatus_process']}, báo cáo ghi {report['exitstatus']}"]}
    if report is None or not before or not after:
        result = {**result, "outcome": "run-error", "valid": False,
                  "reasons": result["reasons"] + ["không có báo cáo pytest hay baseline (xem run-*.log)"]}
    code = record.exit_code(result)
    un = gates.uncommitted(ROOT, RUN_FILES + [f"qa-runs/{a.feature}/{f}" for f in FEATURE_FILES])
    tests = (report or {}).get("tests", [])
    rec = {
        "run_id": rid, "mode": a.mode, "feature": a.feature,
        "started_at": started.isoformat(timespec="seconds"), "finished_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "commit": gates.head(ROOT), "dirty": bool(un), "uncommitted": un[:20], "code_hash": record.code_hash(ROOT),
        "image": {"pinned": pinned, **image}, "server": server, "versions": versions(),
        "datasets": {ds: {"id": snapshots[ds]["id"], "files": [{"name": f["name"], "sha256": f["sha256"]} for f in snapshots[ds]["files"]],
                          "run_db": dbs[ds], "kept": a.keep} for ds in dbs},
        "baseline_before": before, "baseline_after": after, "baseline_diff": result["baseline_diff"],
        "leftover_disposable": leftover,
        "collected": (report or {}).get("collected"), "pytest_exit": (report or {}).get("exitstatus"),
        "results": result["results"], "tests": tests,
        "repeats": [{"nodeid": t["nodeid"], **x} for t in tests for x in t.get("properties", {}).get("x_of_n", [])],
        "outcome": result["outcome"], "valid": result["valid"], "reasons": result["reasons"], "exit_code": code,
    }
    (out / f"{rid}.json").write_text(json.dumps(rec, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")
    (out / f"{rid}.log").write_text(log.replace("\r\n", "\n"), encoding="utf-8", newline="\n")
    r = result["results"]
    reps = ", ".join(f"{x['x']}/{x['n']} {x['what']}" for x in rec["repeats"])
    print(f"{rid} {a.mode} {a.feature}: {result['outcome']} ({'hợp lệ' if result['valid'] else 'không hợp lệ'}); "
          f"{result['total']} test: {r['passed']} passed, {r['failed']} failed, {r['skipped']} skipped, {r['xfailed']} xfailed, "
          f"{r['error']} error{'; ' + reps if reps else ''}; baseline {'= trước' if not result['baseline_diff'] else 'LỆCH'}; "
          f"mã thoát {code}; {out.relative_to(ROOT).as_posix()}/{rid}.json")
    for x in result["reasons"]:
        print(f"  - {x}")
    return code


if __name__ == "__main__":
    from lib import utf8_console
    utf8_console()
    sys.exit(main())
