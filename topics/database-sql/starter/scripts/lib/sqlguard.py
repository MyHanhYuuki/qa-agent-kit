"""Guards used by tests/conftest.py: outer transaction, role, search_path, oracle independence, negative control.

Each guard turns one false-green case of tooling-database-sql.md section 4 into a red test."""
import re

import psycopg
from psycopg import pq

from lib.casebook import normalize  # one definition for the guards, the checker and the RTM

TS = pq.TransactionStatus
# Function-scoped fixtures of tests/conftest.py that hand a test a connection inside an outer transaction rolled back at
# the end; check_sql.py rule SQL-6 forbids commit on them. One name per dataset of db/snapshots.json.
ROLLBACK_FIXTURES = ("pagila", "chinook")
# Fixtures that decide what a run records. Only tests/conftest.py may define them: check_sql.py rule SQL-7 refuses a
# definition elsewhere and lib/pytest_record.py turns one found at collection into a run-error.
FRAMEWORK_FIXTURES = ROLLBACK_FIXTURES + ("q", "neg", "disposable", "repeat", "migrate")


class GuardError(AssertionError):
    """A test or a fixture broke the isolation the run relies on."""


class OracleReuseError(AssertionError):
    """The expected value is computed with the SQL or the object under test."""


class NegativeControlNotRed(AssertionError):
    """The check did not turn red on data broken on purpose: it cannot detect the defect."""


class InvariantViolated(AssertionError):
    """The violation query of the invariant returns rows on the data of the run: the invariant does not hold."""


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



class Queries:
    """q.sut() runs the SQL under test, q.oracle() the independent expected value; the oracle may not reuse either."""

    def __init__(self, sut_objects=()):
        self.sut_objects = [o.lower() for o in sut_objects]
        self.sut_sql = set()
        self.oracle_calls = 0

    def sut(self, conn, query, params=None):
        self.sut_sql.add(normalize(query))
        return conn.execute(query, params).fetchall()

    def check_used(self):
        """At teardown of a test marked sut: both sides ran through q (fixture q of tests/conftest.py)."""
        if not self.sut_sql or not self.oracle_calls:
            raise GuardError(f"test marked sut ran q.sut {len(self.sut_sql)} time(s), q.oracle {self.oracle_calls} "
                             "time(s): the expected value must come from q.oracle")

    def oracle(self, conn, query, params=None):
        n = normalize(query)
        if n in self.sut_sql:
            raise OracleReuseError("oracle runs the same SQL as the system under test")
        for obj in self.sut_objects:
            for name in {obj, obj.split(".")[-1]}:
                if re.search(rf"(?<![\w.]){re.escape(name)}(?!\w)", n):
                    raise OracleReuseError(f"oracle calls the object under test {obj}")
        self.oracle_calls += 1
        return conn.execute(query, params).fetchall()


def negative_control(conn, query, mutate, mutate_params=None, min_rows=1, expect=None):
    """Run the violation query of an invariant three times on the same connection:
      1. on the data of the run: 0 rows, or InvariantViolated (the check itself, the green side);
      2. inside a savepoint, after the mutation that breaks the data on purpose: at least min_rows rows (and expect,
         when given), or NegativeControlNotRed; the savepoint is then rolled back;
      3. after the rollback: 0 rows again, or GuardError.
    Step 1 is required so that a red result in step 2 comes from the mutation, not from the query. Returns the rows of
    step 2."""
    if conn.info.transaction_status != TS.INTRANS:
        raise GuardError("negative control needs the outer transaction: a transaction block would commit the mutation")
    first = conn.execute(query).fetchall()
    if first:
        raise InvariantViolated(f"violation query returns {len(first)} row(s) on the data of the run: {first[:5]}")
    rows = None
    with conn.transaction():
        conn.execute(mutate, mutate_params)
        rows = conn.execute(query).fetchall()
        raise psycopg.Rollback()
    if len(rows) < min_rows:
        raise NegativeControlNotRed(f"check returned {len(rows)} row(s) on broken data (need >= {min_rows})")
    if expect is not None and sorted(rows) != sorted(expect):
        raise NegativeControlNotRed(f"check returned {rows} on broken data, expected {expect}")
    last = conn.execute(query).fetchall()
    if last:
        raise GuardError(f"savepoint rollback did not restore the data: {len(last)} row(s) after the control")
    return rows


REPAIR_DML = re.compile(r"^\s*(update|delete|insert)\b", re.I)


def check_repair(repair):
    """The repair is one UPDATE, DELETE or INSERT (no second statement, no TRUNCATE or DDL): its row count bounds it."""
    text = (repair or "").strip().rstrip(";").strip()
    if not text:
        raise GuardError("negative_control_repaired needs the repair statement written by the test")
    if ";" in text:
        raise GuardError("the repair must be one statement (no ';' inside): a second statement escapes the row count")
    if not REPAIR_DML.match(text):
        raise GuardError("the repair must be one UPDATE, DELETE or INSERT on the violating rows (no TRUNCATE, DDL)")
    return text


def negative_control_repaired(conn, query, mutate, mutate_params=None, repair=None, repair_params=None, min_rows=1,
                              expect=None):
    """Negative control when the data of the run may already violate the invariant (sample data nobody repairs):
      1. the violation query on the data of the run: its rows are the violations, kept for the caller;
      2. inside a savepoint: the repair written by the test, one UPDATE, DELETE or INSERT that changes at most as many
         rows as step 1 returned (else GuardError: emptying a table would leave the control a proof on a near-empty
         database), then the query must return 0 rows (else GuardError), then negative_control() on the repaired data
         (0 / >= min_rows / 0); the savepoint is rolled back;
      3. after the rollback: the query returns as many rows as in step 1 (else GuardError).
    Returns (rows of the broken data, violations of step 1, rows changed by the repair). The caller reports the
    violations (InvariantViolated); the control proves the query can turn red, it never hides what the data of the run
    holds (lesson D5)."""
    if conn.info.transaction_status != TS.INTRANS:
        raise GuardError("negative control needs the outer transaction: a transaction block would commit the repair")
    repair = check_repair(repair)
    violations = conn.execute(query).fetchall()
    rows = None
    with conn.transaction():
        changed = conn.execute(repair, repair_params).rowcount
        if not isinstance(changed, int) or changed < 0 or changed > len(violations):
            raise GuardError(f"the repair changed {changed} row(s), the violation query returns {len(violations)}: "
                             "repair only the violating rows")
        left = conn.execute(query).fetchall()
        if left:
            raise GuardError(f"the repair left {len(left)} violating row(s): the control would not start from clean data")
        rows = negative_control(conn, query, mutate, mutate_params, min_rows=min_rows, expect=expect)
        raise psycopg.Rollback()
    after = conn.execute(query).fetchall()
    if len(after) != len(violations):
        raise GuardError(f"savepoint rollback did not restore the data: {len(after)} violating row(s), "
                         f"{len(violations)} before the repair")
    return rows, violations, changed
