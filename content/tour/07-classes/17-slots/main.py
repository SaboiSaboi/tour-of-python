import sys


class Plain:
    """Attributes live in a per-instance dict.

    >>> Plain(1, 2).x
    1
    """

    def __init__(self, x: int, y: int) -> None:
        self.x, self.y = x, y


class Slotted:
    """Attributes live in fixed slots.

    >>> Slotted(1, 2).y
    2
    """

    __slots__ = ("x", "y")

    def __init__(self, x: int, y: int) -> None:
        self.x, self.y = x, y


p, s = Plain(1, 2), Slotted(1, 2)
print("plain:  ", sys.getsizeof(p) + sys.getsizeof(p.__dict__), "bytes")
print("slotted:", sys.getsizeof(s), "bytes")
p.z = 3  # plain objects accept any new attribute
try:
    s.z = 3
except AttributeError as e:
    print("AttributeError:", e)
