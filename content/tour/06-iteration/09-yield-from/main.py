from typing import Any, Generator, Iterator


def walk(items: list[Any]) -> Iterator[Any]:
    """Yield every non-list item in a nested list, lazily.

    >>> list(walk([1, [2, [3]], 4]))
    [1, 2, 3, 4]
    """
    for item in items:
        if isinstance(item, list):
            yield from walk(item)
        else:
            yield item


def averager() -> Generator[float, float, None]:
    """Receive numbers with send, yield the running average.

    >>> avg = averager(); next(avg)
    0.0
    >>> avg.send(4.0), avg.send(8.0)
    (4.0, 6.0)
    """
    total, count = 0.0, 0
    average = 0.0
    while True:
        value = yield average
        total += value
        count += 1
        average = total / count


print(list(walk(["a", ["b", ["c", ["d"]]], "e"])))

avg = averager()
next(avg)  # run to the first yield
print(avg.send(10.0))
print(avg.send(20.0))
print(avg.send(60.0))
