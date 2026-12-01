from checks import eq
from main import Money


def test_repr():
    eq(repr(Money(1234)), "Money(1234)")


def test_str():
    eq(str(Money(1234)), "$12.34")


def test_small_and_zero_amounts_keep_two_digits():
    eq(str(Money(5)), "$0.05")
    eq(str(Money(0)), "$0.00")


def test_negative_puts_sign_first():
    eq(str(Money(-505)), "-$5.05")


def test_thousands_have_commas():
    eq(str(Money(123456789)), "$1,234,567.89")


def test_list_shows_repr():
    eq(str([Money(1), Money(-2)]), "[Money(1), Money(-2)]")
