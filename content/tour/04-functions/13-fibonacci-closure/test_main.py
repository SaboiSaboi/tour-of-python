from checks import eq
from main import fibonacci


def test_first_ten():
    f = fibonacci()
    eq([f() for _ in range(10)], [0, 1, 1, 2, 3, 5, 8, 13, 21, 34])


def test_first_call_is_zero():
    eq(fibonacci()(), 0)


def test_sequences_are_independent():
    f = fibonacci()
    g = fibonacci()
    f(), f(), f(), f()
    eq(g(), 0)
    eq(f(), 3)


def test_long_run():
    f = fibonacci()
    values = [f() for _ in range(2000)]
    eq(values[90], 2880067194370816120)
    eq(all(values[i] == values[i - 1] + values[i - 2] for i in range(2, 2000)), True)
