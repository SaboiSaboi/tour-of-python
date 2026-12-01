from checks import eq, grows_like
from main import rooms_needed


def test_example():
    eq(rooms_needed([(0, 30), (5, 10), (15, 20)]), 2)


def test_back_to_back_share_a_room():
    eq(rooms_needed([(9, 10), (10, 11), (11, 12)]), 1)


def test_unsorted_and_all_overlap():
    eq(rooms_needed([(4, 9), (1, 5), (2, 6), (3, 7)]), 4)


def test_empty_and_one():
    eq(rooms_needed([]), 0)
    eq(rooms_needed([(3, 4)]), 1)


def test_duplicates():
    eq(rooms_needed([(1, 3), (1, 3), (5, 6)]), 2)


def test_speed():
    # Short meetings that never overlap, in reverse order.
    grows_like("O(n log n)", rooms_needed, lambda size: [(2 * i, 2 * i + 1) for i in range(size, 0, -1)], n=1000)
