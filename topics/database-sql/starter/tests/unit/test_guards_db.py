"""False-green cases that need the real database (FG-30 onwards): run after db/load_snapshot.py.

Without QA_DB_TEST_PASSWORD the module is skipped (visible as skipped); with QA_REQUIRE_DB=1 (CI) it fails instead."""
import os
import uuid

import psycopg
import pytest

from lib import dbutil, sqlguard

if not os.environ.get("QA_DB_TEST_PASSWORD"):
    if os.environ.get("QA_REQUIRE_DB") == "1":
        raise RuntimeError("QA_REQUIRE_DB=1 but QA_DB_TEST_PASSWORD is not set: the database guards cannot run")
    pytest.skip("needs the database: set QA_DB_TEST_PASSWORD after db/load_snapshot.py", allow_module_level=True)


@pytest.fixture
def scratch():
    """Disposable copy of the pagila template, owned by qa_test, dropped at the end."""
    name = f"qa_tmp_{uuid.uuid4().hex[:10]}"
    dbutil.create_db(name, "pagila")
    yield name
    dbutil.drop_db(name)


def rentals(name):
    with dbutil.connect(name) as c:
        return c.execute("select count(*) from public.rental").fetchone()[0]


INSERT = ("insert into public.rental(rental_date, inventory_id, customer_id, staff_id) "
          "values (now(), %s, %s, %s) returning rental_id")


def test_fg30_psycopg_transaction_block_without_outer_transaction_commits(scratch):
    # The trap itself (seen in the environment probe): this is why the fixture opens the outer transaction first.
    before = rentals(scratch)
    c = dbutil.connect(scratch)
    with c.transaction():
        c.execute(INSERT, (1, 1, 1))
    c.rollback()
    c.close()
    assert rentals(scratch) == before + 1


def test_fg31_outer_transaction_makes_the_block_a_savepoint(scratch):
    before = rentals(scratch)
    c = dbutil.connect(scratch)
    xid = sqlguard.begin_outer_tx(c)
    with c.transaction():
        c.execute(INSERT, (1, 1, 1))
    sqlguard.check_outer_tx(c, xid)
    c.rollback()
    c.close()
    assert rentals(scratch) == before


@pytest.mark.parametrize("how", ["method", "sql"])
def test_fg32_commit_inside_a_test_is_caught_at_teardown(scratch, how):
    c = dbutil.connect(scratch)
    xid = sqlguard.begin_outer_tx(c)
    c.execute(INSERT, (1, 1, 1))
    if how == "method":
        c.commit()
    else:
        c.execute("commit")
    c.execute("select 1")  # the test goes on: a new transaction starts
    with pytest.raises(sqlguard.GuardError, match="commit"):
        sqlguard.check_outer_tx(c, xid)
    c.rollback()
    c.close()


def test_fg33_sequence_moves_after_rollback_but_baseline_stays_equal(scratch):
    with dbutil.connect(scratch) as c:
        before = dbutil.snapshot(c)
        seq0 = c.execute("select last_value from public.rental_rental_id_seq").fetchone()[0]
        c.rollback()
    c = dbutil.connect(scratch)
    sqlguard.begin_outer_tx(c)
    c.execute(INSERT, (1, 1, 1))
    c.rollback()
    seq1 = c.execute("select last_value from public.rental_rental_id_seq").fetchone()[0]
    after = dbutil.snapshot(c)
    c.rollback()
    c.close()
    assert seq1 > seq0
    assert after == before


def test_fg34_committed_update_with_same_row_count_changes_the_baseline(scratch):
    with dbutil.connect(scratch) as c:
        before = dbutil.snapshot(c)
        c.rollback()
        c.execute("update public.film set rental_rate = rental_rate + 1 where film_id = 1")
        c.commit()
        after = dbutil.snapshot(c)
        c.rollback()
    assert before["public.film"]["rows"] == after["public.film"]["rows"]
    assert before["public.film"]["hash"] != after["public.film"]["hash"]


def test_fg35_fingerprint_without_last_update_still_sees_other_columns(scratch):
    with dbutil.connect(scratch) as c:
        f0 = dbutil.fingerprint(c, "public.film", exclude=["last_update"])
        c.execute("update public.film set last_update = last_update + interval '1 day' where film_id = 2")
        assert dbutil.fingerprint(c, "public.film", exclude=["last_update"]) == f0
        c.execute("update public.film set rental_rate = rental_rate + 1 where film_id = 2")
        assert dbutil.fingerprint(c, "public.film", exclude=["last_update"]) != f0
        c.rollback()


def test_fg36_template_accepts_no_connection():
    with pytest.raises(psycopg.OperationalError, match="not currently accepting connections"):
        dbutil.connect("pagila").close()


def test_fg37_test_role_is_not_superuser_and_cannot_create_in_public(scratch):
    with dbutil.connect(scratch) as c:
        sqlguard.check_role(c)
        with pytest.raises(psycopg.errors.InsufficientPrivilege):
            c.execute("create table public.t_guard(x int)")
        c.rollback()


def test_fg38_fixture_search_path_keeps_public(scratch):
    with dbutil.connect(scratch) as c:
        sqlguard.check_search_path(c.execute("show search_path").fetchone()[0])
        # Pagila functions name tables without a schema: an empty search_path breaks them
        c.execute("set search_path = ''")
        with pytest.raises(psycopg.errors.UndefinedTable):
            c.execute("select public.film_in_stock(1, 1)")
        c.rollback()


def test_fg58_schema_function_view_left_by_a_test_change_the_catalog_baseline(scratch):
    # R8C-08: qa_test owns its copy and can create a schema, a function, a view: only tables were compared before
    with dbutil.connect(scratch) as c:
        before = dbutil.snapshot(c)
        c.rollback()
    with dbutil.connect(scratch, autocommit=True) as c:
        c.execute("create schema leak")
        c.execute("create function leak.f() returns int language sql as 'select 1'")
        c.execute("create view leak.v as select 1 as x")
    with dbutil.connect(scratch) as c:
        after = dbutil.snapshot(c)
        c.rollback()
    assert {k: v for k, v in after.items() if k != "#catalog"} == {k: v for k, v in before.items() if k != "#catalog"}
    assert after["#catalog"]["rows"] > before["#catalog"]["rows"] and after["#catalog"]["hash"] != before["#catalog"]["hash"]


def test_fg58_control_rolled_back_rows_and_temp_tables_keep_the_catalog(scratch):
    with dbutil.connect(scratch) as c:
        before = dbutil.snapshot(c)["#catalog"]
        c.rollback()
        c.execute("create temp table t_tmp(x int)")
        c.execute(INSERT, (1, 1, 1))
        c.rollback()
    with dbutil.connect(scratch) as c:
        assert dbutil.snapshot(c)["#catalog"] == before
        c.rollback()


def test_fg59_superuser_connection_without_the_admin_password_fails(scratch):
    # R8C-05: the environment run_tests.py hands to pytest; a test trying postgres has no password to use
    import subprocess
    import sys

    import run_tests
    code = ("import psycopg, os\n"
            "try:\n"
            "    psycopg.connect(host=os.environ.get('QA_DB_HOST', '127.0.0.1'), port=int(os.environ.get('QA_DB_PORT', '55432')),"
            " user='postgres', dbname='postgres', connect_timeout=5).close()\n"
            "    print('CONNECTED')\n"
            "except psycopg.OperationalError as e:\n"
            "    print('REFUSED', str(e).splitlines()[0][:80])\n")
    p = subprocess.run([sys.executable, "-c", code], env=run_tests.pytest_env(os.environ, {}), capture_output=True, text=True)
    assert p.stdout.startswith("REFUSED"), p.stdout + p.stderr


def test_fg60_exploration_is_read_only_and_leaves_no_database():
    # R8C-09: step 1 explores a disposable copy as qa_test; a write fails (25006), the copy is dropped
    import explore
    before = set(dbutil.list_dbs(""))
    lines, failed = explore.explore("pagila", "select count(*) as n from public.film;\ndelete from public.film;\n")
    assert failed and any("25006" in x for x in lines) and any("| 1000 |" in x for x in lines)
    assert set(dbutil.list_dbs("")) == before


def test_fg63_repaired_negative_control_on_a_database_that_violates_the_invariant(scratch):
    # Lesson D5: the copy holds a violation (committed here on purpose); the control runs on repaired data inside a
    # savepoint and the violation of the data itself is returned, unchanged after the rollback
    query = "select rental_id from public.rental where return_date < rental_date order by 1"
    with dbutil.connect(scratch) as c:
        pre = [r[0] for r in c.execute(query).fetchall()]
        c.execute("update public.rental set return_date = rental_date - interval '1 day' where rental_id = 1")
        c.commit()
    c = dbutil.connect(scratch)
    try:
        sqlguard.begin_outer_tx(c)
        rows, violations, changed = sqlguard.negative_control_repaired(
            c, query, "update public.rental set return_date = rental_date - interval '1 day' where rental_id = %s", (2,),
            repair="update public.rental set return_date = rental_date where return_date < rental_date")
        assert [r[0] for r in rows] == [2]
        assert [r[0] for r in violations] == sorted(set(pre) | {1}) and changed == len(violations)
        assert [r[0] for r in c.execute(query).fetchall()] == sorted(set(pre) | {1})
    finally:
        c.rollback()
        c.close()


def test_fg66_repro_runs_twice_on_new_copies_as_the_test_role(tmp_path):
    # Lesson D13: verbose errors carry the SQLSTATE; every copy is dropped
    import shutil
    from pathlib import Path

    import repro
    root = Path(__file__).resolve().parents[2]
    (tmp_path / "db").mkdir()
    shutil.copy(root / "db" / "snapshots.json", tmp_path / "db" / "snapshots.json")
    shutil.copy(root / "docker-compose.yml", tmp_path / "docker-compose.yml")
    bug = tmp_path / "qa-runs" / "f" / "evidence" / "bugs" / "BUG-01"
    bug.mkdir(parents=True)
    (bug / "repro.sql").write_text("select current_user as role;\nselect 1 / 0;\n", encoding="utf-8", newline="\n")
    before = set(dbutil.list_dbs(""))
    assert repro.main(["f", "BUG-01", "--dataset=pagila"], root=tmp_path) == 0
    text = (bug / "repro-output.txt").read_text(encoding="utf-8")
    assert "Lần 1/2" in text and "Lần 2/2" in text and text.count("qa_test") >= 4 and text.count("22012") == 2
    assert set(dbutil.list_dbs("")) == before


def test_fg63_repair_that_empties_the_table_is_refused(scratch):
    # RD-07: a repair may change at most as many rows as the violation query returns
    query = "select rental_id from public.rental where return_date < rental_date order by 1"
    with dbutil.connect(scratch) as c:
        c.execute("update public.rental set return_date = rental_date - interval '1 day' where rental_id = 1")
        c.commit()
    c = dbutil.connect(scratch)
    try:
        sqlguard.begin_outer_tx(c)
        for repair in ("delete from public.payment; delete from public.rental", "delete from public.payment"):
            with pytest.raises(sqlguard.GuardError, match="repair"):
                with c.transaction():
                    sqlguard.negative_control_repaired(c, query, "update public.rental set return_date = rental_date "
                                                       "- interval '1 day' where rental_id = %s", (2,), repair=repair)
    finally:
        c.rollback()
        c.close()


SWALLOW = '''import pytest

pytestmark = pytest.mark.feature("f1")
BREAK = "update public.rental set return_date = rental_date - interval '1 day' where rental_id = 1"
MUTATE = "update public.rental set return_date = rental_date - interval '1 day' where rental_id = %s"
REPAIR = "update public.rental set return_date = rental_date where return_date < rental_date"


@pytest.mark.tc("TC-001")
@pytest.mark.invariant("INV-01")
def test_caught(pagila, neg):
    pagila.execute(BREAK)
    with pytest.raises(Exception, match="violation query"):
        neg(pagila, "INV-01", MUTATE, (2,), repair=REPAIR)


@pytest.mark.tc("TC-002")
@pytest.mark.invariant("INV-01")
def test_try(pagila, neg):
    pagila.execute(BREAK)
    try:
        neg(pagila, "INV-01", MUTATE, (2,), repair=REPAIR)
    except AssertionError:
        pass


@pytest.mark.tc("TC-003")
@pytest.mark.invariant("INV-01")
def test_control_clean(pagila, neg):
    assert neg(pagila, "INV-01", MUTATE, (2,), repair=REPAIR)
'''


def test_fg67_test_that_catches_the_violation_of_a_repaired_control_still_fails(scratch, tmp_path):
    # RD-01: the run record and pytest both say failed, whatever the test does with InvariantViolated
    import json
    import shutil
    import subprocess
    import sys
    from pathlib import Path
    root = Path(__file__).resolve().parents[2]
    (tmp_path / "tests").mkdir()
    shutil.copy(root / "tests" / "conftest.py", tmp_path / "tests" / "conftest.py")
    shutil.copy(root / "pyproject.toml", tmp_path / "pyproject.toml")
    (tmp_path / "tests" / "test_swallow.py").write_text(SWALLOW, encoding="utf-8")
    cb = tmp_path / "qa-runs" / "f1"
    cb.mkdir(parents=True)
    (cb / "casebook.md").write_text("## INV-01. Trả trước thuê\n\n```sql\nselect rental_id from public.rental "
                                    "where return_date < rental_date\n```\n", encoding="utf-8")
    out = tmp_path / "r.json"
    env = {**os.environ, "QA_RESULTS_FILE": str(out), "QA_RUN_DB_PAGILA": scratch, "PYTHONDONTWRITEBYTECODE": "1",
           "PYTHONPATH": os.pathsep.join([str(root / "scripts"), str(root / "db")])}
    r = subprocess.run([sys.executable, "-m", "pytest", "tests", "-p", "lib.pytest_record", "-q", "--rootdir",
                        str(tmp_path)], cwd=tmp_path, env=env, capture_output=True, text=True)
    res = {t["nodeid"].split("::")[-1]: t for t in json.loads(out.read_text(encoding="utf-8"))["tests"]}
    assert r.returncode == 1, r.stdout[-2000:]
    assert res["test_caught"]["outcome"] == "failed" and res["test_try"]["outcome"] == "failed"
    assert "InvariantViolated" in (res["test_caught"]["exc"] or "")
    assert res["test_control_clean"]["outcome"] == "passed"
    rec = res["test_caught"]["properties"]["negative_control"][0]
    assert rec["repaired"] >= 1 and rec["before"] == rec["repaired"] and rec["repair_rows"] == rec["repaired"]


def _repro_project(tmp_path, sql):
    import shutil
    from pathlib import Path
    root = Path(__file__).resolve().parents[2]
    (tmp_path / "db").mkdir()
    shutil.copy(root / "db" / "snapshots.json", tmp_path / "db" / "snapshots.json")
    shutil.copy(root / "docker-compose.yml", tmp_path / "docker-compose.yml")
    bug = tmp_path / "qa-runs" / "f" / "evidence" / "bugs" / "BUG-01"
    bug.mkdir(parents=True)
    (bug / "repro.sql").write_text(sql, encoding="utf-8", newline="\n")
    return bug


LEAK = "\\getenv p PGPASSWORD\n\\echo :p\n\\! id -un\n\\connect postgres\nselect 1;\n"


def test_fg68_repro_with_psql_meta_commands_stops_before_any_database_work(tmp_path):
    # RD-02: psql meta-commands: a shell in the container, the password from the environment, another database
    import repro
    bug = _repro_project(tmp_path, LEAK)
    before = set(dbutil.list_dbs(""))
    assert repro.main(["f", "BUG-01", "--dataset=pagila"], root=tmp_path) == 2
    assert not (bug / "repro-output.txt").exists() and set(dbutil.list_dbs("")) == before


def test_fg68_repro_runs_as_an_unprivileged_user_and_hides_passwords(tmp_path):
    import repro
    pw = os.environ["QA_DB_TEST_PASSWORD"]
    bug = _repro_project(tmp_path, "\\set ON_ERROR_STOP on\nselect current_user as role, '" + pw + "' as typed;\n")
    assert repro.main(["f", "BUG-01", "--dataset=pagila"], root=tmp_path) == 0
    text = (bug / "repro-output.txt").read_text(encoding="utf-8")
    assert pw not in text and "***" in text and "qa_test" in text
