def common_items(first: list[int], second: list[int]) -> list[int]:
    """Items of first that also appear in second, in first's order.

    Duplicates in first are kept.

    >>> common_items([5, 1, 3, 1], [1, 5, 7])
    [5, 1, 1]
    """
    wanted = set(second)  # O(n) once, then O(1) per check
    return [x for x in first if x in wanted]


if __name__ == "__main__":
    print(common_items([5, 1, 3, 1], [1, 5, 7]))
