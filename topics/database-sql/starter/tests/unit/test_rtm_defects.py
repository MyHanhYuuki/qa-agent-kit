"""Red cases of the bug column of scripts/build_rtm.py (FG-65, lesson D12): AC → TC → official run → result → bug.

The RTM reads the summary table of defects.md (bug id, TC, status), in the frame of the bug-reporter agent (column Bug)
or with the column Mã; its head names the latest valid official run, its commit and the database server."""
import json
import shutil
from pathlib import Path

import pytest

import build_rtm

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "example"

KIT_FRAME = """# Bug của feature example

| Bug | Ticket | TC | Tiêu đề | Severity | Priority (đề xuất) | Trạng thái |
|---|---|---|---|---|---|---|
| [BUG-01](#bug-01-thue-trung) | `[id_bug_1]` | TC-001 | [Thuê] trùng | High | P1 | Deferred |
| [BUG-02](#bug-02-hoa-don) | `[id_bug_2]` | TC-003; TC-001 | [Hoá đơn] lệch | Medium | P2 | Fixed (bản 1.2) |
"""

CODE_FRAME = """# Bug của feature example

| Mã | Tiêu đề | Loại | Severity | Priority | Trạng thái | AC | TC |
|---|---|---|---|---|---|---|---|
| BUG-01 | [Thuê] trùng | Sản phẩm | High | P1 | Deferred | AC-1 | TC-001 |
| BUG-02 | [Hoá đơn] lệch | Dữ liệu | Medium | P3 | Fixed (bản 1.2) | AC-2 | TC-003, TC-001 |
"""


@pytest.fixture
def proj(tmp_path):
    shutil.copytree(FIXTURE, tmp_path / "qa-runs" / "example")
    rr = tmp_path / "qa-runs" / "example" / "run-results"
    rr.mkdir()
    run = {"run_id": "run-20261223T090000Z", "mode": "official", "outcome": "failed", "valid": True, "code_hash": "h",
           "commit": "abc1234", "server": {"server_version": "18.7 (Debian 18.7-1.pgdg13+5)"},
           "tests": [{"nodeid": "tests/t.py::a", "tc": ["TC-001"], "invariant": [], "outcome": "failed", "properties": {}}]}
    (rr / "run-20261223T090000Z.json").write_text(json.dumps(run), encoding="utf-8")
    return tmp_path


def rtm(proj):
    build_rtm.build(proj, "example")
    return (proj / "qa-runs/example/rtm.md").read_text(encoding="utf-8").splitlines()


def line(lines, start):
    return next(x for x in lines if x.startswith(start))


@pytest.mark.parametrize("frame", [KIT_FRAME, CODE_FRAME])
def test_fg65_bug_column_from_defects_md(proj, frame):
    (proj / "qa-runs/example/defects.md").write_text(frame, encoding="utf-8")
    lines = rtm(proj)
    assert "BUG-01 (Deferred); BUG-02 (Fixed)" in line(lines, "| TC-001 |")
    assert "BUG-02 (Fixed)" in line(lines, "| TC-003 |")
    assert line(lines, "| TC-004 |").count("BUG-") == 0
    assert "BUG-01" in line(lines, "| AC-1 |") and "BUG-02" in line(lines, "| AC-2 |")


def test_fg65_head_names_the_latest_official_run_commit_and_server(proj):
    head = "\n".join(rtm(proj)[:12])
    assert "run-20261223T090000Z" in head and "abc1234" in head and "PostgreSQL 18.7" in head


def test_fg65_without_defects_md_the_bug_column_is_empty_not_missing(proj):
    lines = rtm(proj)
    assert line(lines, "| TC |").rstrip().endswith("| Bug | Ghi chú |")
    assert "chưa có defects.md" in "\n".join(lines[:12])


def test_fg65_bug_pointing_to_an_unknown_tc_is_a_warning(proj):
    (proj / "qa-runs/example/defects.md").write_text(KIT_FRAME.replace("TC-003; TC-001", "TC-099"), encoding="utf-8")
    _, warns = build_rtm.build(proj, "example")
    assert any("BUG-02" in w and "TC-099" in w for w in warns)


# RD-09: a bug without TC (found while exploring, AC without TC yet) is never dropped: it joins the row of its AC when
# the table has the column AC, and it is a warning in both frames.
def test_fg65_bug_without_tc_joins_its_ac_and_is_a_warning(proj):
    (proj / "qa-runs/example/defects.md").write_text(
        CODE_FRAME + "| BUG-03 | [Khám phá] lệch | Dữ liệu | Low | P3 | New | AC-1 |  |\n", encoding="utf-8")
    _, warns = build_rtm.build(proj, "example")
    lines = (proj / "qa-runs/example/rtm.md").read_text(encoding="utf-8").splitlines()
    assert "BUG-03 (New)" in line(lines, "| AC-1 |")
    assert any("BUG-03" in w and "TC" in w for w in warns)


def test_fg65_bug_without_tc_nor_ac_is_a_warning(proj):
    (proj / "qa-runs/example/defects.md").write_text(
        KIT_FRAME + "| [BUG-03](#bug-03) | `[id_bug_3]` |  | [Khám phá] lệch | Low | P3 | New |\n", encoding="utf-8")
    _, warns = build_rtm.build(proj, "example")
    assert any("BUG-03" in w for w in warns)
