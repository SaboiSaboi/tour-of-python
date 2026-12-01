from collections.abc import Iterator
from contextlib import contextmanager


class Tag:
    """Print an opening tag on enter and a closing tag on exit.

    >>> with Tag("p"):
    ...     print("hi")
    <p>
    hi
    </p>
    """

    def __init__(self, name: str) -> None:
        self.name = name

    def __enter__(self) -> "Tag":
        print(f"<{self.name}>")
        return self  # this is what "as" gets

    def __exit__(self, *exc_info: object) -> None:
        print(f"</{self.name}>")  # returns None: errors carry on


@contextmanager
def tag(name: str) -> Iterator[None]:
    """The same idea as a generator.

    >>> with tag("b"):
    ...     print("bold")
    <b>
    bold
    </b>
    """
    print(f"<{name}>")
    try:
        yield  # the with block runs here
    finally:
        print(f"</{name}>")


with Tag("div"), tag("b"):
    print("hello")

try:
    with tag("p"):
        raise ValueError("oops")
except ValueError as e:
    print("caught", repr(e), "after the tag closed")
