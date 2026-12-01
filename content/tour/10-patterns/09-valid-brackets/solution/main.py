def is_valid(s: str) -> bool:
    """True if the brackets in s are balanced and properly nested.

    >>> is_valid("([]{})")
    True
    """
    pairs = {")": "(", "]": "[", "}": "{"}
    stack: list[str] = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack


if __name__ == "__main__":
    for s in ["([]{})", "(]", "([)]", "((", ""]:
        print(repr(s), is_valid(s))
