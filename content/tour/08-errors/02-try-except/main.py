def to_int(text: str) -> int | None:
    """Parse text as an int, or None if it isn't one.

    >>> to_int("42"), to_int("4x2")
    (42, None)
    """
    try:
        return int(text)
    except ValueError:
        return None


def lookup(prices: dict[str, float], item: object) -> str:
    """The price of item as a sentence, or what went wrong.

    >>> lookup({"tea": 2.5}, "tea")
    'tea costs 2.5'
    """
    try:
        return f"{item} costs {prices[item]}"
    except KeyError as e:
        return f"no price for {e}"
    except (TypeError, ValueError) as e:
        return f"bad item: {e}"


print([to_int(s) for s in ["7", "-3", "seven", ""]])
prices = {"tea": 2.5}
print(lookup(prices, "tea"))
print(lookup(prices, "cake"))
print(lookup(prices, ["tea"]))  # a list can't be a dict key: TypeError
