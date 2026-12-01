from checks import eq, grows_like
from main import longest_unique


def test_example():
    eq(longest_unique("abcabcbb"), 3)


def test_repeats():
    eq(longest_unique("bbbbb"), 1)
    eq(longest_unique("pwwkew"), 3)


def test_left_never_moves_back():
    eq(longest_unique("abba"), 2)
    eq(longest_unique("tmmzuxt"), 5)


def test_empty_and_one():
    eq(longest_unique(""), 0)
    eq(longest_unique("x"), 1)


def test_speed():
    # Every character is different, so checking substrings one by one is O(n^2).
    grows_like("O(n)", longest_unique, lambda size: "".join(chr(0x4E00 + i) for i in range(size)), n=1000)
