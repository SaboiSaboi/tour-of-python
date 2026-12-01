from checks import eq, grows_like
from main import lcs_length


def test_example():
    eq(lcs_length("abcde", "ace"), 3)


def test_nothing_in_common():
    eq(lcs_length("abc", "def"), 0)


def test_same_and_empty():
    eq(lcs_length("abc", "abc"), 3)
    eq(lcs_length("", "abc"), 0)
    eq(lcs_length("abc", ""), 0)


def test_repeats():
    eq(lcs_length("aaaa", "aa"), 2)
    eq(lcs_length("AGGTAB", "GXTXAYB"), 4)


def test_speed():
    # One string grows, the other stays 40 long: the table grows linearly.
    grows_like("O(n)", lambda pair: lcs_length(*pair), lambda size: ("ab" * (size // 2), "ba" * 20), n=1000)
