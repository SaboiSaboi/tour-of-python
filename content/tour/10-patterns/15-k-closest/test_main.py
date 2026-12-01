from checks import eq, grows_like
from main import k_closest


def test_example():
    eq(k_closest([(3, 3), (1, 2), (-2, 4)], 2), [(1, 2), (3, 3)])


def test_ties_broken_by_point():
    eq(k_closest([(0, 1), (1, 0), (-1, 0), (0, -1)], 3), [(-1, 0), (0, -1), (0, 1)])


def test_k_bigger_than_list_and_zero():
    eq(k_closest([(2, 2), (1, 1)], 5), [(1, 1), (2, 2)])
    eq(k_closest([(2, 2), (1, 1)], 0), [])


def test_empty_and_duplicates():
    eq(k_closest([], 3), [])
    eq(k_closest([(1, 1), (5, 5), (1, 1)], 2), [(1, 1), (1, 1)])


def test_speed():
    def make(size: int) -> list[tuple[int, int]]:
        return [(i % 1000 - 500, i // 1000) for i in range(size, 0, -1)]

    grows_like("O(n log n)", lambda points: k_closest(points, 10), make, n=4000)
