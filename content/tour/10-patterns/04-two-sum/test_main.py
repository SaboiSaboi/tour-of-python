from checks import eq, grows_like
from main import two_sum


def test_example():
    eq(two_sum([2, 7, 11, 15], 9), (0, 1))


def test_pair_not_at_start():
    eq(two_sum([3, 2, 4], 6), (1, 2))


def test_duplicates_and_not_itself():
    eq(two_sum([3, 3], 6), (0, 1))
    eq(two_sum([3, 4], 6), None)


def test_negatives_and_empty():
    eq(two_sum([-3, 5, 8, -1], 4), (1, 3))
    eq(two_sum([], 4), None)


def test_speed():
    # The answer is the last two numbers, so a brute force checks every pair.
    def run(size: int) -> object:
        return two_sum(list(range(size)), (size - 2) + (size - 1))

    grows_like("O(n)", run, lambda size: size, n=1500)
