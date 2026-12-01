def common_items(first: list[int], second: list[int]) -> list[int]:
    """Items of first that also appear in second, in first's order.

    Duplicates in first are kept.

    >>> common_items([5, 1, 3, 1], [1, 5, 7])
    [5, 1, 1]
    """
    return [x for x in first if x in second]


if __name__ == "__main__":
    print(common_items([5, 1, 3, 1], [1, 5, 7]))
