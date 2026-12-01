class Point:
    """A point on a grid.

    >>> Point(1, 2) == Point(1, 2)
    True
    >>> len({Point(1, 2), Point(1, 2)})
    1
    """

    def __init__(self, x: int, y: int) -> None:
        self.x, self.y = x, y

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Point):
            return NotImplemented
        return (self.x, self.y) == (other.x, other.y)

    def __hash__(self) -> int:
        return hash((self.x, self.y))


class NoHash:
    """Has __eq__ but no __hash__, so Python removes the hash.

    >>> NoHash.__hash__ is None
    True
    """

    def __eq__(self, other: object) -> bool:
        return isinstance(other, NoHash)


print(Point(1, 2) == Point(1, 2), Point(1, 2) is Point(1, 2))
visited = {Point(0, 0): "start"}
print(visited[Point(0, 0)])
try:
    print({NoHash()})
except TypeError as e:
    print("TypeError:", e)
