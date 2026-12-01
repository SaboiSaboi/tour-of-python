def count_by_plate(records: list[dict]) -> dict[str, int]:
    """How many records each plate has.

    >>> count_by_plate([{"plate": "P1"}, {"plate": "P2"}, {"plate": "P1"}])
    {'P1': 2, 'P2': 1}
    """
    counts = {}
    # your code here
    return counts


if __name__ == "__main__":
    records = [{"plate": "P1", "well": "A01"}, {"plate": "P2", "well": "A01"}, {"plate": "P1", "well": "A02"}]
    print(count_by_plate(records))
