from functools import wraps
from typing import Any, Callable


def count_calls(func: Callable[..., Any]) -> Callable[..., Any]:
    """Decorator: count calls in a `calls` attribute.

    >>> @count_calls
    ... def hello(name: str) -> str:
    ...     return "hi " + name
    >>> hello("ada"), hello.calls
    ('hi ada', 1)
    """
    @wraps(func)
    def wrapper(*args: Any, **kwargs: Any) -> Any:
        wrapper.calls += 1
        return func(*args, **kwargs)

    wrapper.calls = 0
    return wrapper


if __name__ == "__main__":

    @count_calls
    def area(width: float, height: float = 1.0) -> float:
        """Area of a rectangle."""
        return width * height

    print(area(3, 4), area(2, height=5))
    print(area.__name__, area.calls)
