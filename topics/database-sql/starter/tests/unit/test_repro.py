"""Red cases of scripts/repro.py (FG-66, lesson D13): the SQL of a bug runs N >= 2 times, each time on a new database
copied from the template, as the test role, through psql with verbose errors (SQLSTATE), and the output is kept."""
import json
import subprocess

import pytest

import repro

SQL = "\\set VERBOSITY verbose\nselect 1;\n"


@pytest.fixture
def proj(tmp_path, monkeypatch):
    (tmp_path / "db").mkdir()
    (tmp_path / "db" / "snapshots.json").write_text(json.dumps({"datasets": {"pagila": {}, "chinook": {}}}), encoding="utf-8")
    bug = tmp_path / "qa-runs" / "f" / "evidence" / "bugs" / "BUG-01"
    bug.mkdir(parents=True)
    (bug / "repro.sql").write_text(SQL, encoding="utf-8", newline="\n")
    monkeypatch.setenv("QA_DB_TEST_PASSWORD", "t" * 12)
    monkeypatch.setenv("QA_DB_ADMIN_PASSWORD", "a" * 12)
    return tmp_path


@pytest.mark.parametrize("argv", [["g", "BUG-01", "--dataset=pagila"], ["f", "BUG-1x", "--dataset=pagila"],
                                  ["f", "BUG-02", "--dataset=pagila"], ["f", "BUG-01", "--dataset=other"],
                                  ["f", "BUG-01", "--dataset=pagila", "--times=1"]])
def test_fg66_wrong_input_stops_before_any_database_work(proj, monkeypatch, argv):
    monkeypatch.setattr(repro.dbutil, "create_db", lambda *a, **k: pytest.fail("database touched"))
    assert repro.main(argv, root=proj) == 2


def test_fg66_psql_runs_as_the_test_role_without_a_password_on_the_command_line(monkeypatch):
    monkeypatch.delenv("QA_DOCKER_CONTEXT", raising=False)
    cmd = repro.psql_command("qa-db", "qa_tmp_repro_x")
    assert cmd[:3] == ["docker", "--context", "default"]
    assert cmd[cmd.index("-e") + 1] == "PGPASSWORD" and cmd[cmd.index("-U") + 1] == "qa_test"
    assert cmd[cmd.index("-h") + 1] == "127.0.0.1" and cmd[cmd.index("-d") + 1] == "qa_tmp_repro_x"
    assert "VERBOSITY=verbose" in cmd and "-X" in cmd
    assert not any("t" * 12 in c or "a" * 12 in c for c in cmd)


def fake_db(monkeypatch, fail_on=None):
    made, dropped, envs = [], [], []
    monkeypatch.setattr(repro.dockerutil, "container_info", lambda c: {})
    monkeypatch.setattr(repro.dockerutil, "verify", lambda *a: [])
    monkeypatch.setattr(repro.dbutil, "create_db", lambda name, tpl: made.append((name, tpl)))
    monkeypatch.setattr(repro.dbutil, "drop_db", lambda name: dropped.append(name))
    monkeypatch.setattr(repro, "server_line", lambda name: "PostgreSQL 18.7, vai qa_test")

    def run(cmd, input=None, stdout=None, stderr=None, env=None, timeout=None):
        envs.append(env)
        if fail_on is not None and len(envs) == fail_on:
            raise subprocess.TimeoutExpired(cmd, timeout)
        assert input == SQL.encode("utf-8")
        return subprocess.CompletedProcess(cmd, 0, stdout=b"ERROR:  23505: duplicate key value\r\n")
    monkeypatch.setattr(repro.subprocess, "run", run)
    return made, dropped, envs


def test_fg66_each_run_uses_a_new_copy_and_the_output_is_kept(proj, monkeypatch):
    made, dropped, envs = fake_db(monkeypatch)
    assert repro.main(["f", "BUG-01", "--dataset=pagila"], root=proj) == 0
    assert len(made) == 2 and len({n for n, _ in made}) == 2 and all(t == "pagila" for _, t in made)
    assert dropped == [n for n, _ in made]
    assert all(e["PGPASSWORD"] == "t" * 12 and "QA_DB_ADMIN_PASSWORD" not in e for e in envs)
    out = (proj / "qa-runs/f/evidence/bugs/BUG-01/repro-output.txt").read_bytes()
    assert b"\r\n" not in out
    text = out.decode("utf-8")
    assert "Lần 1/2" in text and "Lần 2/2" in text and text.count("23505") == 2 and "PostgreSQL 18.7" in text


def test_fg66_copy_is_dropped_when_a_run_fails(proj, monkeypatch):
    made, dropped, _ = fake_db(monkeypatch, fail_on=1)
    assert repro.main(["f", "BUG-01", "--dataset=pagila", "--times=3"], root=proj) == 1
    assert len(made) == 1 and dropped == [made[0][0]]


# FG-68 (RD-02): repro.sql is SQL plus a few harmless psql settings. Meta-commands that reach a shell, the environment,
# another database or a file are refused before any database work; the output never holds a password.
@pytest.mark.parametrize("text", [
    "\\! id -un\n", "\\getenv p PGPASSWORD\n", "\\connect postgres\n", "\\c postgres\n", "\\setenv X 1\n",
    "\\o /tmp/x\n", "\\copy t to program 'id'\n", "\\i other.sql\n", "\\gexec\n", "select 1 \\g |id\n",
    "select 1; \\! id\n", "\\set x `id`\n", "\\set a 1 \\! id\n", "  \\!id\n", "\\w /tmp/x\n", "\\ir x.sql\n",
])
def test_fg68_meta_commands_outside_the_allowlist_are_refused(text):
    assert repro.meta_issues(text)


@pytest.mark.parametrize("text", [
    "\\set ON_ERROR_STOP on\nselect 1;\n", "\\set VERBOSITY verbose\n\\echo trước\n\\pset null '(null)'\n",
    "-- BUG-01: tiêu đề (AC-1)\n\\unset ON_ERROR_STOP\nbegin;\nselect 2;\nrollback;\n", "\\x on\n\\timing off\n",
])
def test_fg68_control_allowlisted_settings_pass(text):
    assert repro.meta_issues(text) == []


def test_fg68_repro_with_a_meta_command_stops_before_any_database_work(proj, monkeypatch):
    (proj / "qa-runs/f/evidence/bugs/BUG-01/repro.sql").write_text("\\getenv p PGPASSWORD\n\\echo :p\n", encoding="utf-8")
    monkeypatch.setattr(repro.dbutil, "create_db", lambda *a, **k: pytest.fail("database touched"))
    monkeypatch.setattr(repro.dockerutil, "container_info", lambda c: pytest.fail("docker touched"))
    assert repro.main(["f", "BUG-01", "--dataset=pagila"], root=proj) == 2


def test_fg68_psql_runs_as_an_unprivileged_user_of_the_container(monkeypatch):
    cmd = repro.psql_command("qa-db", "qa_tmp_repro_x")
    assert cmd[cmd.index("-u") + 1] == "65534:65534"
    assert "POSTGRES_PASSWORD=" in cmd


def test_fg68_docker_gets_a_scrubbed_environment_and_the_output_hides_passwords(proj, monkeypatch):
    monkeypatch.setenv("SOME_API_TOKEN", "s" * 16)
    made, dropped, envs = fake_db(monkeypatch)

    def run(cmd, input=None, stdout=None, stderr=None, env=None, timeout=None):
        envs.append(env)
        return subprocess.CompletedProcess(cmd, 0, stdout=("t" * 12 + " " + "a" * 12 + " " + "s" * 16 + "\n").encode())
    monkeypatch.setattr(repro.subprocess, "run", run)
    assert repro.main(["f", "BUG-01", "--dataset=pagila"], root=proj) == 0
    assert all(set(e) - {"PGPASSWORD"} <= {k for k in e if repro.KEEP_ENV.fullmatch(k)} for e in envs)
    assert all("SOME_API_TOKEN" not in e and "QA_DB_ADMIN_PASSWORD" not in e for e in envs)
    text = (proj / "qa-runs/f/evidence/bugs/BUG-01/repro-output.txt").read_text(encoding="utf-8")
    assert "t" * 12 not in text and "a" * 12 not in text and "s" * 16 not in text and text.count("***") >= 6
