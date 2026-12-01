from collections.abc import Callable


def what_happens(action: Callable[[], object]) -> str:
    """Run action and name the exception it raises, if any.

    >>> what_happens(lambda: {}["k"])
    "KeyError: 'k'"
    """
    try:
        action()
    except Exception as e:
        return f"{type(e).__name__}: {e}"
    return "no error"


def countdown(n: int) -> int:
    """A recursive function with no base case.

    >>> what_happens(lambda: countdown(3)).split(":")[0]
    'RecursionError'
    """
    return countdown(n - 1)


user = None
cases: list[Callable[[], object]] = [
    lambda: {"a": 1}["b"],
    lambda: [1, 2, 3][3],
    lambda: "total: " + 5,
    lambda: user.name,
    lambda: int("12.5"),
    lambda: countdown(10),
    lambda: sum([]) / len([]),
]
for case in cases:
    print(what_happens(case))
