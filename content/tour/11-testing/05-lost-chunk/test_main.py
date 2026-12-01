from checks import eq
from main import chunks


def test_uneven_split():
    eq(chunks([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]])


def test_even_split():
    eq(chunks([1, 2, 3, 4], 2), [[1, 2], [3, 4]])


def test_size_bigger_than_list():
    eq(chunks([1, 2, 3], 5), [[1, 2, 3]])


def test_size_one():
    eq(chunks([7, 8], 1), [[7], [8]])


def test_empty():
    eq(chunks([], 3), [])
