def is_valid(s: str) -> bool:
    """True if the brackets in s are balanced and properly nested.

    >>> is_valid("([]{})")
    True
    """
    # your code here
    return False


if __name__ == "__main__":
    for s in ["([]{})", "(]", "([)]", "((", ""]:
        print(repr(s), is_valid(s))
