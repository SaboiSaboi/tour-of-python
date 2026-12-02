"""Helpers that test files import: from checks import eq, close, raises, grows_like.

Every helper fails with a message that says what came back and what was wanted.
"""
from __future__ import annotations

import time
from typing import Any, Callable


def eq(got: Any, want: Any) -> None:
    """Fail unless got == want.

    >>> eq(1 + 1, 2)
    """
    assert got == want, f"\n    got:  {got!r}\n    want: {want!r}"


def close(got: float | None, want: float, tol: float = 1e-9) -> None:
    """Fail unless got is a number within tol of want (for floats).

    >>> close(0.1 + 0.2, 0.3)
    """
    assert got is not None and abs(got - want) < tol, f"\n    got:  {got!r}\n    want: {want!r}"


def raises(exc_type: type[BaseException], fn: Callable, *args: Any, **kwargs: Any) -> None:
    """Fail unless fn(*args, **kwargs) raises exc_type.

    >>> raises(ZeroDivisionError, lambda: 1 / 0)
    """
    try:
        fn(*args, **kwargs)
    except exc_type:
        return
    raise AssertionError(f"expected {exc_type.__name__}, nothing was raised")


# How much slower a function may get when its input is 8 times bigger.
# Linear code slows down about 8x and quadratic code about 64x, so the limits
# sit well between the classes to survive noisy timing in the browser.
_LIMITS_FOR_8X = {"O(1)": 3, "O(log n)": 4, "O(n)": 20, "O(n log n)": 28, "O(n^2)": 150}


# Browsers round their clock (about 0.1 ms, sometimes 1 ms) to block timing
# attacks. A fast call can read as 0 ms, which made fast code look like it
# slowed down hundreds of times. So each sample repeats the call until at
# least this much time has passed, and divides.
_MIN_SAMPLE_SECONDS = 0.02


def _best_time(fn: Callable, arg: Any, repeats: int) -> float:
    """Best time per call over several samples, each long enough to measure.

    >>> _best_time(len, [1, 2, 3], repeats=2) < 0.001
    True
    """
    best = float("inf")
    for _ in range(repeats):
        calls = 0
        start = time.perf_counter()
        while True:
            fn(arg)
            calls += 1
            elapsed = time.perf_counter() - start
            if elapsed >= _MIN_SAMPLE_SECONDS:
                break
        best = min(best, elapsed / calls)
    return best


def grows_like(target: str, fn: Callable[[Any], Any], make_input: Callable[[int], Any], n: int = 1000) -> None:
    """Fail if fn's run time grows faster than target as the input grows.

    Times fn on an input of size n, then on one 8 times bigger, and compares.
    make_input(size) must build a fresh worst-case input of that size.

    >>> grows_like("O(n)", sum, lambda size: list(range(size)), n=20000)
    """
    if target not in _LIMITS_FOR_8X:
        raise ValueError(f"target must be one of {list(_LIMITS_FOR_8X)}")
    small, big = make_input(n), make_input(8 * n)
    limit = _LIMITS_FOR_8X[target]
    # A busy machine (a CI runner, a browser tab in the background) can make
    # one sample slow, so measure up to 3 times before failing. Code that
    # really grows too fast is far over the limit on every try.
    for _ in range(3):
        t_small = max(_best_time(fn, small, repeats=5), 1e-6)
        t_big = _best_time(fn, big, repeats=2)
        ratio = t_big / t_small
        if ratio <= limit:
            return
    assert ratio <= limit, (
        f"\n    input 8x bigger made it {ratio:.0f}x slower ({t_small * 1000:.1f} ms -> {t_big * 1000:.1f} ms)."
        f"\n    {target} code should slow down by at most about {limit}x. Look for a loop inside a loop,"
        f"\n    or a list search (x in some_list) inside a loop."
    )
