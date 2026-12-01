def longest_unique(s: str) -> int:
    """Length of the longest substring with no repeated characters.

    >>> longest_unique("abcabcbb")
    3
    """
    # your code here
    return 0


if __name__ == "__main__":
    for s in ["abcabcbb", "bbbbb", "pwwkew", "abba"]:
        print(repr(s), longest_unique(s))
