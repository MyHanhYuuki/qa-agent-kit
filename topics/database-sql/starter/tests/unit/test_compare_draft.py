"""Red cases of scripts/compare_draft.py (FG-61): CI accepts a failing draft only when it reproduces the official run."""
import pytest

import compare_draft


def run(outcome="failed", valid=True, tests=None, mode="official"):
    return {"run_id": "run-x", "mode": mode, "outcome": outcome, "valid": valid, "reasons": [], "code_hash": "h",
            "tests": tests if tests is not None else [
                {"nodeid": "t::a", "outcome": "passed",
                 "properties": {"negative_control": [{"invariant": "INV-02", "query_sha256": "q2"}]}},
                {"nodeid": "t::b", "outcome": "failed", "properties": {},
                 "message": "tests\\test_x.py:10: AssertionError", "where": "tests\\test_x.py:10", "exc": "AssertionError",
                 "crash": "AssertionError: assert 1 == 2"},
            ]}


def test_same_tests_same_outcomes_is_accepted():
    assert compare_draft.compare(run(mode="draft"), run()) == []


def test_invalid_draft_is_refused_even_when_tests_match():
    for outcome in ("run-error", "invalid-leak", "invalid-dirty-template"):
        assert compare_draft.compare(run(outcome=outcome, valid=False, mode="draft"), run())


def test_a_new_failure_is_refused():
    d = run(mode="draft")
    d["tests"][0]["outcome"] = "failed"
    assert any("t::a" in p for p in compare_draft.compare(d, run()))


def test_a_test_that_now_passes_is_refused():
    d = run(mode="draft")
    d["tests"][1]["outcome"] = "passed"
    assert any("t::b" in p for p in compare_draft.compare(d, run()))


def test_a_failure_at_another_place_is_refused():
    d = run(mode="draft")
    d["tests"][1].update(where="tests/test_x.py:30", exc="InvariantViolated")
    assert any("t::b" in p for p in compare_draft.compare(d, run()))


def test_the_same_failure_on_another_os_is_accepted():
    d = run(mode="draft")
    d["tests"][1].update(message="tests/test_x.py:10: AssertionError", where="tests/test_x.py:10")
    assert compare_draft.compare(d, run()) == []


def test_fg61_failed_test_without_where_is_refused():
    # RD-04: the message alone is the innermost frame; a record of an older starter cannot prove the same place
    d, o = run(mode="draft"), run()
    for r in (d, o):
        del r["tests"][1]["where"]
    assert any("t::b" in p for p in compare_draft.compare(d, o))


def test_a_missing_or_extra_test_is_refused():
    d = run(mode="draft")
    d["tests"] = d["tests"][:1] + [{"nodeid": "t::c", "outcome": "passed", "properties": {}}]
    problems = compare_draft.compare(d, run())
    assert any("t::b" in p for p in problems) and any("t::c" in p for p in problems)


def test_a_lost_negative_control_is_refused():
    d = run(mode="draft")
    d["tests"][0]["properties"] = {}
    assert any("INV-02" in p for p in compare_draft.compare(d, run()))


def test_without_official_run_the_draft_must_pass():
    assert compare_draft.compare(run(mode="draft"), None)
    assert compare_draft.compare(run(outcome="passed", mode="draft",
                                     tests=[{"nodeid": "t::a", "outcome": "passed", "properties": {}}]), None) == []


def test_a_changed_negative_control_query_is_refused():
    d = run(mode="draft")
    d["tests"][0]["properties"]["negative_control"][0]["query_sha256"] = "other"
    assert any("INV-02" in p for p in compare_draft.compare(d, run()))


def test_main_exit_codes(tmp_path, monkeypatch):
    import json
    monkeypatch.setattr(compare_draft, "ROOT", tmp_path)
    monkeypatch.setattr(compare_draft, "current_code_hash", lambda root: "h")
    assert compare_draft.main([]) == 2
    assert compare_draft.main(["f"]) == 2  # no qa-runs/f
    (tmp_path / "qa-runs" / "f" / "run-results").mkdir(parents=True)
    assert compare_draft.main(["f"]) == 2  # no draft
    drafts = tmp_path / "test-results" / "db-draft" / "f"
    drafts.mkdir(parents=True)
    (tmp_path / "qa-runs" / "f" / "run-results" / "run-1.json").write_text(json.dumps(run()), encoding="utf-8")
    (drafts / "run-2.json").write_text(json.dumps(run(mode="draft")), encoding="utf-8")
    assert compare_draft.main(["f"]) == 0
    bad = run(mode="draft")
    bad["tests"][0]["outcome"] = "failed"
    (drafts / "run-3.json").write_text(json.dumps(bad), encoding="utf-8")
    assert compare_draft.main(["f"]) == 1


def test_latest_skips_invalid_and_draft_runs(tmp_path):
    import json
    for name, r in (("run-1.json", run()), ("run-2.json", run(outcome="invalid-leak", valid=False)),
                    ("run-3.json", run(mode="draft"))):
        r["run_id"] = name
        (tmp_path / name).write_text(json.dumps(r), encoding="utf-8")
    assert compare_draft.latest(tmp_path, valid_only=True)["run_id"] == "run-1.json"
    assert compare_draft.latest(tmp_path)["run_id"] == "run-3.json"


def test_fg61_draft_older_than_the_official_run_is_refused():
    # a stale draft left in test-results/ must not stand for the code of today (local runs; CI starts empty)
    d, o = run(mode="draft"), run()
    d["run_id"], o["run_id"] = "run-20261223T080000Z", "run-20261223T090000Z"
    assert any("cũ hơn" in p for p in compare_draft.compare(d, o))
    d["run_id"] = "run-20261223T100000Z"
    assert compare_draft.compare(d, o) == []


def test_fg61_official_run_of_older_code_is_named_in_the_output(tmp_path, monkeypatch, capsys):
    import json
    monkeypatch.setattr(compare_draft, "ROOT", tmp_path)
    monkeypatch.setattr(compare_draft, "current_code_hash", lambda root: "other")
    (tmp_path / "qa-runs" / "f" / "run-results").mkdir(parents=True)
    drafts = tmp_path / "test-results" / "db-draft" / "f"
    drafts.mkdir(parents=True)
    o, d = run(), run(mode="draft")
    o["run_id"], d["run_id"], d["code_hash"] = "run-1", "run-2", "other"
    (tmp_path / "qa-runs" / "f" / "run-results" / "run-1.json").write_text(json.dumps(o), encoding="utf-8")
    (drafts / "run-2.json").write_text(json.dumps(d), encoding="utf-8")
    assert compare_draft.main(["f"]) == 0
    assert "Hết hiệu lực" in capsys.readouterr().out


# FG-61 (RD-04): "the same place" is the frame of the test file and the exception type recorded by lib/pytest_record.py,
# plus the size of the violation: the innermost frame (a helper of lib/) is the same for every invariant.
def _failed(where="tests/test_x.py:12", exc="InvariantViolated", crash="INV-01: violation query returns 5 row(s)",
            recs=None):
    return {"nodeid": "t::v", "outcome": "failed", "message": "scripts\\lib\\sqlguard.py:118: InvariantViolated",
            "where": where, "exc": exc, "crash": crash, "properties": {"negative_control": recs or []}}


def _pair(**draft):
    o = run(tests=[_failed()])
    d = run(mode="draft", tests=[_failed(**draft)])
    return compare_draft.compare(d, o)


def test_fg61_control_same_test_frame_exception_and_count_is_accepted():
    assert _pair() == []
    assert _pair(where="tests\\test_x.py:12") == []


@pytest.mark.parametrize("draft", [
    {"where": "tests/test_x.py:20"},
    {"exc": "GuardError"},
    {"crash": "INV-01: violation query returns 500 row(s)"},
    {"crash": "INV-02: violation query returns 5 row(s)"},
])
def test_fg61_same_helper_line_but_another_failure_is_refused(draft):
    assert any("t::v" in p for p in _pair(**draft))


def test_fg61_other_count_of_a_repaired_control_is_refused():
    rec = {"invariant": "INV-01", "query_sha256": "q", "before": 5, "broken": 1, "after": 0, "repaired": 5, "repair_rows": 5}
    o = run(tests=[_failed(recs=[rec])])
    d = run(mode="draft", tests=[_failed(recs=[dict(rec, before=7, repaired=7, repair_rows=7)])])
    assert any("t::v" in p for p in compare_draft.compare(d, o))
    assert compare_draft.compare(run(mode="draft", tests=[_failed(recs=[dict(rec)])]), o) == []


# FG-61 (RD-05): the draft is the newest file and was run on the code of today; no fallback to an older draft.
def _setup(tmp_path, monkeypatch):
    import json
    monkeypatch.setattr(compare_draft, "ROOT", tmp_path)
    monkeypatch.setattr(compare_draft, "current_code_hash", lambda root: "h")
    (tmp_path / "qa-runs" / "f" / "run-results").mkdir(parents=True)
    o = run()
    o["run_id"] = "run-20261223T000000Z"
    (tmp_path / "qa-runs" / "f" / "run-results" / "run-20261223T000000Z.json").write_text(json.dumps(o), encoding="utf-8")
    drafts = tmp_path / "test-results" / "db-draft" / "f"
    drafts.mkdir(parents=True)
    d = run(mode="draft")
    d["run_id"] = "run-20261223T010000Z"
    (drafts / "run-20261223T010000Z.json").write_text(json.dumps(d), encoding="utf-8")
    return drafts, d


def test_fg61_corrupt_newest_draft_is_refused_not_skipped(tmp_path, monkeypatch):
    drafts, _ = _setup(tmp_path, monkeypatch)
    assert compare_draft.main(["f"]) == 0
    (drafts / "run-20261224T000000Z.json").write_text("{ truncated", encoding="utf-8")
    assert compare_draft.main(["f"]) == 1


def test_fg61_draft_of_other_code_is_refused(tmp_path, monkeypatch):
    _setup(tmp_path, monkeypatch)
    monkeypatch.setattr(compare_draft, "current_code_hash", lambda root: "changed")
    assert compare_draft.main(["f"]) == 1
