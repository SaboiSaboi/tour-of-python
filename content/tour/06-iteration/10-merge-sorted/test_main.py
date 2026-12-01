from itertools import count, islice

from checks import eq
from main import merge


def test_example():
    eq(list(merge([1, 4, 9], [2, 3, 10])), [1, 2, 3, 4, 9, 10])


def test_empty_inputs():
    eq(list(merge([], [5, 6])), [5, 6])
    eq(list(merge([5, 6], [])), [5, 6])
    eq(list(merge([], [])), [])


def test_duplicates_and_negatives():
    eq(list(merge([-3, 0, 0, 7], [-3, 0, 8])), [-3, -3, 0, 0, 0, 7, 8])


def test_one_pass_generators():
    evens = (n for n in range(0, 10, 2))
    odds = (n for n in range(1, 10, 2))
    eq(list(merge(evens, odds)), list(range(10)))


def test_lazy_on_endless_streams():
    tens = count(0, 10)
    threes = count(0, 3)
    eq(list(islice(merge(tens, threes), 8)), [0, 0, 3, 6, 9, 10, 12, 15])
