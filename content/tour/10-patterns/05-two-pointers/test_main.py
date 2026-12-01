from checks import eq, grows_like
from main import dedupe_sorted


def check(nums: list[int], want: list[int]) -> None:
    k = dedupe_sorted(nums)
    eq(nums[:k], want)


def test_example():
    check([1, 1, 2, 3, 3], [1, 2, 3])


def test_longer():
    check([0, 0, 1, 1, 1, 2, 2, 3, 3, 4], [0, 1, 2, 3, 4])


def test_empty_and_one():
    check([], [])
    check([5], [5])


def test_all_equal_and_negatives():
    check([7, 7, 7, 7], [7])
    check([-3, -3, -1, 0, 0], [-3, -1, 0])


def test_speed():
    # All equal is the worst case for deleting as you go.
    # Each timed run gets a fresh copy, because the function changes the list.
    grows_like("O(n)", lambda nums: dedupe_sorted(nums.copy()), lambda size: [1] * size, n=12000)
