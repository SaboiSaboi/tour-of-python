import heapq


def k_closest(points: list[tuple[int, int]], k: int) -> list[tuple[int, int]]:
    """The k points nearest (0, 0), nearest first, ties broken by the point.

    >>> k_closest([(3, 3), (1, 2), (-2, 4)], 2)
    [(1, 2), (3, 3)]
    """
    return heapq.nsmallest(k, points, key=lambda p: (p[0] * p[0] + p[1] * p[1], p))


if __name__ == "__main__":
    print(k_closest([(3, 3), (1, 2), (-2, 4)], 2))
    print(k_closest([(0, 1), (1, 0), (-1, 0), (0, -1)], 3))
