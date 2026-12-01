from checks import eq
from main import top_words


def test_example():
    eq(top_words("the cat and the hat", 2), [("the", 2), ("and", 1)])


def test_ignores_case():
    eq(top_words("Go go GO stop", 1), [("go", 3)])


def test_ties_are_alphabetical():
    eq(top_words("b a c b a", 3), [("a", 2), ("b", 2), ("c", 1)])


def test_fewer_words_than_n():
    eq(top_words("one two  two\nthree", 10), [("two", 2), ("one", 1), ("three", 1)])


def test_empty_text():
    eq(top_words("", 3), [])
    eq(top_words("a b", 0), [])
