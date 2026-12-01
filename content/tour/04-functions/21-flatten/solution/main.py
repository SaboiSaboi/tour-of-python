from typing import Any


def flatten(items: list[Any]) -> list[int]:
    """All numbers in a nested list, in order.

    >>> flatten([1, [2, [3, 4]], 5])
    [1, 2, 3, 4, 5]
    """
    result: list[int] = []
    for item in items:
        if isinstance(item, list):
            result.extend(flatten(item))
        else:
            result.append(item)
    return result


if __name__ == "__main__":
    print(flatten([1, [2, [3, 4]], 5]))
    print(flatten([[[[7]]], [], 8]))
