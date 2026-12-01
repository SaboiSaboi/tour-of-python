from functools import total_ordering


@total_ordering
class Version:
    """A version like 1.10.2, compared part by part.

    >>> Version("1.10.0") > Version("1.9.3")
    True
    """

    def __init__(self, text: str) -> None:
        self.parts = tuple(int(p) for p in text.split("."))

    def __repr__(self) -> str:
        return f"Version({'.'.join(map(str, self.parts))!r})"

    def __eq__(self, other: object) -> bool:
        if not isinstance(other, Version):
            return NotImplemented
        return self.parts == other.parts

    def __lt__(self, other: "Version") -> bool:
        return self.parts < other.parts


versions = [Version("1.10.0"), Version("1.2.0"), Version("1.9.3")]
print(sorted(versions))
print(max(versions))
print(Version("2.0") >= Version("1.99"))  # >= comes from total_ordering
print(sorted(["1.10.0", "1.2.0", "1.9.3"]))  # strings sort wrongly
