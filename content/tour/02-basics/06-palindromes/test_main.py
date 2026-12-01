from checks import eq
from main import is_palindrome


def test_example():
    eq(is_palindrome("Never odd or even"), True)


def test_not_a_palindrome():
    eq(is_palindrome("Python"), False)


def test_mixed_case():
    eq(is_palindrome("Taco Cat"), True)


def test_empty_and_one_letter():
    eq(is_palindrome(""), True)
    eq(is_palindrome("x"), True)


def test_almost():
    eq(is_palindrome("abca"), False)
