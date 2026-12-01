from checks import eq, grows_like
from main import count_subarrays


def test_example():
    eq(count_subarrays([1, 1, 1], 2), 2)


def test_negatives_and_zero():
    eq(count_subarrays([1, -1, 0], 0), 3)
    eq(count_subarrays([3, 4, 7, 2, -3, 1, 4, 2], 7), 4)


def test_empty_and_one():
    eq(count_subarrays([], 0), 0)
    eq(count_subarrays([5], 5), 1)
    eq(count_subarrays([5], 3), 0)


def test_all_zeros():
    eq(count_subarrays([0, 0, 0], 0), 6)


def test_speed():
    grows_like("O(n)", lambda nums: count_subarrays(nums, 3), lambda size: [1, -1, 2] * (size // 3), n=1200)
