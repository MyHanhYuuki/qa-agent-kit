"""Lessons of the first project built from the topic (kit sources-core.md section 2.18): one red case per accepted fix of
repro.py, lib/nc.py, check_docs.py rule 7, scope.json without a feature, build_rtm.py, diff_versions.py, the published
cassette and the message of a run without a JSON report."""
import json

import build_rtm
import check_docs
import check_fuzz
import diff_versions
import fakes
import nc
import record
import repro
import report
import run_tests
import scope as scope_mod

DRIVE = "C:"  # machine paths are built at run time: the kit checker flags a literal one
TRIAGE_HEAD = "# T\n\n| Chữ ký | Bản | Loại | Id ca | Lý do | Liên kết |\n|---|---|---|---|---|---|\n"


def two_case_cassette():
    """One signature, two failed cases: 409 first (spec drift), 201 second (the bug)."""
    a = fakes.vcr(case_id="dupSlug", method="POST", uri="http://web/brands", body='{"name": "a"}', code="409")
    b = fakes.vcr(case_id="numName", method="POST", uri="http://web/brands", body='{"name": "0"}', code="201")
    return a + b.split("http_interactions:\n", 1)[1]


def two_case_run(tmp_path, ids_cell):
    fakes.write(tmp_path, "qa-runs/demo/triage.md", TRIAGE_HEAD +
                f"| `ST108 POST /brands` | with-bugs | real-bug | {ids_cell} | 201 trả name kiểu số | BUG-06 |\n")
    rep = tmp_path / "schemathesis-report/demo/with-bugs"
    fakes.write(rep, "junit.xml", fakes.junit(ops=["POST /brands"],
                                              failures={"POST /brands": [("dupSlug", ["ST108"]), ("numName", ["ST108"])]}))
    fakes.write(rep, "vcr-failures.yaml", two_case_cassette())


# ---------- L9B-08: one signature, two kinds of failure ----------
def test_repro_takes_the_case_named_first_in_the_triage_row(tmp_path):
    two_case_run(tmp_path, "numName (201), dupSlug (409)")
    version, case = repro.locate(tmp_path, "demo", "BUG-06")
    assert version == "with-bugs" and case["id"] == "numName" and case["status"] == 201
    assert [c["id"] for c in repro.cases_of(tmp_path, "demo", "BUG-06")[1]] == ["numName", "dupSlug"]


def test_repro_case_option_overrides_and_stale_ids_keep_junit_order(tmp_path):
    two_case_run(tmp_path, "OLDID1")
    _, cases = repro.cases_of(tmp_path, "demo", "BUG-06")
    assert [c["id"] for c in cases] == ["dupSlug", "numName"]
    _, case = repro.locate(tmp_path, "demo", "BUG-06", prefer="numName")
    assert case["id"] == "numName"


# ---------- L9B-09: machine path of the Hypothesis "Explanation:" block ----------
def test_falsifying_cuts_the_explanation_block():
    out = "\n".join([
        "E   Falsifying example: test_pr2(",
        "E       brand=None,",
        "E       page=1,",
        "E   )",
        "E   Explanation:",
        "E       These lines were always and only run by failing examples:",
        "E           " + DRIVE + "\\Users\\someone\\proj\\tests\\properties\\demo\\test_pr2_sort.py:16",
        "rest of the report"])
    got = nc.falsifying(out)
    assert "brand=None" in got and "page=1" in got
    assert "Explanation" not in got and "Users" not in got and "test_pr2_sort.py" not in got


def test_check_docs_rule_7_reads_json_escaped_paths(tmp_path):
    from test_checkers import project
    p = project(tmp_path)
    fakes.write(p, "qa-runs/demo/notes.json", json.dumps({"shrunk": DRIVE + "\\Users\\someone\\proj\\t.py:16"}))
    errors = check_docs.check(p)[0]
    assert any(e.startswith("7 qa-runs/demo/notes.json") for e in errors), errors


# ---------- L9B-04: a project with no feature yet ----------
def test_scope_without_feature_is_valid_and_a_feature_folder_needs_its_entry(tmp_path):
    assert scope_mod.validate({"features": {}}) == []
    assert scope_mod.validate({"features": []}) != []
    fakes.write(tmp_path, "fuzz/scope.json", json.dumps({"features": {}}))
    fakes.write(tmp_path, "fuzz/hooks.py", "@schemathesis.auth(refresh_interval=240)\n")
    errors = check_fuzz.static(tmp_path)[0]
    assert not any(e.startswith("CF-1") for e in errors), errors
    fakes.write(tmp_path, "qa-runs/demo/test-cases.csv", "tc_id\n")
    errors = check_fuzz.static(tmp_path)[0]
    assert any(e.startswith("CF-1") and "demo" in e for e in errors), errors


# ---------- L9B-07: an AC with an open bug is not "Đạt"; a bug with an AC goes to that AC only ----------
def rtm_rows(tmp_path, bugs):
    from test_checkers import HEADER
    from test_records import run
    fakes.write(tmp_path, "qa-runs/demo/requirement/requirement.md", "# R\n\n- **AC-1**: x\n- **AC-5**: y\n- **AC-6**: z\n")
    fakes.write(tmp_path, "qa-runs/demo/test-cases.csv", "\n".join([
        HEADER, "TC-004,VP-01,Fuzz,,,,,high,fuzz,Fuzz,automatable,AC-1;AC-5,,approved,,,fuzz,with-bugs,FR-01",
        "TC-006,VP-01,Fuzz,,,,,high,fuzz,Fuzz,automatable,AC-6,,approved,,,fuzz,with-bugs,FR-01"]) + "\n")
    fakes.write(tmp_path, "qa-runs/demo/defects.md", "# D\n\n| Bug | TC | Trạng thái | AC | Mức độ |\n|---|---|---|---|---|\n"
                + "".join(f"| {b} |\n" for b in bugs))
    r = run(code_hash=record.code_hash(tmp_path), tests=[
        {"part": "fuzz", "version": "with-bugs", "nodeid": "st::with-bugs", "tc": ["TC-004", "TC-006"], "outcome": "passed"}])
    fakes.write(tmp_path, "qa-runs/demo/run-results/run-20261225T010000Z.json", json.dumps(r))
    build_rtm.build(tmp_path, "demo")
    text = (tmp_path / "qa-runs/demo/rtm.md").read_text(encoding="utf-8")
    return {ln.split("|")[1].strip(): ln for ln in text.splitlines() if ln.startswith("| AC-")}


def test_rtm_open_bug_changes_the_ac_verdict_and_stays_on_its_ac(tmp_path):
    rows = rtm_rows(tmp_path, ["BUG-01 | TC-004 | Mở | AC-1 | Medium", "BUG-08 | TC-004 | Mở | AC-5 | Critical (P1)",
                               "BUG-09 | TC-006 | Closed | AC-6 | High"])
    assert "Đạt, có bug mở" in rows["AC-1"] and "BUG-01" in rows["AC-1"] and "BUG-08" not in rows["AC-1"]
    assert "Không đạt" in rows["AC-5"] and "BUG-08" in rows["AC-5"] and "BUG-01" not in rows["AC-5"]
    assert "| Đạt |" in rows["AC-6"] and "BUG-09 (Closed)" in rows["AC-6"]


# ---------- L9B-10: signatures outside the shared operations ----------
def test_diff_versions_lists_stateful_and_methods_outside_the_spec():
    base = {("ST101", "Stateful tests"), ("ST204", "TRACE /brands"), ("ST204", "TRACE /x")}
    other = {("ST101", "Stateful tests"), ("ST204", "TRACE /brands")}
    acc = {"GET /brands": 3}
    cat = diff_versions.classify(base, other, acc, acc, ["GET /brands"])
    assert cat[("ST101", "Stateful tests")] == "cả hai"
    assert cat[("ST204", "TRACE /brands")] == "cả hai"
    assert cat[("ST204", "TRACE /x")] == "không so được"


# ---------- L9B-12: the published cassette holds no HTML debug page of the system under test ----------
def html_cassette():
    page = "<!DOCTYPE html><html><body>" + "class ProductController { function showRelated() {} } " * 200 + "</body></html>"
    return fakes.vcr(case_id="XbWdFI", code="500").replace('      string: "{}"', "      string: " + json.dumps(page))


def test_published_cassette_drops_html_bodies_and_cf12_finds_them(tmp_path):
    st = tmp_path / "st"
    fakes.write(st, "json-20261225T000000Z.json", json.dumps(fakes.st_report()))
    fakes.write(st, "junit-20261225T000000Z.xml", fakes.junit())
    fakes.write(st, "vcr-20261225T000000Z.yaml", html_cassette())
    assert run_tests.stage_reports(st, tmp_path / "publish", "run-x") == []
    out = (tmp_path / "publish/vcr-failures.yaml").read_text(encoding="utf-8")
    assert "ProductController" not in out and "XbWdFI" in out and "code: '500'" in out
    assert repro.find_case(out, "XbWdFI")["status"] == 500
    fakes.write(tmp_path, "schemathesis-report/demo/with-bugs/vcr-failures.yaml", html_cassette())
    fakes.write(tmp_path, "fuzz/scope.json", json.dumps({"features": {}}))
    assert any(e.startswith("CF-12") for e in check_fuzz.static(tmp_path)[0])


def test_strip_tool_cleans_a_published_cassette_and_lives_outside_the_code_hash(tmp_path):
    import importlib.util
    from pathlib import Path
    path = Path(__file__).resolve().parents[2] / "tools" / "strip_debug_pages.py"
    spec = importlib.util.spec_from_file_location("strip_debug_pages", path)
    tool = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(tool)
    f = fakes.write(tmp_path, "schemathesis-report/demo/with-bugs/vcr-failures.yaml", html_cassette())
    fakes.write(tmp_path, "fuzz/scope.json", json.dumps({"features": {}}))
    assert tool.main([], root=tmp_path) == 0
    assert "ProductController" not in f.read_text(encoding="utf-8")
    assert not any(e.startswith("CF-12") for e in check_fuzz.static(tmp_path)[0])
    fakes.write(tmp_path, "tools/strip_debug_pages.py", "x = 1\n")
    assert not any("tools" in x.relative_to(tmp_path).parts for x in record.code_files(tmp_path))


# ---------- L9B-13: a run without a JSON report shows why ----------
def test_missing_report_message_carries_the_head_of_stderr(tmp_path):
    fakes.write(tmp_path, "stderr.txt", "Traceback (most recent call last):\nPermissionError: [Errno 13] Permission "
                f"denied: '/work/test-results/x/json-1.json'\ntoken {fakes.jwt()}\n")
    try:
        report.load_run_dir(tmp_path)
    except report.ReportError as e:
        msg = str(e)
    else:
        raise AssertionError("no ReportError")
    assert "Permission denied" in msg and "eyJ" not in msg


def test_schemathesis_container_runs_with_the_uid_of_the_host(tmp_path, monkeypatch):
    # L9B-13: the pinned image runs as its own non-root user; on a Linux host it could not write the report folder made
    # by run_tests.py, and the host could not redact files the container made. --user uid:gid of the host fixes both;
    # Windows has no uid (Docker Desktop bind mounts are permissive), so nothing is added there.
    import sut
    monkeypatch.setattr(sut.os, "getuid", lambda: 1001, raising=False)
    monkeypatch.setattr(sut.os, "getgid", lambda: 121, raising=False)
    assert sut.user_args() == ["--user", "1001:121"]
    seen = []

    class R:
        returncode, stdout, stderr = 0, "", ""

    monkeypatch.setattr(sut, "_run", lambda cmd, timeout=None: seen.append(cmd) or R())
    monkeypatch.setattr(sut.time, "sleep", lambda s: None)
    monkeypatch.setattr(sut.sources, "image", lambda name, root: "img@sha256:" + "0" * 64)
    spec = fakes.write(tmp_path, "sut/downloads/with-bugs.json", "{}")
    sut.run_schemathesis("with-bugs", spec, tmp_path / "test-results/x/st", ["--seed", "1"], root=tmp_path)
    cmd = next(c for c in seen if "run" in c)
    assert cmd[cmd.index("--user") + 1] == "1001:121" and cmd.index("--user") < cmd.index("img@sha256:" + "0" * 64)
    seen.clear()
    sut.start_proxy("with-bugs", tmp_path / "tests/negative-controls/demo/nc2_proxy.py", {"X": "1"}, root=tmp_path)
    assert "--user" in next(c for c in seen if "run" in c)
    monkeypatch.setattr(sut.os, "getuid", lambda: 0, raising=False)
    assert sut.user_args() == []  # root: the CI recipe proven on the runner keeps the image's own user
    monkeypatch.delattr(sut.os, "getuid", raising=False)
    assert sut.user_args() == []
