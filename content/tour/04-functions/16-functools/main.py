from functools import cache, partial

calls = 0


@cache
def fib(n: int) -> int:
    """The nth Fibonacci number, computed recursively but cached.

    >>> fib(10)
    55
    """
    global calls
    calls += 1
    return n if n < 2 else fib(n - 1) + fib(n - 2)


print(fib(80), f"{calls=}")  # 81 calls, not billions
print(fib.cache_info())

from_binary = partial(int, base=2)
print(from_binary("1011"))


def power(base: float, exp: int) -> float:
    """base to the power exp.

    >>> power(2, 3)
    8
    """
    return base**exp


square = partial(power, exp=2)
print(square(9))
