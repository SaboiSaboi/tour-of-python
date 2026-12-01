class Color:
    """An RGB color.

    >>> Color.from_hex("#ff8000")
    Color(255, 128, 0)
    """

    def __init__(self, r: int, g: int, b: int) -> None:
        self.r, self.g, self.b = r, g, b

    def __repr__(self) -> str:
        return f"{type(self).__name__}({self.r}, {self.g}, {self.b})"

    @classmethod
    def from_hex(cls, text: str) -> "Color":
        """Build from '#rrggbb'. cls is Color, or a subclass.

        >>> Color.from_hex("#000000")
        Color(0, 0, 0)
        """
        text = text.lstrip("#")
        return cls(*(int(text[i : i + 2], 16) for i in (0, 2, 4)))

    @staticmethod
    def clamp(value: int) -> int:
        """Keep a channel in 0..255. Needs neither self nor cls.

        >>> Color.clamp(300)
        255
        """
        return max(0, min(255, value))


class Paint(Color):
    pass


print(Color.from_hex("#ff8000"))
print(Paint.from_hex("#00ff00"))  # cls is Paint here
print(Color.clamp(-5), Color.clamp(300))
