from collections import deque


def course_order(n: int, prereqs: list[tuple[int, int]]) -> list[int]:
    """An order to take courses 0..n-1, or [] if prerequisites form a cycle.

    (a, b) in prereqs means b must come before a.

    >>> course_order(3, [(1, 0), (2, 1)])
    [0, 1, 2]
    """
    unlocks: dict[int, list[int]] = {course: [] for course in range(n)}
    blockers = [0] * n  # in-degree: prerequisites not yet taken
    for a, b in prereqs:
        unlocks[b].append(a)
        blockers[a] += 1
    ready = deque(course for course in range(n) if blockers[course] == 0)
    order: list[int] = []
    while ready:
        course = ready.popleft()
        order.append(course)
        for nxt in unlocks[course]:
            blockers[nxt] -= 1
            if blockers[nxt] == 0:
                ready.append(nxt)
    return order if len(order) == n else []


if __name__ == "__main__":
    print(course_order(3, [(1, 0), (2, 1)]))
    print(course_order(4, [(1, 0), (2, 0), (3, 1), (3, 2)]))
    print(course_order(2, [(0, 1), (1, 0)]))
