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
