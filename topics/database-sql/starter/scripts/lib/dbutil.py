"""Connections, baseline (rows + content hash per table), fingerprints, databases copied from a template.

Every identifier is composed with psycopg.sql (never string concatenation, rule SQL-4); every value is a parameter."""
import psycopg
from psycopg import sql

from lib import env

# Tables only (ordinary, partitioned parent); partitions are counted through their parent. Sequences are left out on
# purpose: nextval is not undone by a rollback, so comparing them would turn every insert test red (FG-14).
BASELINE_RELKINDS = ("r", "p")
SYSTEM_SCHEMAS = ("pg_catalog", "information_schema", "pg_toast")
DISPOSABLE_PREFIX = "qa_tmp_"
RUN_PREFIX = "qa_run_"


def connect(dbname, role="test", autocommit=False, root=env.ROOT):
    params = env.conn_params(role, dbname)
    env.assert_target(params["host"], params["port"], root=root)
    return psycopg.connect(**params, autocommit=autocommit)


def connect_admin(dbname, autocommit=False, root=env.ROOT):
    """Role postgres: loading snapshots and migrations only. Tests never call this (check_sql.py rule SQL-2)."""
    return connect(dbname, role="admin", autocommit=autocommit, root=root)


def tables(conn):
    rows = conn.execute(
        "select n.nspname, c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace "
        "where c.relkind = any(%s) and not c.relispartition and n.nspname <> all(%s) and n.nspname not like %s "
        "order by 1, 2", (list(BASELINE_RELKINDS), list(SYSTEM_SCHEMAS), "pg_temp%")).fetchall()
    return [(s, t) for s, t in rows if not s.startswith("pg_toast_temp")]


def rowcounts(conn):
    return {f"{s}.{t}": conn.execute(sql.SQL("select count(*) from {}").format(sql.Identifier(s, t))).fetchone()[0]
            for s, t in tables(conn)}


def snapshot(conn):
    """Baseline of every table of every user schema: row count and an order-independent hash of the content."""
    q = sql.SQL("select count(*), md5(coalesce(string_agg(md5(x::text), '' order by md5(x::text)), '')) from {} x")
    res = {}
    for s, t in tables(conn):
        n, h = conn.execute(q.format(sql.Identifier(s, t))).fetchone()
        res[f"{s}.{t}"] = {"rows": n, "hash": h}
    return res


def fingerprint(conn, table, exclude=()):
    """Hash of a table without the excluded columns (e.g. last_update set by a trigger, tooling section 4)."""
    schema, name = table.split(".", 1)
    cols = [r[0] for r in conn.execute(
        "select column_name from information_schema.columns where table_schema = %s and table_name = %s "
        "order by ordinal_position", (schema, name)).fetchall() if r[0] not in set(exclude)]
    if not cols:
        raise ValueError(f"{table}: không còn cột nào để so")
    row = sql.SQL("row({})").format(sql.SQL(", ").join(sql.Identifier(c) for c in cols))
    q = sql.SQL("select md5(coalesce(string_agg(md5({row}::text), '' order by md5({row}::text)), '')) from {t}").format(
        row=row, t=sql.Identifier(schema, name))
    return conn.execute(q).fetchone()[0]


def create_db(name, template, role="test"):
    """CREATE DATABASE needs autocommit (25001); qa_test copies a template marked IS_TEMPLATE and owns the copy."""
    with connect("postgres", role=role, autocommit=True) as c:
        c.execute(sql.SQL("create database {} template {}").format(sql.Identifier(name), sql.Identifier(template)))
    return name


def drop_db(name, role="test"):
    with connect("postgres", role=role, autocommit=True) as c:
        c.execute(sql.SQL("drop database if exists {} with (force)").format(sql.Identifier(name)))


def list_dbs(prefix, role="test"):
    with connect("postgres", role=role, autocommit=True) as c:
        return [r[0] for r in c.execute("select datname from pg_database where datname like %s order by 1",
                                        (prefix.replace("_", r"\_") + "%",)).fetchall()]


def server_info(conn):
    return {"server_version": conn.execute("show server_version").fetchone()[0]}
