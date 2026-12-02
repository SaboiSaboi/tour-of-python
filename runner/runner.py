"""Runs a learner's code and tests. Used in the browser (Pyodide) and locally.

The browser worker writes the exercise files into a folder, then calls
run_script() or run_tests() and gets back a JSON string.

Locally, the same code checks a content folder from the command line:

    python3 runner/runner.py content/challenges/debugging/wont-run
    python3 runner/runner.py content/challenges/debugging/wont-run --solution
"""
from __future__ import annotations

import contextlib
import importlib
import io
import json
import os
import runpy
import sys
import time
import traceback

HERE = os.path.dirname(os.path.abspath(__file__))

# Plain-English first aid for each error type, shown under the traceback.
HINTS = {
    "SyntaxError": "Python can't read the file, so nothing runs. Look at the line shown and the one before it: a missing colon, an unclosed bracket or quote, or = where == was meant.",
    "IndentationError": "The lines inside a def, if, for or while must be indented one level further than that line, and lines in the same block must line up.",
    "NameError": "A name is used before it exists. Check the spelling, and check it was defined or imported above this line.",
    "TypeError": "A value is the wrong type for what's being done to it, like adding a str to an int, or calling a function with the wrong number of arguments.",
    "AttributeError": "The value doesn't have that method or field. Print type(value) to see what it really is. Often it's None.",
    "KeyError": "The dict doesn't have that key. Print the dict's keys, or use .get() if a missing key is normal.",
    "IndexError": "The position is past the end of the list. Remember the last index is len(x) - 1.",
    "ValueError": "The type is right but the value isn't, like int('abc') or unpacking the wrong number of items.",
    "ZeroDivisionError": "Something divides by zero. Check for an empty list before taking an average.",
    "ModuleNotFoundError": "The import name doesn't match a file. Check the spelling of the module.",
    "RecursionError": "A function keeps calling itself. Check that the base case is reached.",
    "AssertionError": "The code ran, but gave a different answer from the test's. Compare got and want.",
}


def _hint(exc: BaseException) -> str:
    for cls in type(exc).__mro__:
        if cls.__name__ in HINTS:
            return HINTS[cls.__name__]
    return ""


def _short_tb(exc: BaseException, workdir: str) -> str:
    """Traceback with the runner's own frames removed, and paths shortened."""
    frames = [f for f in traceback.extract_tb(exc.__traceback__) if f.filename.startswith(workdir)]
    lines = ["Traceback (most recent call last):\n"]
    lines += traceback.format_list(frames)
    lines += traceback.format_exception_only(type(exc), exc)
    return "".join(lines).replace(workdir + os.sep, "")


def _forget_modules(workdir: str) -> None:
    """Drop modules loaded from workdir so edited files are re-read."""
    for name, mod in list(sys.modules.items()):
        path = getattr(mod, "__file__", None) or ""
        if path.startswith(workdir):
            del sys.modules[name]


def _prepare(workdir: str) -> None:
    workdir = os.path.abspath(workdir)
    # The browser rewrites files in the same folder within milliseconds, which
    # can fool the .pyc cache into running an old version.
    sys.dont_write_bytecode = True
    for p in (HERE, workdir):
        if p in sys.path:
            sys.path.remove(p)
        sys.path.insert(0, p)
    _forget_modules(workdir)
    importlib.invalidate_caches()
    os.chdir(workdir)


class _SleepSelector:
    """Stands in for a selector. Nothing here waits on files or sockets, so
    waiting for the next timer is just sleeping until it's due."""

    def select(self, timeout: float | None = None) -> list:
        if timeout is None:
            # Nothing is ready and no timer is set, so nothing can ever wake up.
            raise RuntimeError("asyncio is waiting for something that will never happen, like a Future nothing sets or a Queue nothing fills.")
        if timeout > 0:
            time.sleep(timeout)
        return []

    def close(self) -> None:
        pass


def _blocking_loop():
    """An event loop that blocks while it waits, by sleeping.

    >>> import asyncio
    >>> asyncio.run(asyncio.sleep(0, "done"), loop_factory=_blocking_loop)
    'done'
    """
    import asyncio

    class BlockingEventLoop(asyncio.BaseEventLoop):
        blocking = True

        def __init__(self) -> None:
            super().__init__()
            self._selector = _SleepSelector()

        def _process_events(self, event_list: list) -> None:
            pass

        def _write_to_self(self) -> None:
            pass

    return BlockingEventLoop()


def use_blocking_event_loop() -> None:
    """Make asyncio.run() block until done, the same in every browser.

    Pyodide's own loop needs WebAssembly stack switching to do that. Safari
    and many phones lack it, and Safari versions that have it fail with
    SuspendError. This loop sleeps until the next timer instead, which a
    worker is allowed to do. The browser worker calls it once, before any
    learner code runs.
    """
    import asyncio

    original = asyncio.run

    def run(main, *, debug=None, loop_factory=None):  # noqa: ANN001, ANN202  same signature as asyncio.run
        # Pyodide marks its own loop as always running, and asyncio.run()
        # refuses to start inside a running loop. Step aside for this run.
        # Inside one of our own loops, let asyncio.run() raise as usual.
        outer = asyncio.events._get_running_loop()
        if getattr(outer, "blocking", False):
            return original(main, debug=debug, loop_factory=loop_factory)
        asyncio.events._set_running_loop(None)
        try:
            return original(main, debug=debug, loop_factory=loop_factory or _blocking_loop)
        finally:
            asyncio.events._set_running_loop(outer)

    run.__doc__ = original.__doc__
    asyncio.run = run


def run_script(workdir: str, filename: str) -> str:
    """Run one file as a program. Returns JSON: {ok, output, error, hint}."""
    workdir = os.path.abspath(workdir)
    _prepare(workdir)
    out = io.StringIO()
    result = {"ok": True, "output": "", "error": "", "hint": ""}
    start = time.perf_counter()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            runpy.run_path(os.path.join(workdir, filename), run_name="__main__")
    except SystemExit:
        pass
    except BaseException as exc:  # noqa: BLE001  learner code can raise anything
        result.update(ok=False, error=_short_tb(exc, workdir), hint=_hint(exc))
    result["output"] = out.getvalue()
    result["seconds"] = round(time.perf_counter() - start, 3)
    return json.dumps(result)


def run_tests(workdir: str, test_file: str) -> str:
    """Import test_file and call each test_ function in order.

    Returns JSON: {loaded, error, hint, tests: [{name, passed, output, error, hint, seconds}], passed, total}
    """
    workdir = os.path.abspath(workdir)
    _prepare(workdir)
    module_name = os.path.splitext(test_file)[0]
    report = {"loaded": True, "error": "", "hint": "", "tests": [], "passed": 0, "total": 0}

    out = io.StringIO()
    try:
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
            module = importlib.import_module(module_name)
    except BaseException as exc:  # noqa: BLE001
        report.update(loaded=False, error=_short_tb(exc, workdir), hint=_hint(exc), output=out.getvalue())
        return json.dumps(report)

    tests = [(n, f) for n, f in vars(module).items() if n.startswith("test_") and callable(f)]
    for name, fn in tests:
        out = io.StringIO()
        entry = {"name": name, "passed": True, "output": "", "error": "", "hint": ""}
        start = time.perf_counter()
        try:
            with contextlib.redirect_stdout(out), contextlib.redirect_stderr(out):
                fn()
        except BaseException as exc:  # noqa: BLE001
            entry.update(passed=False, error=_short_tb(exc, workdir), hint=_hint(exc))
        entry["seconds"] = round(time.perf_counter() - start, 3)
        entry["output"] = out.getvalue()
        report["tests"].append(entry)

    report["total"] = len(tests)
    report["passed"] = sum(t["passed"] for t in report["tests"])
    return json.dumps(report)


def _cli() -> None:
    import shutil
    import tempfile

    folder = os.path.abspath(sys.argv[1])
    use_solution = "--solution" in sys.argv
    meta_path = os.path.join(folder, "meta.json")
    if os.path.exists(meta_path):
        with open(meta_path) as f:
            meta = json.load(f)
    else:  # a tour lesson: main.py, plus test_main.py if it has an exercise
        meta = {"files": ["main.py"]}
        if os.path.exists(os.path.join(folder, "test_main.py")):
            meta["test"] = "test_main.py"
    with tempfile.TemporaryDirectory() as tmp:
        for name in os.listdir(folder):
            if name.endswith(".py"):
                shutil.copy(os.path.join(folder, name), tmp)
        if use_solution:
            sol = os.path.join(folder, "solution")
            for name in os.listdir(sol):
                if name.endswith(".py"):
                    shutil.copy(os.path.join(sol, name), tmp)
        if "test" not in meta:
            print(json.dumps(json.loads(run_script(tmp, meta["files"][0])), indent=2))
            return
        report = json.loads(run_tests(tmp, meta["test"]))
    if not report["loaded"]:
        print(report["error"])
        raise SystemExit(1)
    for t in report["tests"]:
        print(("PASS " if t["passed"] else "FAIL ") + t["name"] + f"  ({t['seconds']}s)")
        if not t["passed"]:
            print("    " + t["error"].strip().splitlines()[-1])
    print(f"{report['passed']}/{report['total']} passed")
    raise SystemExit(0 if report["passed"] == report["total"] else 1)


if __name__ == "__main__":
    _cli()
