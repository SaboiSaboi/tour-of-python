from checks import eq
from main import subsets


def test_example():
    eq(sorted(subsets([1, 2])), [[], [1], [1, 2], [2]])


def test_three_items():
    eq(sorted(subsets([1, 2, 3])), [[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]])


def test_keeps_input_order():
    eq(sorted(subsets([3, 1])), [[], [1], [3], [3, 1]])


def test_empty_gives_one_empty_subset():
    eq(subsets([]), [[]])


def test_count():
    eq(len(subsets(list(range(10)))), 1024)
