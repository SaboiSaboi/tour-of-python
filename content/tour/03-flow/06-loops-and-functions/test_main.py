import math

from checks import close
from main import sqrt


def test_two():
    close(sqrt(2.0), math.sqrt(2.0))


def test_perfect_square():
    close(sqrt(9.0), 3.0)


def test_less_than_one():
    close(sqrt(0.25), 0.5)


def test_zero():
    close(sqrt(0.0), 0.0)


def test_large():
    close(sqrt(1e10), 1e5, tol=1e-6)
