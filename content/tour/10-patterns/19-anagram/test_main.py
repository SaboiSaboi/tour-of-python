from checks import eq, grows_like
from main import is_anagram


def test_example():
    eq(is_anagram("listen", "silent"), True)


def test_different_letters():
    eq(is_anagram("rat", "car"), False)


def test_counts_matter():
    eq(is_anagram("aab", "abb"), False)
    eq(is_anagram("aabb", "abab"), True)


def test_empty_and_lengths():
    eq(is_anagram("", ""), True)
    eq(is_anagram("a", "aa"), False)


def test_case_counts():
    eq(is_anagram("Tea", "eat"), False)


def test_speed():
    def make(size: int) -> tuple[str, str]:
        # All different characters, the second string reversed.
        letters = "".join(chr(0x4E00 + i) for i in range(size))
        return letters, letters[::-1]

    grows_like("O(n)", lambda pair: is_anagram(*pair), make, n=2000)
