from collections import deque


def shortest_path(grid: list[str]) -> int:
    """Fewest moves from top-left to bottom-right, or -1 if blocked.

    >>> shortest_path(["..#",
    ...                "#..",
    ...                "#.."])
    4
    """
    # your code here
    return -1


if __name__ == "__main__":
    print(shortest_path(["..#", "#..", "#.."]))
    print(shortest_path([".#", "#."]))
