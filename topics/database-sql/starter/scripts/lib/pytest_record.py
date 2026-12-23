"""pytest plugin loaded by run_tests.py (-p lib.pytest_record): writes every collected test, its markers, the outcome of
each phase and the properties recorded by the fixtures to the JSON file named by QA_RESULTS_FILE. Kept out of tests/ so
a test file cannot change how results are recorded.

Outcome of a test: error (setup or teardown failed), failed, xpassed, xfailed, skipped, passed. A failed test also gets
where (path:line of the frame of the test file, the place in the test, not in a helper of lib/), exc (exception type)
and crash (first line of the exception message): scripts/compare_draft.py compares them.

A test whose record holds a negative control with repaired > 0 (the data of the run violates the invariant, neg fixture
with repair=) fails in its call phase even when the test caught InvariantViolated or skipped afterwards (RD-01).

Properties (negative_control, x_of_n) come only from the fixtures of tests/conftest.py through add(); values a test
writes with record_property are not counted (their keys are listed under ignored_properties). At collection the plugin
checks that every framework fixture used by a test (sqlguard.FRAMEWORK_FIXTURES) is the one of tests/conftest.py and
that no other conftest.py is loaded; a finding goes to framework_violations and makes the run a run-error."""
import inspect
import json
import os
from pathlib import Path

import pytest

from lib.sqlguard import FRAMEWORK_FIXTURES

_items = {}
_phases = {}
_props = {}
_violations = []
_collected = 0


def add(nodeid, key, value):
    """Record a property of a test; called by the fixtures of tests/conftest.py only (check_sql.py rule SQL-7)."""
    _props.setdefault(nodeid, {}).setdefault(key, []).append(value)


def _marks(item, name):
    return [str(a) for m in item.iter_markers(name) for a in m.args]


def _same(a, b):
    try:
        return Path(a).resolve() == Path(b).resolve()
    except (OSError, TypeError):
        return False


def framework_violations(session):
    """Framework fixtures defined outside tests/conftest.py, and conftest.py files other than it."""
    conftest = Path(str(session.config.rootpath)) / "tests" / "conftest.py"
    found = []
    for p in session.config.pluginmanager.get_plugins():
        f = getattr(p, "__file__", None)
        if f and Path(f).name == "conftest.py" and not _same(f, conftest) and "unit" not in Path(f).parts:
            found.append(f"conftest.py khác tests/conftest.py: {Path(f).as_posix()}")
    for it in session.items:
        info = getattr(it, "_fixtureinfo", None)
        for name in FRAMEWORK_FIXTURES:
            defs = info.name2fixturedefs.get(name) if info is not None else None
            if not defs:
                continue
            try:
                src = inspect.getsourcefile(defs[-1].func)
            except TypeError:
                src = None
            if not _same(src, conftest):
                found.append(f"{it.nodeid}: fixture {name} định nghĩa ngoài tests/conftest.py ({src})")
    return sorted(set(found))


def pytest_collection_finish(session):
    global _collected
    _collected = len(session.items)
    _violations[:] = framework_violations(session)
    for it in session.items:
        _items[it.nodeid] = {"nodeid": it.nodeid, "tc": _marks(it, "tc"), "invariant": _marks(it, "invariant"),
                             "sut": _marks(it, "sut"), "feature": _marks(it, "feature")}


def violated(nodeid):
    """Negative controls of the test run on repaired data that found violations: [(invariant, rows)]."""
    recs = _props.get(nodeid, {}).get("negative_control", [])
    return [(r.get("invariant"), r.get("repaired")) for r in recs
            if isinstance(r, dict) and "repaired" in r and r.get("repaired") != 0]


@pytest.hookimpl(wrapper=True)
def pytest_runtest_makereport(item, call):
    report = yield
    found = violated(item.nodeid) if call.when == "call" else []
    if found and not report.failed:
        what = "; ".join(f"{inv}: {n} row(s)" for inv, n in found)
        report.outcome = "failed"
        report.longrepr = (f"{_norm(item.location[0])}:{item.location[1] + 1}: InvariantViolated\n"
                           f"InvariantViolated: violation query returns rows on the data of the run ({what}); the "
                           "negative control ran on repaired data and the test went on (exception caught or skipped)")
        if hasattr(report, "wasxfail"):
            del report.wasxfail
    return report


def _norm(path):
    return str(path or "").replace("\\", "/")


def failure(report):
    """(where, exc, crash) of a failed phase: frame of the test file, exception type, first line of the message."""
    test_file = _norm(report.location[0]) if report.location else ""
    lr = report.longrepr
    entries = getattr(getattr(lr, "reprtraceback", None), "reprentries", None) or []
    where = None
    for e in entries:
        loc = getattr(e, "reprfileloc", None)
        if loc is not None and _norm(loc.path) == test_file:
            where = f"{test_file}:{loc.lineno}"
            break
    crash = getattr(lr, "reprcrash", None)
    message = crash.message if crash is not None else str(lr or "")
    lines = message.strip().splitlines() or [""]
    first = lines[0]
    if crash is None and len(lines) > 1 and lines[0].endswith(": InvariantViolated"):
        where, first = where or lines[0].rsplit(": ", 1)[0], lines[1]
    if where is None and crash is not None:
        where = f"{_norm(crash.path)}:{crash.lineno}"
    exc = first.split(":", 1)[0].strip().rsplit(".", 1)[-1] if ":" in first else first.strip().rsplit(".", 1)[-1]
    return _norm(where) or None, exc[:100], first[:300]


def pytest_runtest_logreport(report):
    p = _phases.setdefault(report.nodeid, {"phases": {}, "ignored": set(), "duration": 0.0, "message": None})
    state = report.outcome
    if hasattr(report, "wasxfail"):
        state = "xfailed" if report.skipped else "xpassed"
    p["phases"][report.when] = state
    p["duration"] += report.duration
    p["ignored"].update(k for k, _ in report.user_properties)
    if report.failed and p["message"] is None:
        p["message"] = (report.longreprtext or "").strip().splitlines()[-1][:300] if report.longreprtext else None
        p["where"], p["exc"], p["crash"] = failure(report)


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
                      "duration_s": round(ph["duration"], 3), "properties": _props.get(nodeid, {}),
                      "ignored_properties": sorted(ph["ignored"]), "message": ph["message"],
                      "where": ph.get("where"), "exc": ph.get("exc"), "crash": ph.get("crash")})
    data = {"collected": _collected, "exitstatus": int(exitstatus), "tests": tests,
            "framework_violations": list(_violations)}
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
