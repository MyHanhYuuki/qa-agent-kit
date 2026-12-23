#!/usr/bin/env python3
"""Run the SQL of a bug again: python scripts/repro.py <feature> <BUG-nn> --dataset=<dataset> [--times=2]

Step 6 (DB-21): qa-runs/<feature>/evidence/bugs/<BUG-nn>/repro.sql runs N >= 2 times; each time
  1. a new database qa_tmp_repro_<random> is copied from the template <dataset> as the test role qa_test (never the
     template itself, never the copy of a run);
  2. psql runs the file inside the database container (docker --context <context> exec, lib/dockerutil.py) as the
     unprivileged user 65534 of the container (not root), connected over TCP as qa_test, with VERBOSITY verbose
     (SQLSTATE in every error) and without .psqlrc; the password goes through the environment of docker exec
     (-e PGPASSWORD), never on the command line; POSTGRES_PASSWORD of the container is emptied for the process; docker
     gets only the variables it needs (KEEP_ENV); the file decides ON_ERROR_STOP (head of the frame:
     tooling-database-sql.md section 5);
  3. the copy is dropped, also after an error.
Before any work the file is read for psql meta-commands (RD-02): a backslash may only open a line with one command of
ALLOWED_META (settings and output of psql: no shell, file, environment or connection), alone on its line, without a
backtick; anything else (!, getenv, connect, c, setenv, o, copy, g, i ... after a backslash, or a backslash after SQL
on the same line) stops with exit 2. Every password of the environment (QA_DB_*_PASSWORD, variables named like
PASSWORD, SECRET, TOKEN) is replaced by *** in the output.
The output of every run, after a head line (run i/N, database, template, role, UTC time, server version, psql exit
code), goes to evidence/bugs/<BUG-nn>/repro-output.txt (LF). Before any work the container must run the pinned image
digest on QA_DB_HOST:QA_DB_PORT (DB-14).
Exit 0 every run ran (psql exit 0, or 3 when the file stopped on an error on purpose); 1 a run could not run (container,
connection, timeout); 2 wrong input. Environment: QA_DB_TEST_PASSWORD, QA_DB_HOST, QA_DB_PORT, QA_DB_CONTAINER,
QA_DOCKER_CONTEXT."""
import argparse
import json
import os
import re
import subprocess
import sys
import uuid
from datetime import datetime, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import psycopg  # noqa: E402

from lib import dbutil, dockerutil, env  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
BUG_ID = re.compile(r"BUG-\d{2,3}")
PREFIX = f"{dbutil.DISPOSABLE_PREFIX}repro_"
TIMEOUT = 600


# psql meta-commands a repro.sql may use: settings and output only. Not allowed: shell (!), environment (getenv,
# setenv), connection (c, connect), file or program (o, w, i, ir, copy, g), query execution (gexec).
ALLOWED_META = {"set", "unset", "echo", "pset", "x", "timing", "errverbose", "if", "elif", "else", "endif"}
META = re.compile(r"^\s*\\([A-Za-z]+)(?:\s|$)")
UNPRIVILEGED = "65534:65534"  # user nobody of the Debian image: not root, owns nothing in the container
# Variables docker needs to find its context and engine; every other variable of the caller stays out of the child.
KEEP_ENV = re.compile(r"(?i)PATH|PATHEXT|SYSTEMROOT|SYSTEMDRIVE|WINDIR|COMSPEC|HOME|HOMEDRIVE|HOMEPATH|USERPROFILE|"
                      r"APPDATA|LOCALAPPDATA|PROGRAMDATA|PROGRAMFILES|PROGRAMFILES\(X86\)|TEMP|TMP|TMPDIR|"
                      r"XDG_RUNTIME_DIR|XDG_CONFIG_HOME|DOCKER_[A-Z_]+|QA_DOCKER_CONTEXT|LANG|LC_ALL")
SECRET_NAME = re.compile(r"(?i)PASSWORD|SECRET|TOKEN")


def meta_issues(text):
    """Lines of repro.sql with a psql meta-command outside ALLOWED_META (module docstring); [] when the file is SQL."""
    issues = []
    for i, line in enumerate(str(text).replace("\r", "").split("\n"), 1):
        if "\\" not in line:
            continue
        m = META.match(line)
        short = line.strip()[:60]
        if not m or m.group(1) not in ALLOWED_META:
            issues.append(f"dòng {i}: lệnh psql ngoài danh sách cho phép ({', '.join(sorted(ALLOWED_META))}): {short}")
        elif line.count("\\") > 1:
            issues.append(f"dòng {i}: một dòng chỉ một lệnh psql, không có dấu gạch ngược thứ hai: {short}")
        elif "`" in line:
            issues.append(f"dòng {i}: dấu ` trong lệnh psql chạy lệnh của hệ điều hành: {short}")
    return issues


def child_env(password):
    """Environment of docker exec: only KEEP_ENV and PGPASSWORD of the test role."""
    out = {k: v for k, v in os.environ.items() if KEEP_ENV.fullmatch(k)}
    out["PGPASSWORD"] = password
    return out


def secrets():
    """Values to hide in the output: passwords of the database roles and variables named like a secret."""
    vals = {v for k, v in os.environ.items()
            if v and len(v) >= 6 and (k in (env.ADMIN_PASSWORD, env.TEST_PASSWORD) or SECRET_NAME.search(k))}
    return sorted(vals, key=len, reverse=True)


def redact(text):
    for v in secrets():
        text = text.replace(v, "***")
    return text


def psql_command(container, dbname):
    """psql inside the container as an unprivileged user, over TCP as the test role; the password comes from
    -e PGPASSWORD (environment); the password of the superuser in the container environment is emptied."""
    return [*dockerutil.cmd("exec", "-i", "-u", UNPRIVILEGED, "-e", "PGPASSWORD", "-e", "POSTGRES_PASSWORD=",
                            "-e", "HOME=/tmp", container),
            "psql", "-X", "-v", "VERBOSITY=verbose", "-h", "127.0.0.1", "-p", "5432", "-U", env.TEST_ROLE, "-d", dbname]


def server_line(dbname):
    with dbutil.connect(dbname) as c:
        version, user = c.execute("select current_setting('server_version'), current_user").fetchone()
        c.rollback()
    return f"PostgreSQL {version}, vai {user}"


def run_once(i, n, dataset, data, container):
    """(text of the run, psql exit code or None when it could not run)."""
    name = f"{PREFIX}{uuid.uuid4().hex[:8]}"
    dbutil.create_db(name, dataset)
    try:
        server = server_line(name)
        r = subprocess.run(psql_command(container, name), input=data, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
                           env=child_env(env.conn_params("test", name)["password"]), timeout=TIMEOUT)
        stamp = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
        head = (f"-- Lần {i}/{n}: CSDL {name} sao từ template {dataset}, {server}, {stamp}, psql thoát {r.returncode}")
        body = (r.stdout or b"").decode("utf-8", "replace").replace("\r\n", "\n")
        return redact(f"{head}\n{body.rstrip()}\n"), r.returncode
    finally:
        dbutil.drop_db(name)


def main(argv=None, root=ROOT):
    ap = argparse.ArgumentParser(prog="repro.py", description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("feature")
    ap.add_argument("bug")
    ap.add_argument("--dataset", required=True)
    ap.add_argument("--times", type=int, default=2)
    try:
        a = ap.parse_args(argv)
    except SystemExit:
        return 2
    root = Path(root)
    datasets = json.loads((root / "db" / "snapshots.json").read_text(encoding="utf-8"))["datasets"]
    folder = root / "qa-runs" / a.feature / "evidence" / "bugs" / a.bug
    problems = []
    if not (root / "qa-runs" / a.feature).is_dir():
        problems.append(f"không có qa-runs/{a.feature}/")
    if not BUG_ID.fullmatch(a.bug):
        problems.append(f"mã bug {a.bug!r} sai dạng BUG-nn")
    elif not (folder / "repro.sql").is_file():
        problems.append(f"không có qa-runs/{a.feature}/evidence/bugs/{a.bug}/repro.sql")
    if a.dataset not in datasets:
        problems.append(f"dataset {a.dataset!r} không có trong db/snapshots.json ({', '.join(datasets)})")
    if a.times < 2:
        problems.append("--times phải ≥ 2 (DB-21: tái hiện ít nhất hai lần)")
    if (folder / "repro.sql").is_file():
        text = (folder / "repro.sql").read_text(encoding="utf-8", errors="replace")
        problems += [f"repro.sql {x}" for x in meta_issues(text)]
    if problems:
        for p in problems:
            print(f"Dừng: {p}")
        return 2
    container = env.get(env.CONTAINER)
    issues = dockerutil.verify(dockerutil.container_info(container), dockerutil.pinned_image(root),
                               env.get(env.HOST), env.get(env.PORT))
    if issues:
        for i in issues:
            print(f"Dừng: {i}")
        return 1
    data = (folder / "repro.sql").read_bytes()
    parts, codes = [], []
    try:
        for i in range(1, a.times + 1):
            text, code = run_once(i, a.times, a.dataset, data, container)
            parts.append(text)
            codes.append(code)
    except (env.EnvError, env.TargetError, psycopg.Error, OSError, subprocess.TimeoutExpired) as e:
        print(f"Dừng ở lần {len(codes) + 1}: {str(e).splitlines()[0] if str(e) else type(e).__name__}")
        return 1
    out = folder / "repro-output.txt"
    out.write_text("\n".join(parts), encoding="utf-8", newline="\n")
    print(f"repro {a.feature} {a.bug}: {a.times} lần, psql thoát {codes}; {out.relative_to(root).as_posix()}")
    return 0 if all(c in (0, 3) for c in codes) else 1


if __name__ == "__main__":
    from lib import utf8_console
    utf8_console()
    sys.exit(main())
