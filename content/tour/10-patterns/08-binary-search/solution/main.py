def first_position(nums: list[int], target: int) -> int:
    """First index of target in a sorted list, or -1 if it is absent.

    >>> first_position([1, 3, 3, 3, 8], 3)
    1
    """
    lo, hi = 0, len(nums)
    while lo < hi:
        mid = (lo + hi) // 2
        if nums[mid] < target:
            lo = mid + 1
        else:
            hi = mid
    if lo < len(nums) and nums[lo] == target:
        return lo
    return -1


if __name__ == "__main__":
    nums = [1, 3, 3, 3, 8]
    for target in [1, 3, 8, 0, 5, 9]:
        print(target, first_position(nums, target))
