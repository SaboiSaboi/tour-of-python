import math


class Vector:
    """A 2D vector.

    >>> Vector(1, 2) + Vector(3, 4)
    Vector(4, 6)
    """

    def __init__(self, x: float, y: float) -> None:
        self.x = x
        self.y = y

    def __repr__(self) -> str:
        """Code that rebuilds the vector.

        >>> repr(Vector(1, 2))
        'Vector(1, 2)'
        """
        return f"Vector({self.x!r}, {self.y!r})"

    def __add__(self, other: object) -> "Vector":
        """A new vector: the sum of both.

        >>> Vector(1, 2) + Vector(1, 1)
        Vector(2, 3)
        """
        if not isinstance(other, Vector):
            return NotImplemented
        return Vector(self.x + other.x, self.y + other.y)

    def __mul__(self, k: object) -> "Vector":
        """A new vector scaled by the number k.

        >>> Vector(1, 2) * 3
        Vector(3, 6)
        """
        if not isinstance(k, (int, float)):
            return NotImplemented
        return Vector(self.x * k, self.y * k)

    def __rmul__(self, k: object) -> "Vector":
        """Scaling with the number on the left.

        >>> 3 * Vector(1, 2)
        Vector(3, 6)
        """
        return self * k

    def __eq__(self, other: object) -> bool:
        """True if both parts match.

        >>> Vector(1, 2) == Vector(1, 2)
        True
        """
        if not isinstance(other, Vector):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __abs__(self) -> float:
        """The length of the vector.

        >>> abs(Vector(3, 4))
        5.0
        """
        return math.hypot(self.x, self.y)


if __name__ == "__main__":
    v, w = Vector(1, 2), Vector(3, 4)
    print(v + w, v * 3, 3 * v)
    print(abs(w), v == Vector(1, 2), v == (1, 2))
