from collections import Counter


def is_anagram(a: str, b: str) -> bool:
    """True if a and b have exactly the same characters, the same number of times.

    >>> is_anagram("listen", "silent")
    True
    """
    # your code here
    return False


if __name__ == "__main__":
    print(is_anagram("listen", "silent"))
    print(is_anagram("rat", "car"))
