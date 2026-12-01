class Minutes:
    """A length of time in whole minutes.

    >>> Minutes(30) + Minutes(15)
    Minutes(45)
    >>> sum([Minutes(5), Minutes(10)])
    Minutes(15)
    """

    def __init__(self, n: int) -> None:
        self.n = n

    def __repr__(self) -> str:
        return f"Minutes({self.n})"

    def __add__(self, other: object) -> "Minutes":
        if not isinstance(other, Minutes):
            return NotImplemented
        return Minutes(self.n + other.n)

    def __radd__(self, other: object) -> "Minutes":
        if other == 0:  # sum() starts with 0 + first item
            return self
        return NotImplemented

    def __mul__(self, k: object) -> "Minutes":
        if not isinstance(k, int):
            return NotImplemented
        return Minutes(self.n * k)

    __rmul__ = __mul__  # so 3 * m works too


m = Minutes(20)
print(m + Minutes(5), m * 3, 3 * m)
print(sum([m, m, m]))
try:
    print(m + 5)
except TypeError as e:
    print("TypeError:", e)
