def days_until_warmer(temps: list[int]) -> list[int]:
    """For each day, days to wait for a warmer one, or 0 if it never comes.

    >>> days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73])
    [1, 1, 4, 2, 1, 1, 0, 0]
    """
    # your code here
    return []


if __name__ == "__main__":
    print(days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73]))
    print(days_until_warmer([30, 30, 31]))
