"""Red cases of scripts/check_docs.py on a feature folder built in a temporary directory; the example feature passes.

The feature comes from tests/unit/fixtures/example/, not from qa-runs/example/: removing the example of the starter
(tooling-database-sql.md section 6) leaves the unit tests whole."""
import json
import shutil
from pathlib import Path

import pytest

import check_docs
from lib.csvutil import TC_HEADER, VP_HEADER

FIXTURE = Path(__file__).resolve().parent / "fixtures" / "example"


@pytest.fixture
def proj(tmp_path):
    shutil.copytree(FIXTURE, tmp_path / "qa-runs" / "example")
    return tmp_path


def codes(proj, kind=0):
    return sorted({m.split(" ")[0] for m in check_docs.check(proj, "example")[kind]})


def edit(p, old, new):
    text = p.read_text(encoding="utf-8")
    assert old in text, old
    p.write_text(text.replace(old, new, 1), encoding="utf-8", newline="\n")


def test_example_feature_has_no_error(proj):
    assert check_docs.check(proj, "example")[0] == []


def test_1_crlf(proj):
    p = proj / "qa-runs/example/casebook.md"
    p.write_bytes(p.read_bytes().replace(b"\n", b"\r\n"))
    assert "1" in codes(proj)


def test_2_broken_relative_link(proj):
    with open(proj / "qa-runs/example/data-plan.md", "a", encoding="utf-8") as f:
        f.write("\n- Xem [thiếu](khong-co.md).\n")
    assert "2" in codes(proj)


def test_3_csv_header_differs_from_the_frame(proj):
    edit(proj / "qa-runs/example/test-cases.csv", ",invariant\n", ",invariants\n")
    assert "3" in codes(proj)


def test_4_tc_linked_to_unknown_ac_or_invariant(proj):
    p = proj / "qa-runs/example/test-cases.csv"
    rows = p.read_text(encoding="utf-8").splitlines()
    assert rows[0] == ",".join(TC_HEADER)
    p.write_text("\n".join([rows[0], rows[1].replace("AC-1", "AC-99", 1)] + rows[2:]) + "\n", encoding="utf-8")
    assert "4" in codes(proj)
    shutil.copy(FIXTURE / "test-cases.csv", p)
    edit(p, ",INV-01\n", ",INV-77\n")
    assert "4" in codes(proj)


@pytest.mark.parametrize("old,new", [("Đối chứng âm (", "Ghi chú ("), ("```sql", "```text"), ("- **Nguồn**:", "- **Gốc**:")])
def test_5_invariant_without_negative_control_query_or_label(proj, old, new):
    edit(proj / "qa-runs/example/casebook.md", old, new)
    assert codes(proj) == ["5"]


def test_6_official_run_with_unfilled_gate(proj):
    rr = proj / "qa-runs/example/run-results"
    rr.mkdir()
    (rr / "run-20261223T000000Z.json").write_text(json.dumps({"mode": "official", "run_id": "run-20261223T000000Z"}), encoding="utf-8")
    assert "6" in codes(proj)


def test_7_privacy(proj):
    with open(proj / "qa-runs/example/data-plan.md", "a", encoding="utf-8") as f:
        f.write("\n- Liên hệ: someone" + "@" + "realcompany.vn\n")  # built at run time: no real-looking address in the file
    assert "7" in codes(proj)


def test_8_run_record_with_password(proj):
    rr = proj / "qa-runs/example/run-results"
    rr.mkdir()
    (rr / "run-x.json").write_text(json.dumps({"mode": "official", "dsn": "postgresql://qa_test:pw@127.0.0.1/x"}), encoding="utf-8")
    assert "8" in codes(proj)


def test_11_step_placeholder_is_a_warning(proj):
    with open(proj / "qa-runs/example/data-plan.md", "a", encoding="utf-8") as f:
        f.write("\n- Số dòng: chờ bước 4.\n")
    assert "11" in codes(proj, kind=1)


def test_step_placeholder_matches_the_kit_expression():
    # Same literal as tools/check-kit.mjs (K20 compares the two lines); \p{L} is translated for Python re
    assert check_docs.STEP_RE.search("quan sát ở bước 3")
    assert not check_docs.STEP_RE.search("đã chốt ở HITL #1")


def test_example_feature_has_no_warning(proj):
    assert check_docs.check(proj, "example")[1] == []


def test_3_viewpoint_header_differs_from_the_frame(proj):
    p = proj / "qa-runs/example/viewpoint.csv"
    assert p.read_text(encoding="utf-8").splitlines()[0] == ",".join(VP_HEADER)
    edit(p, ",invariant\n", ",invariants\n")
    assert "3" in codes(proj)


@pytest.mark.parametrize("old,new", [(",reconciliation,", ",reconcile,"), (",INV-01\n", ",INV-77\n"),
                                     (",AC-3,", ",AC-99,"), (",in,requirement,,public.film,", ",maybe,requirement,,public.film,")])
def test_4_viewpoint_axis_invariant_ac_scope(proj, old, new):
    edit(proj / "qa-runs/example/viewpoint.csv", old, new)
    assert "4" in codes(proj)


def review(proj, name, verdict):
    d = proj / "qa-runs/example/reviews"
    d.mkdir(exist_ok=True)
    (d / name).write_text(f"# Review\n\n- **Phiên bản soát**: x\n- **Kết luận**: {verdict}\n", encoding="utf-8")


@pytest.mark.parametrize("verdict", ["Đạt có điều kiện. Còn hai điểm Lớn.", "Tạm đạt", "", "Đạt (có điều kiện)",
                                     "Đạt, có điều kiện", "Cần sửa (lượt 1; lượt 2 sau sửa: Đạt có điều kiện)",
                                     "Đạt. Không còn Lớn."])
def test_9_review_verdict_outside_the_three_of_qa_reviewer(proj, verdict):
    review(proj, "review-intake.md", verdict)
    assert "9" in codes(proj)


@pytest.mark.parametrize("verdict", ["Đạt", "Đạt.", "Cần sửa", "Phải làm lại", "**Đạt**", "**Cần sửa**."])
def test_9_control_the_three_verdicts_pass(proj, verdict):
    review(proj, "review-intake.md", verdict)
    assert "9" not in codes(proj)


def test_9_verdict_of_a_later_round_is_checked_too(proj):
    # RD-06: "Kết luận lượt 2" holds a verdict as well
    d = proj / "qa-runs/example/reviews"
    d.mkdir(exist_ok=True)
    (d / "review-intake.md").write_text("# Review\n\n- **Kết luận**: Cần sửa\n- **Kết luận lượt 2**: Đạt có điều kiện\n",
                                        encoding="utf-8")
    assert "9" in codes(proj)
    (d / "review-intake.md").write_text("# Review\n\n- **Kết luận**: Cần sửa\n- **Kết luận lượt 2**: Đạt\n",
                                        encoding="utf-8")
    assert "9" not in codes(proj)


@pytest.mark.parametrize("file,label,rev", [("intake.md", "Chốt HITL #0", "review-intake.md"),
                                            ("q-and-a.md", "Chốt HITL #1", "review-test-design.md"),
                                            ("data-plan.md", "Chốt HITL #2", "review-test-impl.md")])
def test_10_gate_label_written_before_the_review_of_its_step_is_a_warning(proj, file, label, rev):
    edit(proj / "qa-runs/example" / file, f"- **{label}**: <ngày, người duyệt>", f"- **{label}**: 2026-12-23, trưởng nhóm QA")
    assert "10" in codes(proj, kind=1)
    review(proj, rev, "Đạt.")
    assert "10" not in codes(proj, kind=1)
