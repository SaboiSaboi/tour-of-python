from typing import Any


def flatten(items: list[Any]) -> list[int]:
    """All numbers in a nested list, in order.

    >>> flatten([1, [2, [3, 4]], 5])
    [1, 2, 3, 4, 5]
    """
    return []  # your code here


if __name__ == "__main__":
    print(flatten([1, [2, [3, 4]], 5]))
    print(flatten([[[[7]]], [], 8]))
