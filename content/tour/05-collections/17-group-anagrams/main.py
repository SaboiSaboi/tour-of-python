def group_anagrams(words: list[str]) -> list[list[str]]:
    """Group words that use the same letters.

    Groups appear in the order of their first word. Words in a group keep
    their input order.

    >>> group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"])
    [['eat', 'tea', 'ate'], ['tan', 'nat'], ['bat']]
    """
    return []


if __name__ == "__main__":
    print(group_anagrams(["eat", "tea", "tan", "ate", "nat", "bat"]))
