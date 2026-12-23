"""pytest plugin loaded by run_tests.py (-p lib.pytest_record): writes every collected test, its markers, the outcome of
each phase and its recorded properties to the JSON file named by QA_RESULTS_FILE. Kept out of tests/ so a test file
cannot change how results are recorded.

Outcome of a test: error (setup or teardown failed), failed, xpassed, xfailed, skipped, passed."""
import json
import os

_items = {}
_phases = {}
_collected = 0


def _marks(item, name):
    return [str(a) for m in item.iter_markers(name) for a in m.args]


def pytest_collection_finish(session):
    global _collected
    _collected = len(session.items)
    for it in session.items:
        _items[it.nodeid] = {"nodeid": it.nodeid, "tc": _marks(it, "tc"), "invariant": _marks(it, "invariant"),
                             "sut": _marks(it, "sut"), "feature": _marks(it, "feature")}


def pytest_runtest_logreport(report):
    p = _phases.setdefault(report.nodeid, {"phases": {}, "properties": {}, "duration": 0.0, "message": None})
    state = report.outcome
    if hasattr(report, "wasxfail"):
        state = "xfailed" if report.skipped else "xpassed"
    p["phases"][report.when] = state
    p["duration"] += report.duration
    # every phase report carries the whole list recorded so far: keep the latest one, do not add them up
    props = {}
    for k, v in report.user_properties:
        props.setdefault(k, []).append(v)
    p["properties"] = props
    if report.failed and p["message"] is None:
        p["message"] = (report.longreprtext or "").strip().splitlines()[-1][:300] if report.longreprtext else None


def _outcome(phases):
    if phases.get("setup") == "failed" or phases.get("teardown") == "failed":
        return "error"
    for state in ("failed", "xpassed", "xfailed"):
        if state in phases.values():
            return state
    if "skipped" in phases.values():
        return "skipped"
    return "passed" if phases.get("call") == "passed" else "error"


def pytest_sessionfinish(session, exitstatus):
    path = os.environ.get("QA_RESULTS_FILE")
    if not path:
        return
    tests = []
    for nodeid, meta in _items.items():
        if nodeid not in _phases:
            continue  # collected but never reported (deselected by -k, or the run stopped): collected != reported
        ph = _phases[nodeid]
        tests.append({**meta, "outcome": _outcome(ph["phases"]), "phases": ph["phases"],
                      "duration_s": round(ph["duration"], 3), "properties": ph["properties"], "message": ph["message"]})
    data = {"collected": _collected, "exitstatus": int(exitstatus), "tests": tests}
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
