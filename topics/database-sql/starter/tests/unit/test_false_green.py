"""False-green list: every way a run could report a pass wrongly, one red test each (written before the code).

Ids FG-nn are local to the unit tests; tooling-database-sql.md section 4 lists them. Cases that need a real database are
in test_guards_db.py (FG-30 onwards)."""
from pathlib import Path

import pytest
from fakes import TS, FakeConn

import build_rtm
from lib import dbutil, sqlguard
from lib.record import evaluate, exit_code

ROWS = {"public.rental": {"rows": 3, "hash": "a"}}
EXPECTED = {"pagila": {"public.rental": 3}}


def report(tests, collected=None, exitstatus=0):
    return {"collected": len(tests) if collected is None else collected, "exitstatus": exitstatus, "tests": tests}


def t(outcome, nodeid="tests/test_x.py::test_a", tc=("TC-001",), **extra):
    return {"nodeid": nodeid, "tc": list(tc), "invariant": [], "outcome": outcome, "properties": {}, **extra}


def run(rep, before=None, after=None, expected=None, leftover=()):
    return evaluate(rep, expected_counts=EXPECTED if expected is None else expected,
                    baseline_before={"pagila": ROWS if before is None else before},
                    baseline_after={"pagila": ROWS if after is None else after},
                    leftover_dbs=list(leftover))


# Controls: the green cases. Every FG case below must not come out as "passed".
def test_control_all_passed_clean_baseline_is_pass():
    r = run(report([t("passed")]))
    assert (r["outcome"], r["valid"], exit_code(r)) == ("passed", True, 0)


def test_control_real_failure_is_failed_and_valid():
    r = run(report([t("failed")], exitstatus=1))
    assert (r["outcome"], r["valid"], exit_code(r)) == ("failed", True, 1)


def test_fg01_no_test_collected_is_run_error():
    r = run(report([], exitstatus=5))
    assert r["outcome"] == "run-error" and not r["valid"]
    assert run(report([], exitstatus=0))["outcome"] == "run-error"


def test_fg02_pytest_interrupted_or_usage_error_is_run_error():
    for status in (2, 3, 4):
        assert run(report([t("passed")], exitstatus=status))["outcome"] == "run-error"


def test_fg03_nonzero_exit_with_every_test_passed_is_run_error():
    assert run(report([t("passed")], exitstatus=1))["outcome"] == "run-error"


def test_fg04_collected_more_tests_than_reported_is_run_error():
    assert run(report([t("passed")], collected=2))["outcome"] == "run-error"


def test_fg05_skipped_test_is_not_a_pass():
    r = run(report([t("passed"), t("skipped", nodeid="tests/test_x.py::test_b", tc=("TC-002",))]))
    assert r["outcome"] == "incomplete" and exit_code(r) == 1


def test_fg06_xfailed_and_xpassed_are_not_a_pass():
    assert run(report([t("xfailed")]))["outcome"] == "incomplete"
    assert run(report([t("xpassed")], exitstatus=1))["outcome"] == "failed"


def test_fg07_error_in_setup_or_teardown_is_run_error_even_when_the_call_passed():
    r = run(report([t("error", phases={"setup": "passed", "call": "passed", "teardown": "failed"})], exitstatus=1))
    assert r["outcome"] == "run-error" and exit_code(r) == 3


def test_fg08_row_count_after_differs_from_before_invalidates_the_run():
    r = run(report([t("passed")]), after={"public.rental": {"rows": 4, "hash": "b"}})
    assert (r["outcome"], r["valid"], exit_code(r)) == ("invalid-leak", False, 3)
    assert "public.rental" in r["baseline_diff"]["pagila"]


def test_fg09_same_row_count_but_changed_content_invalidates_the_run():
    r = run(report([t("passed")]), after={"public.rental": {"rows": 3, "hash": "changed"}})
    assert r["outcome"] == "invalid-leak"


def test_fg10_table_left_in_another_schema_invalidates_the_run():
    r = run(report([t("passed")]), after={**ROWS, "mine.t": {"rows": 0, "hash": "x"}})
    assert r["outcome"] == "invalid-leak"


def test_fg11_dirty_template_invalidates_the_run():
    r = run(report([t("passed")]), before={"public.rental": {"rows": 5, "hash": "a"}},
            after={"public.rental": {"rows": 5, "hash": "a"}})
    assert r["outcome"] == "invalid-dirty-template" and not r["valid"]


def test_fg12_disposable_database_left_behind_invalidates_the_run():
    assert run(report([t("passed")]), leftover=["qa_tmp_ab12"])["outcome"] == "invalid-leak"


def test_fg13_test_without_tc_id_is_run_error():
    assert run(report([t("passed", tc=())]))["outcome"] == "run-error"


def test_fg14_sequences_are_not_part_of_the_baseline():
    # nextval is not rolled back: comparing sequences would turn every insert test red, so only tables are counted
    assert set(dbutil.BASELINE_RELKINDS) == {"r", "p"}


def test_fg15_fixture_refuses_a_connection_without_outer_transaction():
    # psycopg: conn.transaction() without an outer transaction COMMITS at block exit
    with pytest.raises(sqlguard.GuardError, match="outer transaction"):
        sqlguard.begin_outer_tx(FakeConn(status=TS.IDLE), probe=False)


def test_fg16_outer_transaction_replaced_inside_the_test_is_caught():
    conn = FakeConn(xids=(100, 101))
    xid = sqlguard.begin_outer_tx(conn)
    with pytest.raises(sqlguard.GuardError, match="commit"):
        sqlguard.check_outer_tx(conn, xid)


def test_fg17_outer_transaction_ended_inside_the_test_is_caught():
    conn = FakeConn()
    xid = sqlguard.begin_outer_tx(conn)
    conn.info.transaction_status = TS.IDLE
    with pytest.raises(sqlguard.GuardError):
        sqlguard.check_outer_tx(conn, xid)


def test_fg18_superuser_or_postgres_connection_is_refused():
    with pytest.raises(sqlguard.GuardError, match="superuser"):
        sqlguard.check_role(FakeConn(superuser="on"))
    with pytest.raises(sqlguard.GuardError):
        sqlguard.check_role(FakeConn(user="postgres"))
    sqlguard.check_role(FakeConn())


@pytest.mark.parametrize("value", ['""', "''", "pg_catalog", '"$user"'])
def test_fg19_search_path_without_public_is_refused(value):
    with pytest.raises(sqlguard.GuardError, match="search_path"):
        sqlguard.check_search_path(value)


def test_fg19_control_search_path_with_public_is_accepted():
    sqlguard.check_search_path('"$user", public')


def test_fg20_oracle_equal_to_the_sql_under_test_is_refused():
    q = sqlguard.Queries(sut_objects=[])
    q.sut(FakeConn(), "SELECT x FROM t WHERE id = %s", (1,))
    with pytest.raises(sqlguard.OracleReuseError):
        q.oracle(FakeConn(), "select x\n  from t where id = %s", (1,))


@pytest.mark.parametrize("oracle_sql", ["select * from public.film_in_stock(1, 1)", "select FILM_IN_STOCK(1,1)"])
def test_fg21_oracle_calling_the_object_under_test_is_refused(oracle_sql):
    q = sqlguard.Queries(sut_objects=["public.film_in_stock"])
    with pytest.raises(sqlguard.OracleReuseError):
        q.oracle(FakeConn(), oracle_sql)


def test_fg22_negative_control_that_stays_green_fails():
    conn = FakeConn(answers=[("select bad", [])])
    with pytest.raises(sqlguard.NegativeControlNotRed):
        sqlguard.negative_control(conn, "select bad", (), "update t set q = 2", ())


def test_fg23_negative_control_without_outer_transaction_is_refused():
    conn = FakeConn(status=TS.IDLE, answers=[("select bad", [(7,)])])
    with pytest.raises(sqlguard.GuardError, match="outer transaction"):
        sqlguard.negative_control(conn, "select bad", (), "update t set q = 2", ())


def test_fg23_control_negative_control_red_and_rolled_back():
    conn = FakeConn(answers=[("select bad", [(7,)])])
    rows = sqlguard.negative_control(conn, "select bad", (), "update t set q = 2", ())
    assert rows == [(7,)]
    assert conn.log[0] == "savepoint" and conn.log[-1] == "rollback to savepoint"


# RTM: a result counts only from a valid official run of the current code.
def _rtm_run(outcome="passed", valid=True, code_hash="h1", tests=None, mode="official"):
    return {"run_id": "run-20261223T000000Z", "mode": mode, "outcome": outcome, "valid": valid, "code_hash": code_hash,
            "tests": tests if tests is not None else [t("passed")]}


def test_fg24_run_error_run_gives_no_result_to_the_rtm():
    assert "TC-001" not in build_rtm.results_by_tc([_rtm_run(outcome="run-error", valid=False)], code_hash="h1")


def test_fg25_invalid_run_gives_no_result_to_the_rtm():
    assert "TC-001" not in build_rtm.results_by_tc([_rtm_run(outcome="invalid-leak", valid=False)], code_hash="h1")


def test_fg26_result_of_older_code_is_stale_not_passed():
    res = build_rtm.results_by_tc([_rtm_run(code_hash="old")], code_hash="h1")
    assert res["TC-001"]["status"] == "Hết hiệu lực"


def test_fg27_draft_run_gives_no_result_to_the_rtm():
    assert build_rtm.results_by_tc([_rtm_run(mode="draft")], code_hash="h1") == {}


def test_fg28_invariant_passed_without_red_negative_control_is_not_passed():
    test = t("passed", tc=("TC-003",))
    test["invariant"] = ["INV-01"]
    res = build_rtm.results_by_tc([_rtm_run(tests=[test])], code_hash="h1")
    assert res["TC-003"]["status"] == "Chưa đủ bằng chứng"
    test["properties"] = {"negative_control": ["red: 1 row"]}
    assert build_rtm.results_by_tc([_rtm_run(tests=[test])], code_hash="h1")["TC-003"]["status"] == "Passed"


def test_fg29_skipped_is_not_passed_in_the_rtm():
    res = build_rtm.results_by_tc([_rtm_run(outcome="incomplete", tests=[t("skipped")])], code_hash="h1")
    assert res["TC-001"]["status"] == "Skipped"


def test_fg39_recorded_property_is_counted_once_not_once_per_phase():
    # pytest hands the whole user_properties list to the setup, call and teardown reports: x/N must not be repeated
    from types import SimpleNamespace

    from lib import pytest_record as pr
    props = []
    for when in ("setup", "call", "teardown"):
        if when == "call":
            props.append(("x_of_n", {"x": 20, "n": 20, "what": "w"}))
        pr.pytest_runtest_logreport(SimpleNamespace(nodeid="t::fg39", when=when, outcome="passed", skipped=False,
                                                    failed=False, duration=0.0, user_properties=list(props)))
    assert pr._phases["t::fg39"]["properties"] == {"x_of_n": [{"x": 20, "n": 20, "what": "w"}]}
    assert pr._outcome(pr._phases["t::fg39"]["phases"]) == "passed"


def test_fg39b_written_records_are_lf_on_every_machine(tmp_path):
    # Path.write_text translates "\n" to CRLF on Windows: check_docs rule 1 would then fail every record and RTM
    import shutil
    root = tmp_path
    shutil.copytree(Path(__file__).resolve().parents[2] / "qa-runs" / "example", root / "qa-runs" / "example")
    build_rtm.build(root, "example")
    assert b"\r\n" not in (root / "qa-runs" / "example" / "rtm.md").read_bytes()


def test_fg11b_template_changed_in_place_with_same_row_counts_invalidates_the_run():
    loaded = {"pagila": {"public.rental": {"rows": 3, "hash": "at-load"}}}
    r = evaluate(report([t("passed")]), expected_counts=EXPECTED, baseline_before={"pagila": ROWS},
                 baseline_after={"pagila": ROWS}, expected_baseline=loaded)
    assert r["outcome"] == "invalid-dirty-template"
    ok = evaluate(report([t("passed")]), expected_counts=EXPECTED, baseline_before={"pagila": ROWS},
                  baseline_after={"pagila": ROWS}, expected_baseline={"pagila": ROWS})
    assert ok["outcome"] == "passed"
