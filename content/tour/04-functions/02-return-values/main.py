def min_max(nums: list[int]) -> tuple[int, int] | None:
    """Smallest and largest number, or None for an empty list.

    >>> min_max([3, 9, 1])
    (1, 9)
    """
    if not nums:
        return None  # early return for the edge case
    return min(nums), max(nums)


def sign(n: int) -> str:
    """Describe the sign of n.

    >>> sign(-4)
    'negative'
    """
    if n > 0:
        return "positive"
    if n < 0:
        return "negative"
    return "zero"


lo, hi = min_max([3, 9, 1])
print(f"{lo=} {hi=}")
print(min_max([]))
print(sign(5), sign(-4), sign(0))


result = print("print returns nothing")
print(repr(result))  # implicit None
