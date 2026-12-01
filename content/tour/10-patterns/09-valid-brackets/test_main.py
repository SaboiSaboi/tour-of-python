from checks import eq, grows_like
from main import is_valid


def test_example():
    eq(is_valid("([]{})"), True)


def test_wrong_kind_or_order():
    eq(is_valid("(]"), False)
    eq(is_valid("([)]"), False)


def test_unclosed_and_extra_closer():
    eq(is_valid("(("), False)
    eq(is_valid(")("), False)
    eq(is_valid("())"), False)


def test_empty_and_nested():
    eq(is_valid(""), True)
    eq(is_valid("{[()()]}"), True)


def test_speed():
    # Deep nesting: removing "()" pairs one layer at a time is O(n^2).
    grows_like("O(n)", is_valid, lambda size: "(" * size + ")" * size, n=3000)
