count = 0


def bump() -> int:
    """Add one to the global count.

    >>> isinstance(bump(), int)
    True
    """
    global count
    count += 1
    return count


def make_tally() -> list[int]:
    """Show nonlocal: inner changes outer's variable.

    >>> make_tally()
    [1, 2, 3]
    """
    n = 0
    seen = []

    def step() -> None:
        nonlocal n
        n += 1
        seen.append(n)  # mutating is fine without nonlocal

    for _ in range(3):
        step()
    return seen


bump()
bump()
print(f"{count=}")
print(make_tally())
print(len("abc"))  # len comes from builtins
