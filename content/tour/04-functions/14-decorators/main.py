from functools import wraps
from typing import Any, Callable


def logged(func: Callable[..., Any]) -> Callable[..., Any]:
    """Print each call and its result.

    >>> logged(abs)(-2)
    abs(-2) -> 2
    2
    """
    @wraps(func)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        result = func(*args, **kwargs)
        shown = ", ".join([repr(a) for a in args] + [f"{k}={v!r}" for k, v in kwargs.items()])
        print(f"{func.__name__}({shown}) -> {result!r}")
        return result  # forget this and every call returns None

    return wrapper


@logged
def add(a: int, b: int = 0) -> int:
    """Add two numbers.

    >>> add.__wrapped__(1, 2)
    3
    """
    return a + b


total = add(2, b=3)
print(f"{total=}")
print(add.__name__, "|", add.__doc__.splitlines()[0])
