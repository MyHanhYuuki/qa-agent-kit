"""Red cases of db/load_snapshot.py that need no database: checksum, stripped lines, psql command, row counts."""
import hashlib
import json
from pathlib import Path

import pytest

import load_snapshot as ls

ROOT = Path(__file__).resolve().parents[2]


def test_fg50_checksum_mismatch_stops(tmp_path):
    f = tmp_path / "a.sql"
    f.write_bytes(b"select 1;\n")
    with pytest.raises(ls.SnapshotError, match="SHA-256"):
        ls.verify_sha256(f, "0" * 64)
    ls.verify_sha256(f, hashlib.sha256(b"select 1;\n").hexdigest())


def test_fg51_strip_removes_exactly_the_listed_lines():
    text = "a\nDROP DATABASE x;\nb\n\\c x;\nc\n"
    assert ls.strip_lines(text, ["DROP DATABASE x;", "\\c x;"]) == "a\nb\nc\n"


@pytest.mark.parametrize("text", ["a\nb\n", "DROP DATABASE x;\nDROP DATABASE x;\n"])
def test_fg51_listed_line_missing_or_repeated_stops(text):
    with pytest.raises(ls.SnapshotError):
        ls.strip_lines(text, ["DROP DATABASE x;"])


def test_fg52_psql_stops_on_the_first_error_and_ignores_psqlrc(monkeypatch):
    monkeypatch.delenv("QA_DOCKER_CONTEXT", raising=False)
    cmd = ls.psql_command("qa-db", "pagila")
    # R8C-12: the Docker context is always named (default "default"), never the current context of the machine
    assert cmd[:5] == ["docker", "--context", "default", "exec", "-i"]
    assert "ON_ERROR_STOP=1" in cmd and "-X" in cmd and cmd[cmd.index("-U") + 1] == "postgres"


def test_fg53_row_counts_different_from_the_pinned_snapshot_stop():
    with pytest.raises(ls.SnapshotError, match="public.actor"):
        ls.compare_counts({"public.actor": 200}, {"public.actor": 199})
    with pytest.raises(ls.SnapshotError, match="public.extra"):
        ls.compare_counts({"public.actor": 200}, {"public.actor": 200, "public.extra": 0})
    ls.compare_counts({"public.actor": 200}, {"public.actor": 200})


def test_snapshots_json_pins_every_file():
    data = json.loads((ROOT / "db" / "snapshots.json").read_text(encoding="utf-8"))
    assert data["datasets"], "no dataset"
    for name, ds in data["datasets"].items():
        assert ds["id"].startswith("DS-") and ds["row_counts"], name
        assert (ROOT / ds["prep"]).is_file(), ds["prep"]
        for f in ds["files"]:
            assert f["url"].startswith("https://") and len(f["sha256"]) == 64, f
            # pinned: a commit or a release tag in the URL, never a moving branch
            assert "/master/" not in f["url"] and "/main/" not in f["url"], f["url"]


class _Body:
    """urlopen() answer: a context manager whose read() gives the body in one chunk, then b""."""

    def __init__(self, data):
        self.data = [data, b""]

    def __enter__(self):
        return self

    def __exit__(self, *a):
        return False

    def read(self, n=-1):
        return self.data.pop(0) if self.data else b""


def test_fg64_corrupt_cached_file_is_downloaded_again_and_said_so(tmp_path, monkeypatch):
    # Lesson D7: a damaged file of db/downloads/ is not a stop; it is removed, downloaded again and the record says so
    good = b"select 1;\n"
    monkeypatch.setattr(ls.urllib.request, "urlopen", lambda url, timeout=0: _Body(good))
    dest = tmp_path / "a.sql"
    dest.write_bytes(b"select 2;\n")
    how = ls.download("https://snapshots.example/a.sql", dest, hashlib.sha256(good).hexdigest())
    assert dest.read_bytes() == good and "tải lại" in how and "SHA-256" in how
    assert ls.download("https://snapshots.example/a.sql", dest, hashlib.sha256(good).hexdigest()) == "có sẵn"


def test_fg64_download_with_another_checksum_stops_and_leaves_no_file(tmp_path, monkeypatch):
    # The negative case of step 0: a pin that the download does not match (snapshots.json of a temporary copy)
    monkeypatch.setattr(ls.urllib.request, "urlopen", lambda url, timeout=0: _Body(b"select 1;\n"))
    dest = tmp_path / "a.sql"
    with pytest.raises(ls.SnapshotError, match="SHA-256"):
        ls.download("https://snapshots.example/a.sql", dest, "0" * 64)
    assert list(tmp_path.iterdir()) == []
