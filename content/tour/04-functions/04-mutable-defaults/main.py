def add_buggy(item: str, items: list[str] = []) -> list[str]:
    """Append item to items. BUG: the default list is shared.

    >>> add_buggy("x", [])
    ['x']
    """
    items.append(item)
    return items


def add_fixed(item: str, items: list[str] | None = None) -> list[str]:
    """Append item to items, using a fresh list if none is given.

    >>> add_fixed("x")
    ['x']
    """
    if items is None:
        items = []
    items.append(item)
    return items


print(add_buggy("a"))
print(add_buggy("b"))  # ['a', 'b']: the same list again
print(add_buggy.__defaults__)  # the shared list lives here

print(add_fixed("a"))
print(add_fixed("b"))
