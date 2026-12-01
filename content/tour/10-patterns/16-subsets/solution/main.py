def subsets(items: list[int]) -> list[list[int]]:
    """Every subset of items, each keeping the order of items.

    >>> sorted(subsets([1, 2]))
    [[], [1], [1, 2], [2]]
    """
    result: list[list[int]] = []
    chosen: list[int] = []

    def walk(i: int) -> None:
        """Skip or take items[i], then decide the rest."""
        if i == len(items):
            result.append(chosen.copy())
            return
        walk(i + 1)
        chosen.append(items[i])
        walk(i + 1)
        chosen.pop()

    walk(0)
    return result


if __name__ == "__main__":
    print(subsets([1, 2, 3]))
