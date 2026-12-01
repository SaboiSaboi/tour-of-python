def count_islands(grid: list[str]) -> int:
    """Number of groups of "1" cells joined up, down, left or right.

    >>> count_islands(["110",
    ...                "100",
    ...                "001"])
    2
    """
    # your code here
    return 0


if __name__ == "__main__":
    print(count_islands(["110", "100", "001"]))
    print(count_islands(["11000", "11000", "00100", "00011"]))
