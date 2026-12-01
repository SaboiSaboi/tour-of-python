from checks import eq, grows_like
from main import min_coins


def test_example():
    eq(min_coins([1, 2, 5], 11), 3)


def test_greedy_is_wrong():
    eq(min_coins([1, 3, 4], 6), 2)


def test_impossible():
    eq(min_coins([2], 3), -1)
    eq(min_coins([], 7), -1)


def test_zero_and_one_coin():
    eq(min_coins([1, 2, 5], 0), 0)
    eq(min_coins([7], 7), 1)


def test_speed():
    # Plain recursion without a memo is exponential here.
    grows_like("O(n)", lambda amount: min_coins([3, 7, 11], amount), lambda size: size, n=3000)
