from typing import Callable


def add(a: float, b: float) -> float:
    """Add two numbers.

    >>> add(2, 3)
    5
    """
    return a + b


def mul(a: float, b: float) -> float:
    """Multiply two numbers.

    >>> mul(2, 3)
    6
    """
    return a * b


OPS: dict[str, Callable[[float, float], float]] = {"+": add, "*": mul}


def apply_twice(f: Callable[[float, float], float], x: float) -> float:
    """Compute f(f(x, x), x).

    >>> apply_twice(add, 1)
    3
    """
    return f(f(x, x), x)


print(OPS["+"](2, 3), OPS["*"](2, 3))
print(apply_twice(mul, 2))
also_add = add
print(also_add is add, also_add.__name__)
