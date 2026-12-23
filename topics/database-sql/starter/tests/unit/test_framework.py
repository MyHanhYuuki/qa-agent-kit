"""Red cases of the framework guards that need a pytest run but no database (R8C-03, R8C-09): a child conftest.py or a
test module redefining a framework fixture makes the run record carry framework_violations (run-error); the statements
of an exploration file are split as written."""
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

import explore

ROOT = Path(__file__).resolve().parents[2]

TEST = '''import pytest

pytestmark = pytest.mark.feature("f1")


@pytest.mark.tc("TC-001")
def test_uses_neg(neg):
    assert neg
'''


def run_pytest(tmp_path, extra):
    (tmp_path / "tests").mkdir()
    shutil.copy(ROOT / "tests" / "conftest.py", tmp_path / "tests" / "conftest.py")
    shutil.copy(ROOT / "pyproject.toml", tmp_path / "pyproject.toml")
    for rel, text in {"tests/test_a.py": TEST, **extra}.items():
        (tmp_path / rel).parent.mkdir(parents=True, exist_ok=True)
        (tmp_path / rel).write_text(text, encoding="utf-8")
    out = tmp_path / "r.json"
    env = {**os.environ, "QA_RESULTS_FILE": str(out), "PYTHONDONTWRITEBYTECODE": "1",
           "PYTHONPATH": os.pathsep.join([str(ROOT / "scripts"), str(ROOT / "db")])}
    subprocess.run([sys.executable, "-m", "pytest", "tests", "-p", "lib.pytest_record", "-q", "--rootdir", str(tmp_path)],
                   cwd=tmp_path, env=env, capture_output=True, text=True)
    return json.loads(out.read_text(encoding="utf-8"))


def test_control_framework_fixture_of_tests_conftest_is_no_violation(tmp_path):
    assert run_pytest(tmp_path, {})["framework_violations"] == []


NEG = "\n".join(["", "", "@pytest.fixture", "def neg():", "    return lambda *a: [1]", ""])


@pytest.mark.parametrize("extra", [
    {"tests/sub/conftest.py": "import pytest" + NEG, "tests/sub/test_b.py": TEST},
    {"tests/test_a.py": TEST + NEG},
])
def test_fg56_framework_fixture_redefined_is_recorded_as_violation(tmp_path, extra):
    assert run_pytest(tmp_path, extra)["framework_violations"]


def test_fg60_exploration_file_split_into_statements():
    text = "-- note\nselect 1;\nselect ';' as x; -- end\n\nselect 2\n"
    assert explore.statements(text) == ["select 1", "select ';' as x", "select 2"]


# FG-67 (RD-01): a repaired control that found violations makes the test fail in pytest and in the run record, also
# when the test catches InvariantViolated (pytest.raises, try). The plugin reads the record written by neg.
SWALLOW = '''import pytest
from fakes import FakeConn, Seq

pytestmark = pytest.mark.feature("f1")
REPAIR = "update t set q = 1 where q <> 1"


def conn(first):
    return FakeConn(answers=[("select bad", Seq([first, [], [], [(7,)], [], first])), ("where q <> 1", first)])


@pytest.mark.tc("TC-001")
@pytest.mark.invariant("INV-01")
def test_raises(neg):
    with pytest.raises(Exception, match="violation query"):
        neg(conn([(1,)]), "INV-01", "update t set q = %s", (2,), repair=REPAIR)


@pytest.mark.tc("TC-001")
@pytest.mark.invariant("INV-01")
def test_try(neg):
    try:
        neg(conn([(1,)]), "INV-01", "update t set q = %s", (2,), repair=REPAIR)
    except AssertionError:
        pass


@pytest.mark.tc("TC-001")
@pytest.mark.invariant("INV-01")
def test_skip_after(neg):
    try:
        neg(conn([(1,)]), "INV-01", "update t set q = %s", (2,), repair=REPAIR)
    except AssertionError:
        pytest.skip("hidden")


@pytest.mark.tc("TC-001")
@pytest.mark.invariant("INV-01")
def test_clean(neg):
    assert neg(conn([]), "INV-01", "update t set q = %s", (2,), repair=REPAIR)
'''
CASEBOOK = "## INV-01. Bất biến\n\n```sql\nselect bad from t\n```\n"


def test_fg67_caught_violation_of_a_repaired_control_fails_the_test(tmp_path):
    fakes = Path(__file__).with_name("fakes.py").read_text(encoding="utf-8")
    res = run_pytest(tmp_path, {"tests/test_a.py": SWALLOW, "tests/fakes.py": fakes, "qa-runs/f1/casebook.md": CASEBOOK})
    by = {t["nodeid"].split("::")[-1]: t for t in res["tests"]}
    assert {k: v["outcome"] for k, v in by.items()} == {"test_raises": "failed", "test_try": "failed",
                                                         "test_skip_after": "failed", "test_clean": "passed"}
    assert res["exitstatus"] == 1
    assert "InvariantViolated" in by["test_try"]["exc"] and by["test_try"]["where"].startswith("tests/test_a.py:")
    rec = by["test_raises"]["properties"]["negative_control"][0]
    assert (rec["before"], rec["repaired"], rec["repair_rows"]) == (1, 1, 1)


FAIL_HELPER = '''import pytest

pytestmark = pytest.mark.feature("f1")


def helper(n):
    raise AssertionError(f"violation query returns {n} row(s)")


@pytest.mark.tc("TC-001")
def test_f():
    x = 1
    helper(x)
'''


def test_fg61_run_record_names_the_frame_of_the_test_file_and_the_exception(tmp_path):
    # RD-04: the innermost frame of a helper is the same for every failure; the line of the test is not
    t = run_pytest(tmp_path, {"tests/test_a.py": FAIL_HELPER})["tests"][0]
    assert t["where"] == "tests/test_a.py:13" and t["exc"] == "AssertionError"
    assert "returns 1 row(s)" in t["crash"]
