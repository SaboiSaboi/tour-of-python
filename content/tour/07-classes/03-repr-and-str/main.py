class Temperature:
    """A temperature in Celsius.

    >>> Temperature(21.5)
    Temperature(21.5)
    >>> print(Temperature(21.5))
    21.5°C
    """

    def __init__(self, celsius: float) -> None:
        self.celsius = celsius

    def __repr__(self) -> str:
        return f"Temperature({self.celsius!r})"

    def __str__(self) -> str:
        return f"{self.celsius}°C"


class Plain:
    """No __repr__, so Python uses the default.

    >>> Plain(1).x
    1
    """

    def __init__(self, x: int) -> None:
        self.x = x


t = Temperature(21.5)
print(t)  # __str__
print(repr(t))  # __repr__
print([t, Temperature(-3)])  # lists show the repr of each item
print(f"{t} vs {t!r}")
print(Plain(1))  # the default repr
