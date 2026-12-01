import doctest


def vowels_in(word: str) -> set[str]:
    """The distinct vowels in word.

    >>> sorted(vowels_in("education"))
    ['a', 'e', 'i', 'o', 'u']
    """
    return set(word) & set("aeiou")


def mean(values: list[float]) -> float:
    """The average of a non-empty list.

    >>> round(mean([0.1, 0.2]), 2)
    0.15
    >>> mean([])
    Traceback (most recent call last):
    ...
    ValueError: empty list
    """
    if not values:
        raise ValueError("empty list")
    return sum(values) / len(values)


if __name__ == "__main__":
    print(doctest.testmod())
