def longest_palindrome(s: str) -> str:
    """Longest palindromic substring; on a tie, the one that starts first.

    >>> longest_palindrome("babad")
    'bab'
    """
    start, length = 0, 0
    for centre in range(2 * len(s) - 1):
        left = centre // 2
        right = left + centre % 2  # odd centres: left == right
        while left >= 0 and right < len(s) and s[left] == s[right]:
            left -= 1
            right += 1
        size = right - left - 1
        if size > length or (size == length and left + 1 < start):
            start, length = left + 1, size
    return s[start:start + length]


if __name__ == "__main__":
    for s in ["babad", "cbbd", "racecar", "a"]:
        print(repr(s), repr(longest_palindrome(s)))
