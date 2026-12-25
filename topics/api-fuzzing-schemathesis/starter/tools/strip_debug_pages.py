#!/usr/bin/env python3
"""Removes the HTML debug pages of the system under test from published cassettes: python tools/strip_debug_pages.py
[<file> ...] (default: every schemathesis-report/*/*/vcr-failures.yaml).

run_tests.py already strips them when an official run publishes (lib/report.py strip_html_bodies, FZ-03); this tool
cleans a cassette published before that, or found by check_fuzz.py CF-12. Each HTML body over 1 000 characters is
replaced by a one-line note with its size; request, status code and headers stay, so scripts/repro.py (status only)
still works. It lives in tools/, outside CODE_PATHS of scripts/lib/record.py: a tool placed in scripts/ after an
official run changes the code hash, and compare_draft.py then refuses the official run (tooling section 6).
Exit 0; prints the count per file."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "scripts" / "lib"))
import env  # noqa: E402
import report  # noqa: E402


def main(argv=None, root=ROOT):
    argv = sys.argv[1:] if argv is None else argv
    files = [Path(f) for f in argv] or sorted(Path(root).glob("schemathesis-report/*/*/vcr-failures.yaml"))
    total = 0
    for f in files:
        text, n = report.strip_html_bodies(f.read_text(encoding="utf-8"))
        if n:
            f.write_bytes(text.encode("utf-8"))
        total += n
        print(f"{f.as_posix()}: {n} trang HTML đã gỡ")
    print(f"strip_debug_pages: {total}")
    return 0


if __name__ == "__main__":
    env.utf8_console()
    sys.exit(main())
