def longest_palindrome(s: str) -> str:
    """Longest palindromic substring; on a tie, the one that starts first.

    >>> longest_palindrome("babad")
    'bab'
    """
    # your code here
    return ""


if __name__ == "__main__":
    for s in ["babad", "cbbd", "racecar", "a"]:
        print(repr(s), repr(longest_palindrome(s)))
