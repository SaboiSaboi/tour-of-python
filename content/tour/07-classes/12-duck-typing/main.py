from typing import Protocol, runtime_checkable


@runtime_checkable
class Shape(Protocol):
    def area(self) -> float: ...


class Square:
    """A square. It never mentions Shape.

    >>> Square(3).area()
    9
    """

    def __init__(self, side: float) -> None:
        self.side = side

    def area(self) -> float:
        return self.side**2


class Circle:
    """A circle. It never mentions Shape either.

    >>> round(Circle(1).area(), 2)
    3.14
    """

    def __init__(self, radius: float) -> None:
        self.radius = radius

    def area(self) -> float:
        return 3.14159 * self.radius**2


def total_area(shapes: list[Shape]) -> float:
    """Sum of areas. Works for anything with an area() method.

    >>> total_area([Square(2), Square(3)])
    13
    """
    return sum(s.area() for s in shapes)


print(total_area([Square(2), Circle(1)]))
print(isinstance(Square(1), Shape))  # no inheritance needed
print(isinstance("text", Shape))
