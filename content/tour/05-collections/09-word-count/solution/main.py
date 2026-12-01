from collections import Counter


def top_words(text: str, n: int) -> list[tuple[str, int]]:
    """The n most common words in text, lowercased, with their counts.

    Higher counts come first. Equal counts are sorted alphabetically.

    >>> top_words("the cat and the hat", 2)
    [('the', 2), ('and', 1)]
    """
    counts = Counter(text.lower().split())
    ranked = sorted(counts.items(), key=lambda pair: (-pair[1], pair[0]))
    return ranked[:n]


if __name__ == "__main__":
    print(top_words("the cat and the hat", 2))
    print(top_words("Go go GO stop", 5))
