from anagrams import group_anagrams
from checks import eq, grows_like


def test_example():
    eq(
        group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]),
        [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]],
    )


def test_empty_and_single():
    eq(group_anagrams([]), [])
    eq(group_anagrams(["solo"]), [["solo"]])
    eq(group_anagrams([""]), [[""]])


def test_duplicates_preserved():
    eq(group_anagrams(["ab", "ba", "ab"]), [["ab", "ba", "ab"]])


def test_input_not_mutated():
    words = ["cba", "abc", "xyz"]
    group_anagrams(words)
    eq(words, ["cba", "abc", "xyz"])


def test_speed():
    def make_words(size):
        return [f"w{i % 100}{chr(97 + (i % 26))}" for i in range(size)]

    grows_like("O(n)", group_anagrams, make_words, n=2000)
