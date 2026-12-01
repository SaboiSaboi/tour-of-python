def parse_age(text: str) -> int:
    """Parse an age from 0 to 150.

    >>> parse_age("42")
    42
    """
    try:
        age = int(text)
    except ValueError as e:
        raise ValueError(f"age must be a whole number, got {text!r}") from e
    if not 0 <= age <= 150:
        raise ValueError(f"age must be 0 to 150, got {age}")
    return age


def load(rows: list[str]) -> list[int]:
    """Parse every row. On a bad row, say which one, then re-raise.

    >>> load(["1", "2"])
    [1, 2]
    """
    ages = []
    for i, row in enumerate(rows):
        try:
            ages.append(parse_age(row))
        except ValueError:
            print(f"row {i} is bad")
            raise  # the same exception, traceback kept
    return ages


for rows in (["30", "41"], ["30", "-4"], ["30", "old"]):
    try:
        print(load(rows))
    except ValueError as e:
        print(f"  {e} | cause: {e.__cause__!r}")
