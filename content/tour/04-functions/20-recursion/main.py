import sys


def total_recursive(nums: list[int]) -> int:
    """Sum a list recursively.

    >>> total_recursive([1, 2, 3])
    6
    """
    if not nums:  # base case
        return 0
    return nums[0] + total_recursive(nums[1:])  # smaller problem


def total_loop(nums: list[int]) -> int:
    """Sum a list with a loop. No depth limit.

    >>> total_loop([1, 2, 3])
    6
    """
    result = 0
    for n in nums:
        result += n
    return result


print(total_recursive([1, 2, 3, 4]))
print(f"{sys.getrecursionlimit()=}")

big = list(range(5000))
print(total_loop(big))
try:
    total_recursive(big)
except RecursionError as err:
    print("RecursionError:", err)
