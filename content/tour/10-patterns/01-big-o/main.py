import time
from typing import Callable


def count_pairs_quadratic(nums: list[int]) -> int:
    """Count pairs (i < j) with equal values by checking every pair.

    >>> count_pairs_quadratic([1, 2, 1, 1])
    3
    """
    return sum(1 for i in range(len(nums)) for j in range(i + 1, len(nums)) if nums[i] == nums[j])


def count_pairs_linear(nums: list[int]) -> int:
    """Count pairs (i < j) with equal values in one pass.

    >>> count_pairs_linear([1, 2, 1, 1])
    3
    """
    seen: dict[int, int] = {}
    total = 0
    for x in nums:
        total += seen.get(x, 0)  # x pairs with every earlier copy
        seen[x] = seen.get(x, 0) + 1
    return total


def seconds(fn: Callable[[list[int]], int], nums: list[int]) -> float:
    """Time one call of fn(nums), in seconds.

    A fast call can finish before the clock ticks, so call it again and
    again for at least 0.05 seconds, then take the average.

    >>> seconds(len, [1, 2, 3]) < 1
    True
    """
    calls = 0
    start = time.perf_counter()
    while time.perf_counter() - start < 0.05:
        fn(nums)
        calls += 1
    return (time.perf_counter() - start) / calls


for fn in (count_pairs_quadratic, count_pairs_linear):
    n = 1000
    small, big = seconds(fn, [i % 50 for i in range(n)]), seconds(fn, [i % 50 for i in range(2 * n)])
    print(f"{fn.__name__}: 2x the input took {big / small:.1f}x the time")
