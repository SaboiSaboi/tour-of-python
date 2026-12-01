def dedupe_sorted(nums: list[int]) -> int:
    """Move the unique values of a sorted list to the front; return their count.

    >>> nums = [1, 1, 2, 3, 3]
    >>> k = dedupe_sorted(nums)
    >>> nums[:k]
    [1, 2, 3]
    """
    # your code here
    return 0


if __name__ == "__main__":
    nums = [0, 0, 1, 1, 1, 2, 2, 3, 3, 4]
    k = dedupe_sorted(nums)
    print(k, nums[:k])
