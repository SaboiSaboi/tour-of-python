def rooms_needed(meetings: list[tuple[int, int]]) -> int:
    """Fewest rooms so no two meetings in one room overlap.

    >>> rooms_needed([(0, 30), (5, 10), (15, 20)])
    2
    """
    # your code here
    return 0


if __name__ == "__main__":
    print(rooms_needed([(0, 30), (5, 10), (15, 20)]))
    print(rooms_needed([(9, 10), (10, 11)]))
