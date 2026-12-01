def parse_lbyl(text: str) -> int | None:
    """Look before you leap: check, then convert.

    >>> parse_lbyl("12"), parse_lbyl("-3")
    (12, None)
    """
    if text.isdigit():
        return int(text)
    return None


def parse_eafp(text: str) -> int | None:
    """Easier to ask forgiveness: try it, catch the failure.

    >>> parse_eafp("12"), parse_eafp("-3")
    (12, -3)
    """
    try:
        return int(text)
    except ValueError:
        return None


for text in ["12", "-3", " 7 ", "x"]:
    print(f"{text!r:6} lbyl={parse_lbyl(text)} eafp={parse_eafp(text)}")
print("'²'.isdigit() is", "²".isdigit(), "but int('²') fails:", parse_eafp("²"))

stock = {"tea": 4}
print(stock["cake"] if "cake" in stock else 0)  # LBYL: two lookups
print(stock.get("cake", 0))  # simplest when missing is normal
