def is_palindrome(text: str) -> bool:
    """True if text reads the same both ways, ignoring case and spaces.

    >>> is_palindrome("Never odd or even")
    True
    """
    letters = text.lower().replace(" ", "")
    return letters == letters[::-1]


if __name__ == "__main__":
    print(is_palindrome("Never odd or even"))
    print(is_palindrome("Python"))
