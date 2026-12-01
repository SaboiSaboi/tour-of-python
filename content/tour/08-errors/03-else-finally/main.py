def parse_ratio(text: str) -> float | None:
    """Parse 'a/b' as a float, or None for bad input.

    >>> parse_ratio("3/4")
    ok '3/4'
    done with '3/4'
    0.75
    """
    try:
        top, bottom = text.split("/")
        value = int(top) / int(bottom)
    except (ValueError, ZeroDivisionError) as e:
        print(f"bad {text!r}: {type(e).__name__}")
        return None
    else:
        print(f"ok {text!r}")
        return value
    finally:
        print(f"done with {text!r}")


for text in ["3/4", "1/0", "abc"]:
    print(parse_ratio(text))
    print()
