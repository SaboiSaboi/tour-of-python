from checks import eq
from main import group_anagrams


def test_example():
    eq(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]), [["eat", "tea", "ate"], ["tan", "nat"], ["bat"]])


def test_empty():
    eq(group_anagrams([]), [])


def test_no_anagrams_keeps_order():
    eq(group_anagrams(["dog", "cat", "bird"]), [["dog"], ["cat"], ["bird"]])


def test_duplicates_stay():
    eq(group_anagrams(["a", "b", "a"]), [["a", "a"], ["b"]])


def test_case_matters():
    eq(group_anagrams(["Tea", "eat", "ate"]), [["Tea"], ["eat", "ate"]])
