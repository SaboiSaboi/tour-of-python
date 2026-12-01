point = (3, 4)
x, y = point
print(x, y)

try:
    point[0] = 10
except TypeError as e:
    print("TypeError:", e)

one = (5,)    # the comma makes the tuple
not_one = (5)  # just 5 in parentheses
print(type(one).__name__, type(not_one).__name__)

first, *rest = [1, 2, 3, 4]
print(first, rest)


def min_max(values: list[int]) -> tuple[int, int]:
    """Smallest and largest value.

    >>> min_max([3, 1, 4])
    (1, 4)
    """
    return min(values), max(values)


low, high = min_max([3, 1, 4, 1, 5])
a, b = 1, 2
a, b = b, a  # swap without a temporary name
print(low, high, a, b)
