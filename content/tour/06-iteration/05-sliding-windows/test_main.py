from itertools import count, islice

from checks import eq, raises
from main import windows


def test_example():
    eq(list(windows([1, 2, 3, 4], 2)), [(1, 2), (2, 3), (3, 4)])


def test_window_of_one_and_whole():
    eq(list(windows("abc", 1)), [("a",), ("b",), ("c",)])
    eq(list(windows("abc", 3)), [("a", "b", "c")])


def test_too_few_items():
    eq(list(windows([1, 2], 3)), [])
    eq(list(windows([], 2)), [])


def test_works_on_a_one_pass_generator():
    gen = (n * 10 for n in range(5))
    eq(list(windows(gen, 3)), [(0, 10, 20), (10, 20, 30), (20, 30, 40)])


def test_lazy_on_endless_input():
    eq(list(islice(windows(count(), 3), 2)), [(0, 1, 2), (1, 2, 3)])


def test_bad_k():
    raises(ValueError, lambda: list(windows([1, 2], 0)))
