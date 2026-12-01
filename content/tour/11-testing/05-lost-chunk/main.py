def chunks(items: list[int], size: int) -> list[list[int]]:
    """Split items into groups of size. The last group may be shorter.

    >>> chunks([1, 2, 3, 4, 5], 2)
    [[1, 2], [3, 4], [5]]
    """
    groups = []
    for start in range(0, len(items) - size, size):
        groups.append(items[start:start + size])
    return groups


if __name__ == "__main__":
    print(chunks([1, 2, 3, 4, 5], 2))
    print(chunks([1, 2, 3, 4], 2))
    print(chunks([1, 2, 3], 5))
