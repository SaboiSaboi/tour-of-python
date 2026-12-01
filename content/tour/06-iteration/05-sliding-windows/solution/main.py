from collections import deque
from typing import Any, Iterable, Iterator


def windows(items: Iterable[Any], k: int) -> Iterator[tuple[Any, ...]]:
    """Yield each run of k consecutive items as a tuple.

    >>> list(windows([1, 2, 3, 4], 2))
    [(1, 2), (2, 3), (3, 4)]
    """
    if k < 1:
        raise ValueError("k must be at least 1")
    window: deque[Any] = deque(maxlen=k)
    for item in items:
        window.append(item)
        if len(window) == k:
            yield tuple(window)


if __name__ == "__main__":
    print(list(windows([1, 2, 3, 4, 5], 3)))
    print(list(windows("abcd", 2)))
