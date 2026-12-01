from checks import eq
from main import is_valid_username


def test_examples():
    eq(is_valid_username("ada_99"), True)
    eq(is_valid_username("Grace_Hopper"), True)
    eq(is_valid_username("9lives"), False)


def test_length_edges():
    eq(is_valid_username(""), False)
    eq(is_valid_username("ab"), False)
    eq(is_valid_username("abc"), True)
    eq(is_valid_username("a" * 16), True)
    eq(is_valid_username("a" * 17), False)


def test_underscores():
    eq(is_valid_username("_ada"), False)
    eq(is_valid_username("ada_"), False)
    eq(is_valid_username("ada__lovelace"), False)
    eq(is_valid_username("a_d_a"), True)


def test_bad_characters():
    eq(is_valid_username("ada lovelace"), False)
    eq(is_valid_username("ada-l"), False)
    eq(is_valid_username("ada\n"), False)


def test_unicode_is_not_allowed():
    eq(is_valid_username("josé"), False)
    eq(is_valid_username("日本語"), False)
    eq(is_valid_username("abc²"), False)
