from checks import close, eq
from main import mean


def test_mean():
    close(mean([1.0, 2.0, 6.0]), 3.0)


def test_mean_of_one():
    close(mean([4.5]), 4.5)


def test_negatives():
    close(mean([-2.0, 2.0, -3.0]), -1.0)


def test_empty_list_gives_none():
    eq(mean([]), None)
