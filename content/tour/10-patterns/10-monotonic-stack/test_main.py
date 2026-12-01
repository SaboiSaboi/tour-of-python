from checks import eq, grows_like
from main import days_until_warmer


def test_example():
    eq(days_until_warmer([73, 74, 75, 71, 69, 72, 76, 73]), [1, 1, 4, 2, 1, 1, 0, 0])


def test_equal_is_not_warmer():
    eq(days_until_warmer([30, 30, 31]), [2, 1, 0])


def test_rising_and_falling():
    eq(days_until_warmer([1, 2, 3]), [1, 1, 0])
    eq(days_until_warmer([3, 2, 1]), [0, 0, 0])


def test_empty_one_and_negatives():
    eq(days_until_warmer([]), [])
    eq(days_until_warmer([5]), [0])
    eq(days_until_warmer([-5, -10, -2]), [2, 1, 0])


def test_speed():
    # Falling temperatures: looking ahead from every day is O(n^2).
    grows_like("O(n)", days_until_warmer, lambda size: list(range(size, 0, -1)), n=1500)
