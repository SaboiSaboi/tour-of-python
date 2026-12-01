from checks import eq
from main import reverse_digits


def test_example():
    eq(reverse_digits(123), 321)


def test_negative_keeps_sign():
    eq(reverse_digits(-450), -54)


def test_zero_and_one_digit():
    eq(reverse_digits(0), 0)
    eq(reverse_digits(7), 7)


def test_trailing_zeros():
    eq(reverse_digits(1200), 21)


def test_big_number():
    eq(reverse_digits(12345678901234567890), 9876543210987654321)
