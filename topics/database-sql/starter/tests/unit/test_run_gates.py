"""Red cases of run_tests.py before any database work: flags, human gates, uncommitted run files (FG-40 onwards)."""
import shutil
import subprocess

import pytest

import run_tests
from lib import gates

FILLED = {
    "intake.md": "- **Chốt HITL #0**: 2026-12-23, người duyệt\n",
    "q-and-a.md": "- **Chốt HITL #1**: 2026-12-23, người duyệt\n",
    "data-plan.md": "- **Chốt HITL #2**: 2026-12-23, người duyệt\n",
}


def feature(tmp_path, files=FILLED):
    d = tmp_path / "qa-runs" / "f1"
    d.mkdir(parents=True)
    for name, text in files.items():
        (d / name).write_text(text, encoding="utf-8")
    return tmp_path


@pytest.mark.parametrize("argv", [["f1"], ["f1", "--official", "--draft"]])
def test_fg40_mode_flag_must_be_exactly_one(argv):
    with pytest.raises(SystemExit) as e:
        run_tests.parse_args(argv)
    assert e.value.code == 2


def test_fg40_control_one_flag_is_accepted():
    assert run_tests.parse_args(["f1", "--draft"]).mode == "draft"


@pytest.mark.parametrize("missing", ["intake.md", "q-and-a.md", "data-plan.md"])
def test_fg41_each_unfilled_gate_blocks_an_official_run(tmp_path, missing):
    files = dict(FILLED)
    files[missing] = files[missing].split(":")[0] + ": <ngày, người duyệt>\n"
    issues = gates.gate_issues(feature(tmp_path, files), "f1")
    assert len(issues) == 1 and missing in issues[0]


def test_fg41_missing_gate_file_blocks_and_filled_gates_open(tmp_path):
    root = feature(tmp_path, {"intake.md": FILLED["intake.md"]})
    assert len(gates.gate_issues(root, "f1")) == 2
    assert gates.gate_issues(feature(tmp_path / "b"), "f1") == []


def test_fg41_empty_label_value_is_not_filled(tmp_path):
    files = dict(FILLED, **{"q-and-a.md": "- **Chốt HITL #1**:\n"})
    assert len(gates.gate_issues(feature(tmp_path, files), "f1")) == 1


@pytest.mark.skipif(shutil.which("git") is None, reason="git is required to check committed run files")
def test_fg42_uncommitted_run_file_blocks_an_official_run(tmp_path):
    root = feature(tmp_path)
    (root / "tests").mkdir()
    (root / "tests" / "test_a.py").write_text("x = 1\n", encoding="utf-8")
    git = lambda *a: subprocess.run(["git", "-C", str(root), *a], check=True, capture_output=True)  # noqa: E731
    git("init", "-q")
    git("-c", "user.name=t", "-c", "user.email=t@example.com", "add", "-A")
    git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "init")
    assert gates.uncommitted(root, ["tests"]) == []
    (root / "tests" / "test_a.py").write_text("x = 2\n", encoding="utf-8")
    assert gates.uncommitted(root, ["tests"]) == ["tests/test_a.py"]
    (root / "tests" / "test_new.py").write_text("y = 1\n", encoding="utf-8")
    assert "tests/test_new.py" in gates.uncommitted(root, ["tests"])


def test_fg42_not_a_git_repository_blocks_an_official_run(tmp_path):
    assert gates.uncommitted(tmp_path, ["tests"]) == ["(không phải repo git)"]
