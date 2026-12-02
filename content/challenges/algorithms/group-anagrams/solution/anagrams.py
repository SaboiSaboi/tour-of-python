from collections import defaultdict


def group_anagrams(words):
    """Group anagrams together, preserving group and element order."""
    groups = defaultdict(list)
    for word in words:
        key = "".join(sorted(word))
        groups[key].append(word)
    return list(groups.values())
