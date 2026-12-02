from typing import Any, Iterable, Iterator


def chunks(items: Iterable[Any], size: int) -> Iterator[list[Any]]:
    """Yield non-overlapping lists of up to size items from items.

    >>> list(chunks([1, 2, 3, 4, 5], 2))
    [[1, 2], [3, 4], [5]]
    """
    return iter([])  # your code here: replace with a generator that yields chunks


if __name__ == "__main__":
    print(list(chunks(range(7), 3)))
    print(list(chunks("abcdefg", 2)))
