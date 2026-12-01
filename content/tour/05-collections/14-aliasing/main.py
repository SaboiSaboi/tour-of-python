a = [1, 2, 3]
b = a  # a second name, not a copy
b.append(4)
print(a, a is b)


def clear_all(values: list[int]) -> None:
    """Empty the caller's list in place.

    >>> v = [1, 2]; clear_all(v); v
    []
    """
    values.clear()


clear_all(b)
print(a)

grid = [[0] * 3] * 3  # three references to one row
grid[0][0] = 1
print(grid)

grid = [[0] * 3 for _ in range(3)]  # three separate rows
grid[0][0] = 1
print(grid)
