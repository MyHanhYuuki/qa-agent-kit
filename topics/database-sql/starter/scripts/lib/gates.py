"""Human gates of a feature and committed run files: checked by run_tests.py --official and check_docs.py (rule 6)."""
import re
import subprocess
from pathlib import Path

# (file of qa-runs/<feature>/, label): filled = has a value and no <…> placeholder left.
GATES = (
    ("intake.md", "Chốt HITL #0"),
    ("q-and-a.md", "Chốt HITL #1"),
    ("data-plan.md", "Chốt HITL #2"),
)


def label_line(path, name):
    if not Path(path).is_file():
        return None
    for line in Path(path).read_text(encoding="utf-8").replace("\r", "").split("\n"):
        if line.startswith(f"- **{name}**:"):
            return line
    return None


def filled(line):
    return bool(line) and not re.search(r"<[^>]*>|:\s*$", line)


def gate_issues(root, feature):
    base = Path(root) / "qa-runs" / feature
    return [f"qa-runs/{feature}/{f}: thiếu nhãn \"- **{name}**:\" đã điền (ngày, người duyệt)"
            for f, name in GATES if not filled(label_line(base / f, name))]


def git(root, *args):
    return subprocess.run(["git", "-C", str(root), *args], capture_output=True, text=True, encoding="utf-8")


def uncommitted(root, paths):
    """Files under paths that differ from HEAD or are untracked; a folder that is not a git repo counts as unclean."""
    r = git(root, "rev-parse", "--show-toplevel")
    if r.returncode != 0 or Path(r.stdout.strip()).resolve() != Path(root).resolve():
        return ["(không phải repo git)"]
    if git(root, "rev-parse", "--verify", "-q", "HEAD").returncode != 0:
        return ["(repo chưa có commit)"]
    st = git(root, "status", "--porcelain", "--untracked-files=all", "--", *paths)
    return [line[3:].strip().strip('"') for line in st.stdout.splitlines() if line.strip()]


def head(root):
    r = git(root, "rev-parse", "--short=7", "HEAD")
    return r.stdout.strip() if r.returncode == 0 else None
