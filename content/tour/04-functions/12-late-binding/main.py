from typing import Callable


def make_adder(n: int) -> Callable[[], int]:
    """Return a function that returns n. Each call gets its own n.

    >>> make_adder(4)()
    4
    """
    return lambda: n


buggy = [lambda: i for i in range(3)]
print("buggy:  ", [f() for f in buggy])

fixed_default = [lambda i=i: i for i in range(3)]
print("default:", [f() for f in fixed_default])

fixed_helper = [make_adder(i) for i in range(3)]
print("helper: ", [f() for f in fixed_helper])
