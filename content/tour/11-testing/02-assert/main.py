def slugify(title: str) -> str:
    """Lowercase words joined by dashes.

    >>> slugify("Hello  World")
    'hello-world'
    """
    return "-".join(title.lower().split())


def eq(got: object, want: object) -> None:
    """Fail with a clear message unless got == want.

    >>> eq(1 + 1, 2)
    """
    assert got == want, f"got {got!r}, want {want!r}"


def test_two_words() -> None:
    eq(slugify("Hello World"), "hello-world")


def test_extra_spaces() -> None:
    eq(slugify("  Tour   of Python "), "tour-of-python")


def test_empty() -> None:
    eq(slugify(""), "")


for name, fn in list(globals().items()):
    if name.startswith("test_"):
        try:
            fn()
            print("PASS", name)
        except AssertionError as err:
            print("FAIL", name, err)
