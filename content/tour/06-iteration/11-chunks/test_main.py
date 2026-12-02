from itertools import count, islice

from checks import eq, raises
from main import chunks


def test_even_and_remainder_batches():
    eq(list(chunks([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]])
    eq(list(chunks([1, 2, 3, 4], 2)), [[1, 2], [3, 4]])


def test_chunk_size_one_and_larger_than_input():
    eq(list(chunks("abc", 1)), [["a"], ["b"], ["c"]])
    eq(list(chunks([10, 20], 5)), [[10, 20]])


def test_empty_input():
    eq(list(chunks([], 3)), [])


def test_works_on_a_one_pass_generator():
    gen = (n * n for n in range(5))
    eq(list(chunks(gen, 2)), [[0, 1], [4, 9], [16]])


def test_lazy_on_endless_input():
    eq(list(islice(chunks(count(1), 3), 2)), [[1, 2, 3], [4, 5, 6]])


def test_bad_size():
    raises(ValueError, lambda: list(chunks([1, 2], 0)))
    raises(ValueError, lambda: list(chunks([1, 2], -2)))
