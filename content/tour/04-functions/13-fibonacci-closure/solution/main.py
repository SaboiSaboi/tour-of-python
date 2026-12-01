from typing import Callable


def fibonacci() -> Callable[[], int]:
    """Return a function that gives successive Fibonacci numbers.

    >>> f = fibonacci()
    >>> [f() for _ in range(6)]
    [0, 1, 1, 2, 3, 5]
    """
    a, b = 0, 1

    def next_fib() -> int:
        nonlocal a, b
        result = a
        a, b = b, a + b
        return result

    return next_fib


if __name__ == "__main__":
    f = fibonacci()
    print([f() for _ in range(10)])
