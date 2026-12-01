from functools import wraps
from typing import Any, Callable


def repeat(times: int) -> Callable[[Callable[..., Any]], Callable[..., list[Any]]]:
    """Make a decorator that calls the function `times` times.

    >>> repeat(2)(lambda: "hi")()
    ['hi', 'hi']
    """
    def decorator(func: Callable[..., Any]) -> Callable[..., list[Any]]:
        @wraps(func)
        def wrapper(*args: Any, **kwargs: Any) -> list[Any]:
            return [func(*args, **kwargs) for _ in range(times)]

        return wrapper

    return decorator


@repeat(3)
def roll(sides: int) -> str:
    """Pretend to roll a die.

    >>> roll.__wrapped__(6)
    'rolled a d6'
    """
    return f"rolled a d{sides}"


print(roll(6))
# Without the @ syntax, the same thing reads:
shout = repeat(2)(str.upper)
print(shout("hey"))
