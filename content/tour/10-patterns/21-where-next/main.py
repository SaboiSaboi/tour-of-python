SIGNALS = {
    "have I seen the partner of this?": "hash map",
    "sorted input, find a pair": "two pointers",
    "longest contiguous run with a rule": "sliding window",
    "sums of many ranges": "prefix sums",
    "sorted, or an answer that flips once": "binary search",
    "things that nest": "stack",
    "next greater element": "monotonic stack",
    "fewest steps, equal cost": "BFS with a deque",
    "connected pieces": "DFS with a stack",
    "dependencies, in what order": "topological sort",
    "overlapping ranges": "sort, then sweep",
    "top k, or merge sorted streams": "heap",
    "list every possibility": "backtracking",
    "fewest, most, or how many ways": "dynamic programming",
}


def pattern_for(signal: str) -> str:
    """The pattern to reach for when you see a signal.

    >>> pattern_for("things that nest")
    'stack'
    """
    return SIGNALS.get(signal, "brute force first, then look for repeated work")


for signal in SIGNALS:
    print(f"{signal:38} -> {pattern_for(signal)}")
