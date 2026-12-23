"""Example: migration 001 up, down, up on a disposable database (feature example, AC-5).

The migration runs through scripts/migrate.py, the documented migration role (owner of the sample objects); the test
itself connects only as the test role to check the result.

Explicit rule for last_update: the backfill UPDATE of 001 fires the trigger last_updated, so every row of rental gets a
new last_update and down cannot give the old values back. "Down leaves no trace" is therefore checked on every column
except last_update, and the test asserts that last_update is the only difference (all rows changed, nothing else)."""
import subprocess
import sys
from pathlib import Path

import pytest

from lib import dbutil

pytestmark = pytest.mark.feature("example")
ROOT = Path(__file__).resolve().parents[1]


def migrate(direction, db):
    p = subprocess.run([sys.executable, str(ROOT / "scripts" / "migrate.py"), direction, f"--db={db}"],
                       capture_output=True, text=True, encoding="utf-8", errors="replace", cwd=ROOT)
    assert p.returncode == 0, p.stdout + p.stderr


def state(db):
    with dbutil.connect(db) as c:
        s = {
            "counts": dbutil.rowcounts(c),
            "rental_without_last_update": dbutil.fingerprint(c, "public.rental", exclude=["last_update"]),
            "rental_all_columns": dbutil.fingerprint(c, "public.rental"),
            "channel_column": c.execute("select count(*) from information_schema.columns where table_schema = %s "
                                        "and table_name = %s and column_name = %s", ("public", "rental", "channel")).fetchone()[0],
            "last_update": dict(c.execute("select rental_id, last_update from public.rental").fetchall()),
        }
        s["versions"] = [r[0] for r in c.execute(
            "select version from public.qa_schema_version order by 1").fetchall()] if "public.qa_schema_version" in s["counts"] else []
        c.rollback()
        return s


@pytest.mark.tc("TC-007")
def test_migration_up_down_up(disposable):
    db = disposable("pagila")
    before = state(db)
    migrate("up", db)
    up = state(db)
    assert up["channel_column"] == 1 and up["versions"] == [1]
    with dbutil.connect(db) as c:
        assert c.execute("select count(*) from public.rental where channel is null").fetchone()[0] == 0
        c.rollback()
    migrate("down", db)
    down = state(db)
    assert down["channel_column"] == 0 and down["versions"] == []
    counts = {k: v for k, v in down["counts"].items() if k != "public.qa_schema_version"}
    assert counts == before["counts"]
    assert down["rental_without_last_update"] == before["rental_without_last_update"]
    # the documented exception: only last_update differs, on every row (trigger last_updated during the backfill)
    assert down["rental_all_columns"] != before["rental_all_columns"]
    changed = sum(1 for k, v in down["last_update"].items() if before["last_update"][k] != v)
    assert changed == len(before["last_update"])
    migrate("up", db)
    again = state(db)
    assert again["channel_column"] == 1 and again["versions"] == [1]
