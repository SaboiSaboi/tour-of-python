from collections import deque


def course_order(n: int, prereqs: list[tuple[int, int]]) -> list[int]:
    """An order to take courses 0..n-1, or [] if prerequisites form a cycle.

    (a, b) in prereqs means b must come before a.

    >>> course_order(3, [(1, 0), (2, 1)])
    [0, 1, 2]
    """
    # your code here
    return []


if __name__ == "__main__":
    print(course_order(3, [(1, 0), (2, 1)]))
    print(course_order(4, [(1, 0), (2, 0), (3, 1), (3, 2)]))
    print(course_order(2, [(0, 1), (1, 0)]))
