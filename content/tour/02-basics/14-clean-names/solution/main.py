def clean_name(raw: str) -> str:
    """Tidy a name: trim it, single spaces, capitalised words.

    >>> clean_name("  aDA   lovelace ")
    'Ada Lovelace'
    """
    return " ".join(raw.split()).title()


if __name__ == "__main__":
    print(repr(clean_name("  aDA   lovelace ")))
    print(repr(clean_name("   ")))
