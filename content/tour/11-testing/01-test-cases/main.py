def second_largest(nums: list[int]) -> int | None:
    """The second largest value, or None if there isn't one.

    >>> second_largest([3, 9, 4])
    4
    """
    if len(nums) < 2:
        return None
    return sorted(nums)[-2]


cases = {
    "normal": [3, 9, 4],
    "empty": [],
    "one item": [5],
    "duplicates": [7, 7, 7],
    "negatives": [-3, -1, -8],
    "huge": list(range(1_000_000)),
}
for name, nums in cases.items():
    print(f"{name:>10}: {second_largest(nums)!r}")
