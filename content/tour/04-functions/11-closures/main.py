from typing import Callable


def make_multiplier(factor: int) -> Callable[[int], int]:
    """Return a function that multiplies by factor.

    >>> make_multiplier(3)(5)
    15
    """
    def multiply(x: int) -> int:
        return x * factor

    return multiply


def make_counter() -> Callable[[], int]:
    """Return a function that counts its calls.

    >>> c = make_counter()
    >>> c(), c()
    (1, 2)
    """
    count = 0

    def counter() -> int:
        nonlocal count
        count += 1
        return count

    return counter


triple = make_multiplier(3)
double = make_multiplier(2)
print(triple(5), double(5))

tick = make_counter()
print(tick(), tick(), tick())
