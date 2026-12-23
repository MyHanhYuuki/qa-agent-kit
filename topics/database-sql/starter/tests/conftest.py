"""Fixtures of the database tests (tooling-database-sql.md section 4). Tests run as the test role, never as superuser.

- pagila, chinook: connection to the copy made for this run (scripts/run_tests.py), inside an OUTER transaction opened
  here and rolled back after the test; the fixture checks the status, the role and search_path first and checks at
  teardown that the outer transaction is still the same (a commit inside the test fails the test).
- q: q.sut() runs the SQL under test, q.oracle() the independent expected value (lib/sqlguard.py refuses reuse).
- neg: negative control of an invariant: break the data inside a savepoint, the check must return rows, roll back.
- disposable: database copied from a template for tests that must commit (concurrency, migration); dropped at the end.
- repeat: records x/N of a test repeated N times (concurrency) in the run record.
"""
import os
import uuid

import pytest

from lib import dbutil, sqlguard

FEATURE_OPTION = "--feature"


def pytest_addoption(parser):
    parser.addoption(FEATURE_OPTION, default=None, help="run only the tests marked @pytest.mark.feature(<name>)")


def pytest_collection_modifyitems(config, items):
    feature = config.getoption(FEATURE_OPTION)
    if not feature:
        return
    keep, drop = [], []
    for it in items:
        names = [a for m in it.iter_markers("feature") for a in m.args]
        (keep if feature in names else drop).append(it)
    if drop:
        config.hook.pytest_deselected(items=drop)
    items[:] = keep


def run_db(dataset):
    """Name of the copy of <dataset> made for this run; set by run_tests.py (never the template itself)."""
    name = os.environ.get(f"QA_RUN_DB_{dataset.upper()}")
    if not name:
        pytest.fail(f"QA_RUN_DB_{dataset.upper()} not set: run the tests with python scripts/run_tests.py <feature> --draft")
    return name


def _rollback_conn(dataset):
    conn = dbutil.connect(run_db(dataset))
    try:
        sqlguard.check_role(conn)
        sqlguard.check_search_path(conn.execute("show search_path").fetchone()[0])
        xid = sqlguard.begin_outer_tx(conn)
    except BaseException:
        conn.close()
        raise
    try:
        yield conn
        sqlguard.check_outer_tx(conn, xid)
    finally:
        conn.rollback()
        conn.close()


@pytest.fixture
def pagila():
    yield from _rollback_conn("pagila")


@pytest.fixture
def chinook():
    yield from _rollback_conn("chinook")


@pytest.fixture
def q(request):
    return sqlguard.Queries([a for m in request.node.iter_markers("sut") for a in m.args])


@pytest.fixture
def neg(record_property):
    def run(conn, query, params, mutate, mutate_params, min_rows=1, expect=None):
        rows = sqlguard.negative_control(conn, query, params, mutate, mutate_params, min_rows=min_rows, expect=expect)
        record_property("negative_control", f"red: {len(rows)} row(s)")
        return rows
    return run


@pytest.fixture
def disposable():
    """disposable(template) -> name of a new database copied from the template, owned by the test role."""
    made = []

    def make(template):
        name = f"{dbutil.DISPOSABLE_PREFIX}{uuid.uuid4().hex[:12]}"
        dbutil.create_db(name, template)
        made.append(name)
        return name

    yield make
    for name in made:
        dbutil.drop_db(name)


@pytest.fixture
def repeat(record_property):
    def report(x, n, what):
        record_property("x_of_n", {"x": x, "n": n, "what": what})
    return report
