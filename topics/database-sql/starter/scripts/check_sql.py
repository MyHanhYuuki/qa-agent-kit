#!/usr/bin/env python3
"""Static checker of the database tests (tests/**/*.py except tests/unit/): python scripts/check_sql.py [file ...]

Rules (exit 1 when any is broken; each rule has a red case in tests/unit/test_check_sql.py):
  SQL-1  the oracle (q.oracle) calls an object of @pytest.mark.sut or repeats the SQL passed to q.sut
  SQL-2  superuser in tests: admin password variable, connect_admin, user postgres, SET ROLE / SESSION AUTHORIZATION
  SQL-3  a test marked @pytest.mark.invariant has no negative control (neg(...) / negative_control(...))
  SQL-4  SQL built from data: f-string, + , % or str.format on SQL text (use parameters %s, psycopg.sql for names)
  SQL-5  a test without @pytest.mark.feature (function or module pytestmark) or without @pytest.mark.tc
  SQL-6  commit, rollback or autocommit on a rollback fixture (pagila, chinook): it would end the outer transaction
A line may carry "# check-sql: allow SQL-n: <reason>"; without a reason the comment does not count.
The runtime guards of tests/conftest.py check the same things again while the tests run (lib/sqlguard.py)."""
import ast
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from lib.sqlguard import ROLLBACK_FIXTURES, normalize  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
ALLOW = re.compile(r"#\s*check-sql:\s*allow\s+(SQL-\d)\s*:\s*\S")
SUPERUSER = [
    (re.compile(r"QA_DB_ADMIN_PASSWORD"), "biến mật khẩu của vai quản trị"),
    (re.compile(r"\bconnect_admin\b"), "kết nối quản trị (connect_admin)"),
    (re.compile(r"""\buser\s*=\s*["']?postgres\b|["']user["']\s*:\s*["']postgres["']"""), "kết nối bằng vai postgres"),
    (re.compile(r"\brole\s*=\s*[\"']admin[\"']|\bconnect\([^)]*[\"']admin[\"']"), "kết nối bằng vai quản trị"),
    (re.compile(r"\bSET\s+(LOCAL\s+|SESSION\s+)?(ROLE|SESSION\s+AUTHORIZATION)\b", re.I), "đổi vai trong phiên"),
]
SQL_WORDS = re.compile(r"\b(select|insert|update|delete|create|drop|alter|truncate|grant|revoke|from|where|values)\b", re.I)
TX_SQL = re.compile(r"^\s*(commit|rollback|end|abort|begin|start\s+transaction)\b", re.I)


def _mark(node):
    """('name', [string args]) for pytest.mark.name(...) or pytest.mark.name, else None."""
    call = node if isinstance(node, ast.Call) else None
    f = call.func if call else node
    if isinstance(f, ast.Attribute) and isinstance(f.value, ast.Attribute) and f.value.attr == "mark":
        args = [a.value for a in (call.args if call else []) if isinstance(a, ast.Constant) and isinstance(a.value, str)]
        return f.attr, args
    return None


def _module_marks(tree):
    res = []
    for n in tree.body:
        if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "pytestmark" for t in n.targets):
            vals = n.value.elts if isinstance(n.value, (ast.List, ast.Tuple)) else [n.value]
            res += [m for v in vals if (m := _mark(v))]
    return res


def _sqlish_text(node):
    if isinstance(node, ast.Constant) and isinstance(node.value, str):
        return node.value
    if isinstance(node, ast.JoinedStr):
        return "".join(v.value for v in node.values if isinstance(v, ast.Constant) and isinstance(v.value, str))
    return None


def _sql_names(tree):
    """Names bound anywhere in the file to a string literal that looks like SQL (q = "select … where id = ")."""
    names = set()
    for n in ast.walk(tree):
        if isinstance(n, (ast.Assign, ast.AnnAssign)) and isinstance(n.value, ast.Constant) and isinstance(n.value.value, str) \
                and SQL_WORDS.search(n.value.value):
            for tg in (n.targets if isinstance(n, ast.Assign) else [n.target]):
                if isinstance(tg, ast.Name):
                    names.add(tg.id)
    return names


def _built_sql(node, sql_names=frozenset()):
    """True when node builds SQL text from values: f-string with fields, + or % on SQL text (a literal or a name bound
    to one), str.format on SQL text."""
    if isinstance(node, ast.JoinedStr) and any(isinstance(v, ast.FormattedValue) for v in node.values):
        return bool(SQL_WORDS.search(_sqlish_text(node) or ""))
    if isinstance(node, ast.BinOp) and isinstance(node.op, (ast.Add, ast.Mod)):
        sides = [_sqlish_text(node.left), _sqlish_text(node.right)]
        named = [isinstance(x, ast.Name) and x.id in sql_names for x in (node.left, node.right)]
        return any(s and SQL_WORDS.search(s) for s in sides) or any(named)
    if (isinstance(node, ast.Call) and isinstance(node.func, ast.Attribute) and node.func.attr == "format"
            and isinstance(node.func.value, ast.Constant) and isinstance(node.func.value.value, str)):
        return bool(SQL_WORDS.search(node.func.value.value))
    return False


def _calls(fn, attr):
    return [n for n in ast.walk(fn) if isinstance(n, ast.Call) and (
        (isinstance(n.func, ast.Attribute) and n.func.attr == attr) or (isinstance(n.func, ast.Name) and n.func.id == attr))]


def _first_str(call, index):
    a = call.args[index] if len(call.args) > index else None
    return a.value if isinstance(a, ast.Constant) and isinstance(a.value, str) else None


def check_source(name, text):
    lines = text.replace("\r", "").split("\n")
    out = []

    def add(rule, line, msg):
        allowed = ALLOW.findall(lines[line - 1]) if 0 < line <= len(lines) else []
        if rule not in allowed:
            out.append((rule, line, msg))

    for i, l in enumerate(lines, 1):
        for rx, what in SUPERUSER:
            if rx.search(l):
                add("SQL-2", i, f"{what}: test chạy bằng vai test, không superuser")
    try:
        tree = ast.parse(text)
    except SyntaxError as e:
        return [("SQL-0", e.lineno or 0, f"không phân tích được: {e.msg}")]
    sql_names = _sql_names(tree)
    for n in ast.walk(tree):
        if _built_sql(n, sql_names):
            add("SQL-4", n.lineno, "SQL ghép từ dữ liệu: dùng tham số %s, tên bảng / cột bằng psycopg.sql")
    if Path(name).name == "conftest.py":
        return sorted(set(out), key=lambda x: (x[1], x[0]))
    module = _module_marks(tree)
    fns = [n for n in ast.walk(tree) if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)) and n.name.startswith("test_")]
    for fn in fns:
        marks = module + [m for d in fn.decorator_list if (m := _mark(d))]
        names = {m[0] for m in marks}
        if "feature" not in names or "tc" not in names:
            add("SQL-5", fn.lineno, f"{fn.name}: thiếu marker feature hay tc (run_tests chọn test, RTM đọc mã TC)")
        suts = [a.lower() for m in marks if m[0] == "sut" for a in m[1]]
        sut_sql = {normalize(s) for c in _calls(fn, "sut") if (s := _first_str(c, 1))}
        for c in _calls(fn, "oracle"):
            o = _first_str(c, 1)
            if o is None:
                continue
            no = normalize(o)
            if no in sut_sql:
                add("SQL-1", c.lineno, "oracle chạy lại đúng câu SQL đang test")
            for obj in suts:
                if any(re.search(rf"(?<![\w.]){re.escape(x)}(?!\w)", no) for x in {obj, obj.split('.')[-1]}):
                    add("SQL-1", c.lineno, f"oracle gọi đối tượng đang test {obj}")
        if "invariant" in names and not (_calls(fn, "neg") or _calls(fn, "negative_control")):
            add("SQL-3", fn.lineno, f"{fn.name}: bất biến không có đối chứng âm (neg / negative_control)")
        params = {a.arg for a in fn.args.args} & set(ROLLBACK_FIXTURES)
        for n in ast.walk(fn):
            if isinstance(n, ast.Call) and isinstance(n.func, ast.Attribute) and isinstance(n.func.value, ast.Name) \
                    and n.func.value.id in params:
                if n.func.attr in ("commit", "rollback") or (n.func.attr == "execute" and TX_SQL.match(_first_str(n, 0) or "")):
                    add("SQL-6", n.lineno, f"{n.func.value.id}: kết thúc giao dịch ngoài của fixture rollback")
            if isinstance(n, ast.Assign) and any(isinstance(t, ast.Attribute) and t.attr == "autocommit"
                                                 and isinstance(t.value, ast.Name) and t.value.id in params for t in n.targets):
                add("SQL-6", n.lineno, "autocommit trên fixture rollback")
    return sorted(set(out), key=lambda x: (x[1], x[0]))


def check_tree(root=ROOT, files=None):
    root = Path(root)
    if files is None:
        files = [p.relative_to(root).as_posix() for p in sorted((root / "tests").rglob("*.py"))]
    res = []
    for f in files:
        if f.startswith("tests/unit/") or "__pycache__" in f:
            continue
        for rule, line, msg in check_source(f, (root / f).read_text(encoding="utf-8")):
            res.append(f"{f}:{line} {rule} {msg}")
    return res


def main(argv=None):
    argv = sys.argv[1:] if argv is None else argv
    issues = check_tree(ROOT, files=argv or None)
    for i in issues:
        print(f"❌ {i}")
    print(f"check_sql: {len(issues)} lỗi")
    return 1 if issues else 0


if __name__ == "__main__":
    from lib import utf8_console
    utf8_console()
    sys.exit(main())
