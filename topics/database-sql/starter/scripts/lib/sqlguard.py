"""Guards used by tests/conftest.py: outer transaction, role, search_path, oracle independence, negative control.

Each guard turns one false-green case of tooling-database-sql.md section 4 into a red test."""
import re

import psycopg
from psycopg import pq

TS = pq.TransactionStatus
# Function-scoped fixtures of tests/conftest.py that hand a test a connection inside an outer transaction rolled back at
# the end; check_sql.py rule SQL-6 forbids commit on them. One name per dataset of db/snapshots.json.
ROLLBACK_FIXTURES = ("pagila", "chinook")


class GuardError(AssertionError):
    """A test or a fixture broke the isolation the run relies on."""


class OracleReuseError(AssertionError):
    """The expected value is computed with the SQL or the object under test."""


class NegativeControlNotRed(AssertionError):
    """The check did not turn red on data broken on purpose: it cannot detect the defect."""


def begin_outer_tx(conn, probe=True):
    """Open the outer transaction before the test runs and return its id.

    psycopg: conn.transaction() without an outer transaction creates a real one and COMMITS at block exit; inside an
    outer transaction it is only a savepoint. The fixture therefore runs a first statement and checks the status."""
    if probe:
        conn.execute("select 1")
    if conn.info.transaction_status != TS.INTRANS:
        raise GuardError(f"no outer transaction (status {conn.info.transaction_status.name}): "
                         "conn.transaction() would commit")
    return conn.execute("select txid_current()").fetchone()[0]


def check_outer_tx(conn, xid):
    """At teardown: the outer transaction is still the one opened by the fixture (no commit, no rollback inside)."""
    status = conn.info.transaction_status
    if status == TS.INERROR:
        return  # the test failed inside the transaction; the rollback of the fixture and the run baseline cover it
    if status != TS.INTRANS:
        raise GuardError(f"outer transaction ended inside the test (status {status.name}): commit or rollback by the test")
    now = conn.execute("select txid_current()").fetchone()[0]
    if now != xid:
        raise GuardError(f"outer transaction {xid} replaced by {now}: the test committed (or rolled back) and went on")


def check_role(conn):
    superuser, user = conn.execute("select current_setting('is_superuser'), current_user").fetchone()
    if superuser == "on":
        raise GuardError(f"connection as superuser {user}: tests run as the test role (no superuser)")
    if user == "postgres":
        raise GuardError("connection as postgres: tests run as the test role")


def check_search_path(value):
    items = [x.strip().strip('"').strip("'").lower() for x in value.split(",")]
    if "public" not in items:
        raise GuardError(f"search_path {value!r} without public: functions of the sample name tables without a schema")


def normalize(query):
    return re.sub(r"\s+", " ", str(query)).strip().rstrip(";").strip().lower()


class Queries:
    """q.sut() runs the SQL under test, q.oracle() the independent expected value; the oracle may not reuse either."""

    def __init__(self, sut_objects=()):
        self.sut_objects = [o.lower() for o in sut_objects]
        self.sut_sql = set()

    def sut(self, conn, query, params=None):
        self.sut_sql.add(normalize(query))
        return conn.execute(query, params).fetchall()

    def oracle(self, conn, query, params=None):
        n = normalize(query)
        if n in self.sut_sql:
            raise OracleReuseError("oracle runs the same SQL as the system under test")
        for obj in self.sut_objects:
            for name in {obj, obj.split(".")[-1]}:
                if re.search(rf"(?<![\w.]){re.escape(name)}(?!\w)", n):
                    raise OracleReuseError(f"oracle calls the object under test {obj}")
        return conn.execute(query, params).fetchall()


def negative_control(conn, query, params, mutate, mutate_params, min_rows=1, expect=None):
    """Break the data on purpose inside a savepoint, run the check, roll the savepoint back; the check must turn red."""
    if conn.info.transaction_status != TS.INTRANS:
        raise GuardError("negative control needs the outer transaction: a transaction block would commit the mutation")
    rows = None
    with conn.transaction():
        conn.execute(mutate, mutate_params)
        rows = conn.execute(query, params).fetchall()
        raise psycopg.Rollback()
    if len(rows) < min_rows:
        raise NegativeControlNotRed(f"check returned {len(rows)} row(s) on broken data (need >= {min_rows})")
    if expect is not None and sorted(rows) != sorted(expect):
        raise NegativeControlNotRed(f"check returned {rows} on broken data, expected {expect}")
    return rows
