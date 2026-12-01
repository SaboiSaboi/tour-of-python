from dataclasses import dataclass, field


@dataclass
class Order:
    """A customer order.

    >>> Order("ada")
    Order(customer='ada', items=[], rush=False)
    """

    customer: str
    items: list[str] = field(default_factory=list)
    rush: bool = False


@dataclass(frozen=True, order=True)
class Point:
    """An immutable, hashable, sortable point.

    >>> sorted([Point(2, 0), Point(1, 5)])
    [Point(x=1, y=5), Point(x=2, y=0)]
    """

    x: int
    y: int


a, b = Order("ada"), Order("bo", rush=True)
a.items.append("tea")
print(a, b, sep="\n")  # b.items is still empty
print(Order("ada", ["tea"]) == a)
print({Point(1, 2), Point(1, 2)}, sorted([Point(2, 0), Point(1, 5)]))
try:
    Point(1, 2).x = 9
except AttributeError as e:  # FrozenInstanceError is an AttributeError
    print(type(e).__name__, e)
