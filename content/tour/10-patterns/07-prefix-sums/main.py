def count_subarrays(nums: list[int], k: int) -> int:
    """How many contiguous non-empty subarrays sum to k.

    >>> count_subarrays([1, 1, 1], 2)
    2
    """
    # your code here
    return 0


if __name__ == "__main__":
    print(count_subarrays([1, 1, 1], 2))
    print(count_subarrays([1, -1, 0], 0))
