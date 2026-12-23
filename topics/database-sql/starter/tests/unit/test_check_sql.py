"""One red case per rule of scripts/check_sql.py, and a clean file that passes every rule."""
from pathlib import Path

import pytest

import check_sql

ROOT = Path(__file__).resolve().parents[2]

HEAD = '''import pytest
from psycopg import sql

pytestmark = pytest.mark.feature("f1")
'''

CLEAN = HEAD + '''

@pytest.mark.tc("TC-001")
@pytest.mark.sut("public.film_in_stock")
def test_function(pagila, q):
    got = q.sut(pagila, "select * from public.film_in_stock(%s, %s)", (1, 1))
    want = q.oracle(pagila, "select inventory_id from public.inventory where film_id = %s", (1,))
    assert got == want


@pytest.mark.tc("TC-002")
@pytest.mark.invariant("INV-01")
def test_invariant(chinook, neg):
    rows = chinook.execute("select invoice_id from public.invoice where total < %s", (0,)).fetchall()
    assert rows == []
    neg(chinook, "select invoice_id from public.invoice where total < %s", (0,),
        "update public.invoice set total = %s where invoice_id = %s", (-1, 1))


@pytest.mark.tc("TC-003")
def test_identifier(pagila):
    pagila.execute(sql.SQL("select count(*) from {}").format(sql.Identifier("public", "film")))
'''


def rules(text, name="tests/test_x_example.py"):
    return sorted({r for r, _, _ in check_sql.check_source(name, text)})


def test_clean_file_passes_every_rule():
    assert check_sql.check_source("tests/test_x_example.py", CLEAN) == []


def test_sql1_oracle_calls_the_object_under_test():
    bad = CLEAN.replace('"select inventory_id from public.inventory where film_id = %s", (1,)',
                        '"select film_in_stock(%s, %s)", (1, 1)')
    assert rules(bad) == ["SQL-1"]


def test_sql1_oracle_is_the_same_sql_as_the_sut():
    bad = CLEAN.replace('"select inventory_id from public.inventory where film_id = %s", (1,)',
                        '"SELECT *  FROM public.film_in_stock(%s, %s)", (1, 1)')
    assert rules(bad) == ["SQL-1"]


@pytest.mark.parametrize("line", [
    'import os\nPW = os.environ["QA_DB_ADMIN_PASSWORD"]\n',
    'import psycopg\nc = psycopg.connect(host="127.0.0.1", user="postgres")\n',
    'from lib.dbutil import connect_admin\n',
    'X = "SET ROLE postgres"\n',
])
def test_sql2_superuser_connection_in_tests(line):
    assert "SQL-2" in rules(CLEAN + line)


def test_sql2_applies_to_conftest_too():
    assert "SQL-2" in rules('from lib.dbutil import connect_admin\n', name="tests/conftest.py")


def test_sql3_invariant_without_negative_control():
    bad = CLEAN.replace('    neg(chinook, "select invoice_id from public.invoice where total < %s", (0,),\n'
                        '        "update public.invoice set total = %s where invoice_id = %s", (-1, 1))\n', '')
    assert rules(bad) == ["SQL-3"]


@pytest.mark.parametrize("expr", [
    'f"select * from public.film where film_id = {fid}"',
    '"select * from public.film where film_id = " + str(fid)',
    '"select * from public.film where film_id = %s" % fid',
    '"select * from public.film where film_id = {}".format(fid)',
])
def test_sql4_sql_built_from_data(expr):
    bad = CLEAN + f'''

@pytest.mark.tc("TC-009")
def test_concat(pagila):
    fid = 1
    pagila.execute({expr})
'''
    assert rules(bad) == ["SQL-4"]


def test_sql4_sql_literal_in_a_variable_then_concatenated():
    bad = CLEAN + '''

@pytest.mark.tc("TC-009")
def test_concat(pagila):
    fid = 1
    base = "select * from public.film where film_id = "
    pagila.execute(base + str(fid))
'''
    assert rules(bad) == ["SQL-4"]


def test_sql2_admin_role_as_positional_argument():
    assert "SQL-2" in rules(CLEAN + 'from lib import dbutil\nc = dbutil.connect("x", "admin")\n')


def test_sql4_f_string_sql_in_a_variable():
    bad = CLEAN + '''

@pytest.mark.tc("TC-009")
def test_concat(pagila):
    fid = 1
    query = f"delete from public.film where film_id = {fid}"
    pagila.execute(query)
'''
    assert rules(bad) == ["SQL-4"]


def test_sql5_test_without_feature_or_tc_marker():
    assert rules(CLEAN.replace('pytestmark = pytest.mark.feature("f1")', "")) == ["SQL-5"]
    assert rules(CLEAN.replace('@pytest.mark.tc("TC-003")\n', "")) == ["SQL-5"]


@pytest.mark.parametrize("stmt", ["pagila.commit()", "pagila.autocommit = True", 'pagila.execute("commit")'])
def test_sql6_commit_on_a_rollback_fixture(stmt):
    bad = CLEAN + f'''

@pytest.mark.tc("TC-009")
def test_commit(pagila):
    {stmt}
'''
    assert rules(bad) == ["SQL-6"]


def test_allow_comment_needs_a_reason():
    line = '    pagila.commit()  # check-sql: allow SQL-6'
    bad = "\n".join([CLEAN, "", '@pytest.mark.tc("TC-009")', "def test_commit(pagila):", line, ""])
    assert rules(bad) == ["SQL-6"]
    assert rules(bad.replace("allow SQL-6", "allow SQL-6: lý do ghi ở data-plan")) == []


def test_unit_tests_are_not_checked():
    assert check_sql.check_tree(ROOT, files=["tests/unit/test_check_sql.py"]) == []


def test_starter_tests_pass_the_checker():
    assert check_sql.check_tree(ROOT) == []
