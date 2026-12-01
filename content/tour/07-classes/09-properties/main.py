class Rectangle:
    """A rectangle whose width can't go negative.

    >>> Rectangle(3, 4).area
    12
    """

    def __init__(self, width: float, height: float) -> None:
        self.width = width  # runs the setter below
        self.height = height

    @property
    def area(self) -> float:
        """Computed on every read."""
        return self.width * self.height

    @property
    def width(self) -> float:
        return self._width

    @width.setter
    def width(self, value: float) -> None:
        if value < 0:
            raise ValueError(f"width must be >= 0, got {value}")
        self._width = value


r = Rectangle(3, 4)
r.width = 10
print(r.width, r.area)
try:
    r.width = -1
except ValueError as e:
    print("ValueError:", e)
