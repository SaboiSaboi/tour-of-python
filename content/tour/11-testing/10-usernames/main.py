def is_valid_username(name: str) -> bool:
    """True if name follows the username rules in the lesson.

    >>> is_valid_username("ada_99")
    True
    >>> is_valid_username("9lives")
    False
    """
    return False  # your code here


if __name__ == "__main__":
    for name in ["ada_99", "9lives", "", "ab", "abc", "ada__b", "ada_", "josé"]:
        print(f"{name!r:>10} {is_valid_username(name)}")
