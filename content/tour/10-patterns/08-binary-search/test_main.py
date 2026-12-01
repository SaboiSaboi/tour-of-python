from checks import eq, grows_like
from main import first_position


def test_example():
    eq(first_position([1, 3, 3, 3, 8], 3), 1)


def test_ends():
    eq(first_position([1, 3, 3, 3, 8], 1), 0)
    eq(first_position([1, 3, 3, 3, 8], 8), 4)


def test_absent():
    eq(first_position([1, 3, 3, 3, 8], 0), -1)
    eq(first_position([1, 3, 3, 3, 8], 5), -1)
    eq(first_position([1, 3, 3, 3, 8], 9), -1)


def test_empty_one_and_all_equal():
    eq(first_position([], 4), -1)
    eq(first_position([4], 4), 0)
    eq(first_position([2, 2, 2, 2], 2), 0)


def test_speed():
    # 1000 searches in a list with a long run of duplicates. Each search
    # should cost O(log n), so 8x more data should barely change the time.
    def run(nums: list[int]) -> list[int]:
        return [first_position(nums, t) for t in [1, 2] * 500]

    grows_like("O(log n)", run, lambda size: [0] * (size // 4) + [1] * (size - size // 4), n=4000)
