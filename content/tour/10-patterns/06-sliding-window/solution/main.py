def longest_unique(s: str) -> int:
    """Length of the longest substring with no repeated characters.

    >>> longest_unique("abcabcbb")
    3
    """
    last: dict[str, int] = {}
    left = best = 0
    for right, ch in enumerate(s):
        if last.get(ch, -1) >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best


if __name__ == "__main__":
    for s in ["abcabcbb", "bbbbb", "pwwkew", "abba"]:
        print(repr(s), longest_unique(s))
