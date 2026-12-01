from typing import Callable


def top_k(counts: dict[str, int], k: int) -> list[str]:
    """The k keys with the highest counts.

    >>> top_k({"a": 3, "b": 9, "c": 5}, 2)
    ['b', 'c']
    """
    return sorted(counts, key=counts.get, reverse=True)[:k]


def first_match(items: list[int], test: Callable[[int], bool]) -> int | None:
    """First item that passes test, or None.

    >>> first_match([1, 4, 6], lambda n: n % 2 == 0)
    4
    """
    for item in items:
        if test(item):
            return item
    return None


def pair_up(a, b):
    """Make a pair. Try adding hints.

    >>> pair_up(1, "x")
    (1, 'x')
    """
    return (a, b)


print(top_k({"a": 3, "b": 9, "c": 5}, 2))
print(first_match([1, 3], lambda n: n > 5))
print(first_match("abc", lambda c: c > "a"))  # a str, not list[int]: runs anyway
print(top_k.__annotations__)
