def grade(score: int) -> str:
    """Letter grade for a score from 0 to 100.

    >>> grade(95)
    'A'
    """
    if score >= 90:
        return "A"
    elif score >= 70:
        return "B"
    elif score >= 50:
        return "C"
    else:
        return "F"


print(grade(95), grade(72), grade(50), grade(12))

items = []
if not items:
    print("nothing to do")
