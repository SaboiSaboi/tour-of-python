from checks import eq, grows_like
from main import encode


def test_example():
    eq(encode("aaabccdddd"), "a3b1c2d4")


def test_empty_and_one():
    eq(encode(""), "")
    eq(encode("x"), "x1")


def test_no_repeats():
    eq(encode("abc"), "a1b1c1")


def test_long_run():
    eq(encode("z" * 12), "z12")


def test_same_letter_later():
    eq(encode("aabaa"), "a2b1a2")


def test_speed():
    grows_like("O(n)", encode, lambda size: "ab" * size, n=20000)
