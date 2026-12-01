import string


def is_valid_username(name: str) -> bool:
    """True if name follows the username rules in the lesson.

    >>> is_valid_username("ada_99")
    True
    >>> is_valid_username("9lives")
    False
    """
    allowed = set(string.ascii_letters + string.digits + "_")
    return (
        3 <= len(name) <= 16
        and set(name) <= allowed
        and name[0] in string.ascii_letters
        and not name.endswith("_")
        and "__" not in name
    )


if __name__ == "__main__":
    for name in ["ada_99", "9lives", "", "ab", "abc", "ada__b", "ada_", "josé"]:
        print(f"{name!r:>10} {is_valid_username(name)}")
