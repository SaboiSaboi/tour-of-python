from typing import Iterator


def countdown(n: int) -> Iterator[int]:
    """Yield n, n-1, ..., 1.

    >>> list(countdown(2))
      start
      about to yield 2
      about to yield 1
      finished
    [2, 1]
    """
    print("  start")
    while n > 0:
        print(f"  about to yield {n}")
        yield n
        n -= 1
    print("  finished")


gen = countdown(3)
print(type(gen).__name__)  # nothing has run yet
print("got", next(gen))
print("got", next(gen))
for value in gen:  # picks up where it left off
    print("loop got", value)
