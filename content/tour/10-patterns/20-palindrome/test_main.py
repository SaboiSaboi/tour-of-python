from checks import eq, grows_like
from main import longest_palindrome


def test_example():
    eq(longest_palindrome("babad"), "bab")


def test_even_centre():
    eq(longest_palindrome("cbbd"), "bb")
    eq(longest_palindrome("xabbay"), "abba")


def test_whole_string_and_one():
    eq(longest_palindrome("racecar"), "racecar")
    eq(longest_palindrome("a"), "a")


def test_empty_and_no_repeats():
    eq(longest_palindrome(""), "")
    eq(longest_palindrome("abc"), "a")


def test_speed():
    # All the same letter is the worst case for expanding around centres.
    grows_like("O(n^2)", longest_palindrome, lambda size: "a" * size, n=150)
