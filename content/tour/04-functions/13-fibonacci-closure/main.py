from typing import Callable


def fibonacci() -> Callable[[], int]:
    """Return a function that gives successive Fibonacci numbers.

    >>> f = fibonacci()
    >>> [f() for _ in range(6)]
    [0, 1, 1, 2, 3, 5]
    """
    def next_fib() -> int:
        return 0  # your code here

    return next_fib


if __name__ == "__main__":
    f = fibonacci()
    print([f() for _ in range(10)])
