def slugify(title: str) -> str:
    """Lowercase words joined by dashes.

    >>> slugify("Hello  World")
    'hello-world'
    """
    return "-".join(title.lower().split())


def make_words() -> list[str]:
    """A fixture: builds fresh test data each time it is called.

    >>> make_words()
    ['b', 'a']
    """
    return ["b", "a"]


# Like @pytest.mark.parametrize: one test, many rows.
cases = [("Hello World", "hello-world"), ("", ""), ("  a  ", "a")]
for text, want in cases:
    got = slugify(text)
    print("PASS" if got == want else "FAIL", repr(text), "->", repr(got))

# Like a fixture: each test gets its own list, so sorting one can't affect another.
words = make_words()
words.sort()
print("sorted:", words, "fresh:", make_words())
