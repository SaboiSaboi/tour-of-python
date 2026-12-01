import doctest


def initials(name: str) -> str:
    """First letter of each word, upper case.

    Extra spaces between words are ignored.

    >>> initials("ada lovelace")
    'AL'
    >>> initials("  grace   brewster  hopper ")
    'GBH'
    >>> initials("")
    ''
    """
    return "".join(word[0].upper() for word in name.split())


print(initials.__doc__.splitlines()[0])
result = doctest.testmod()
print(result)
