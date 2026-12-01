import random

from checks import eq
from main import top_k


def test_example():
    eq(top_k([5, 1, 9, 3, 9, 7], 3), [9, 9, 7])


def test_duplicates_count_separately():
    eq(top_k([9, 9, 1], 2), [9, 9])
    eq(top_k([4, 4, 4, 4], 3), [4, 4, 4])


def test_k_bigger_than_list():
    eq(top_k([2, -5, 7], 10), [7, 2, -5])


def test_k_zero_and_empty():
    eq(top_k([1, 2, 3], 0), [])
    eq(top_k([], 3), [])


def test_matches_sorting_and_leaves_input_alone():
    rng = random.Random(7)
    nums = [rng.randint(-100, 100) for _ in range(500)]
    before = nums[:]
    eq(top_k(nums, 25), sorted(nums, reverse=True)[:25])
    eq(nums, before)
