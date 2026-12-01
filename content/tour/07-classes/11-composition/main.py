class Stack:
    """A stack that has a list, rather than being one.

    >>> s = Stack()
    >>> s.push(1)
    >>> s.push(2)
    >>> s.pop(), len(s)
    (2, 1)
    """

    def __init__(self) -> None:
        self._items: list[int] = []

    def push(self, item: int) -> None:
        self._items.append(item)

    def pop(self) -> int:
        return self._items.pop()

    def __len__(self) -> int:
        return len(self._items)


class BadStack(list):
    """A stack that is a list, so it has every list method.

    >>> BadStack([1, 2]).pop()
    2
    """


bad = BadStack([3, 1, 2])
bad.insert(0, 99)  # breaks the idea of a stack, but works
bad.sort()
print(bad)

good = Stack()
good.push(1)
good.push(2)
print(good.pop(), len(good), hasattr(good, "insert"))
