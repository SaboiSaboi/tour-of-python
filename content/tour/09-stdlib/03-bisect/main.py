import bisect

scores = [10, 20, 20, 30, 40]
print(bisect.bisect_left(scores, 20))   # first 20 is at 1
print(bisect.bisect_right(scores, 20))  # just after the last 20
bisect.insort(scores, 25)
print(scores)


def grade(score: int) -> str:
    """Letter grade for a score from 0 to 100.

    >>> grade(85)
    'B'
    """
    cutoffs = [60, 70, 80, 90]
    return "FDCBA"[bisect.bisect_right(cutoffs, score)]


print([grade(s) for s in [55, 60, 79, 90, 100]])
