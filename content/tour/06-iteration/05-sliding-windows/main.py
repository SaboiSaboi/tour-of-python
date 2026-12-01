from collections import deque
from typing import Any, Iterable, Iterator


def windows(items: Iterable[Any], k: int) -> Iterator[tuple[Any, ...]]:
    """Yield each run of k consecutive items as a tuple.

    >>> list(windows([1, 2, 3, 4], 2))
    [(1, 2), (2, 3), (3, 4)]
    """
    return iter([])  # your code here: replace with a loop that yields


if __name__ == "__main__":
    print(list(windows([1, 2, 3, 4, 5], 3)))
    print(list(windows("abcd", 2)))
