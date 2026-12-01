from typing import Iterable, Iterator


def merge(a: Iterable[int], b: Iterable[int]) -> Iterator[int]:
    """Yield the items of two sorted iterables in sorted order.

    >>> list(merge([1, 4, 9], [2, 3, 10]))
    [1, 2, 3, 4, 9, 10]
    """
    done = object()
    it_a, it_b = iter(a), iter(b)
    x, y = next(it_a, done), next(it_b, done)
    while x is not done and y is not done:
        if y < x:
            yield y
            y = next(it_b, done)
        else:
            yield x
            x = next(it_a, done)
    if x is not done:
        yield x
        yield from it_a
    if y is not done:
        yield y
        yield from it_b


if __name__ == "__main__":
    print(list(merge([1, 4, 9], [2, 3, 10])))
    print(list(merge([], [5, 6])))
