def count_subarrays(nums: list[int], k: int) -> int:
    """How many contiguous non-empty subarrays sum to k.

    >>> count_subarrays([1, 1, 1], 2)
    2
    """
    counts: dict[int, int] = {0: 1}  # prefix sum -> how many times seen
    total = found = 0
    for x in nums:
        total += x
        found += counts.get(total - k, 0)
        counts[total] = counts.get(total, 0) + 1
    return found


if __name__ == "__main__":
    print(count_subarrays([1, 1, 1], 2))
    print(count_subarrays([1, -1, 0], 0))
