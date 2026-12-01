"""Check every exercise in content/: starters must fail, solutions must pass.

Run from anywhere:

    python3 runner/check_all.py

- Tour lessons with test_main.py and a solution/ folder: the starter must fail
  and the solution must pass.
- Tour lessons without a test: run as a script. A crash is reported as a note,
  because some lessons crash on purpose (reading tracebacks).
- Challenges (debugging, performance, algorithms): the starter must fail and
  the solution must pass.
- Design challenges: meta.json must have a worksheet and a checklist, and
  reference.md must exist.

Exits 1 if anything is wrong.
"""

from __future__ import annotations

import json
import subprocess
import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RUNNER = ROOT / "runner" / "runner.py"
CONTENT = ROOT / "content"
TIMEOUT_SECONDS = 300


@dataclass
class Result:
    """One line of the summary table.

    >>> Result("tour/04-functions/01-functions", "exercise", True, "").ok
    True
    """

    name: str
    kind: str
    ok: bool
    detail: str


def run_runner(folder: Path, solution: bool) -> tuple[int, str]:
    """Run runner.py on a folder and return (exit code, output).

    A timeout comes back as exit code -1.

    >>> code, out = run_runner(CONTENT / "challenges" / "debugging" / "wont-run", solution=True)
    >>> code
    0
    """
    args = [sys.executable, str(RUNNER), str(folder)]
    if solution:
        args.append("--solution")
    try:
        proc = subprocess.run(args, capture_output=True, text=True, timeout=TIMEOUT_SECONDS)
    except subprocess.TimeoutExpired:
        return -1, f"timed out after {TIMEOUT_SECONDS}s"
    return proc.returncode, proc.stdout + proc.stderr


def last_line(text: str) -> str:
    """The last non-empty line of some output, for the summary table.

    >>> last_line("PASS a\\nFAIL b\\n1/2 passed\\n")
    '1/2 passed'
    >>> last_line("")
    ''
    """
    lines = [line for line in text.strip().splitlines() if line.strip()]
    return lines[-1].strip() if lines else ""


def check_exercise(folder: Path, name: str, kind: str) -> Result:
    """Starter must fail (non-zero exit) and solution must pass (exit 0).

    >>> check_exercise(CONTENT / "challenges" / "debugging" / "wont-run", "x", "debugging").ok
    True
    """
    if not (folder / "solution").is_dir():
        return Result(name, kind, False, "no solution/ folder")
    code, out = run_runner(folder, solution=False)
    if code == 0:
        return Result(name, kind, False, "starter passes, it should fail")
    if code == -1:
        return Result(name, kind, False, f"starter {out}")
    code, out = run_runner(folder, solution=True)
    if code != 0:
        return Result(name, kind, False, f"solution fails: {last_line(out)}")
    return Result(name, kind, True, f"solution {last_line(out)}")


def check_script(folder: Path, name: str) -> Result:
    """A lesson with no test: it must run. A crash is a note, not a failure.

    >>> check_script(CONTENT / "tour" / "01-welcome" / "01-hello", "x").ok
    True
    """
    code, out = run_runner(folder, solution=False)
    if code == -1:
        return Result(name, "script", False, out)
    try:
        report = json.loads(out)
    except json.JSONDecodeError:
        return Result(name, "script", False, f"runner gave no report: {last_line(out)}")
    if report.get("ok"):
        return Result(name, "script", True, "runs")
    return Result(name, "script", True, f"note: crashes ({last_line(report.get('error', ''))}), fine if on purpose")


def check_design(folder: Path, name: str) -> Result:
    """Design challenges have no code. Check the files the app needs.

    >>> check_design(CONTENT / "challenges" / "design" / "link-shortener", "x").ok
    True
    """
    problems = []
    meta_path = folder / "meta.json"
    meta = json.loads(meta_path.read_text()) if meta_path.exists() else {}
    if not meta:
        problems.append("no meta.json")
    if not meta.get("worksheet"):
        problems.append("meta.json has no worksheet")
    if not meta.get("checklist"):
        problems.append("meta.json has no checklist")
    if not (folder / "reference.md").exists():
        problems.append("no reference.md")
    if not (folder / "TICKET.md").exists():
        problems.append("no TICKET.md")
    return Result(name, "design", not problems, "; ".join(problems) or "worksheet, checklist, reference")


def subfolders(path: Path) -> list[Path]:
    """Sorted child folders, skipping solution/ and __pycache__.

    >>> [p.name for p in subfolders(CONTENT / "challenges")][:2]
    ['algorithms', 'debugging']
    """
    if not path.is_dir():
        return []
    return sorted(p for p in path.iterdir() if p.is_dir() and p.name not in {"solution", "__pycache__"})


def check_all() -> list[Result]:
    """Check every lesson and challenge under content/.

    >>> all(isinstance(r, Result) for r in check_all())
    True
    """
    results = []
    for chapter in subfolders(CONTENT / "tour"):
        for lesson in subfolders(chapter):
            name = f"tour/{chapter.name}/{lesson.name}"
            if (lesson / "test_main.py").exists():
                results.append(check_exercise(lesson, name, "exercise"))
            else:
                results.append(check_script(lesson, name))
    for track in subfolders(CONTENT / "challenges"):
        for challenge in subfolders(track):
            name = f"challenges/{track.name}/{challenge.name}"
            if track.name == "design":
                results.append(check_design(challenge, name))
            else:
                results.append(check_exercise(challenge, name, track.name))
    return results


def main() -> None:
    results = check_all()
    width = max((len(r.name) for r in results), default=10)
    for r in results:
        mark = "ok  " if r.ok else "FAIL"
        print(f"{mark}  {r.name:<{width}}  {r.kind:<11}  {r.detail}")
    failed = [r for r in results if not r.ok]
    print(f"\n{len(results) - len(failed)} of {len(results)} ok")
    raise SystemExit(1 if failed else 0)


if __name__ == "__main__":
    main()
