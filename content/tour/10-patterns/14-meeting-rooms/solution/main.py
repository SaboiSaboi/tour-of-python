def rooms_needed(meetings: list[tuple[int, int]]) -> int:
    """Fewest rooms so no two meetings in one room overlap.

    >>> rooms_needed([(0, 30), (5, 10), (15, 20)])
    2
    """
    events: list[tuple[int, int]] = []
    for start, end in meetings:
        events.append((start, 1))
        events.append((end, -1))
    events.sort()  # at the same time, ends (-1) come before starts (+1)
    in_use = most = 0
    for _, change in events:
        in_use += change
        most = max(most, in_use)
    return most


if __name__ == "__main__":
    print(rooms_needed([(0, 30), (5, 10), (15, 20)]))
    print(rooms_needed([(9, 10), (10, 11)]))
