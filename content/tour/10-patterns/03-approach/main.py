def has_duplicate_brute(nums: list[int]) -> bool:
    """Compare every pair. O(n^2) time, O(1) extra space.

    >>> has_duplicate_brute([3, 1, 3])
    True
    """
    for i in range(len(nums)):
        for j in range(i + 1, len(nums)):
            if nums[i] == nums[j]:
                return True
    return False


def has_duplicate(nums: list[int]) -> bool:
    """Remember what you have seen. O(n) time, O(n) extra space.

    >>> has_duplicate([3, 1, 2])
    False
    """
    seen: set[int] = set()
    for x in nums:
        if x in seen:
            return True
        seen.add(x)
    return False


# Edge cases first: empty, one item, all equal, duplicate at the very end.
cases = [[], [7], [5, 5, 5], [1, 2, 3, 4, 1], [-1, 1]]
for nums in cases:
    assert has_duplicate(nums) == has_duplicate_brute(nums)
    print(f"{nums!r:20} -> {has_duplicate(nums)}")
