from checks import eq, grows_like
from main import common_items


def test_example():
    eq(common_items([5, 1, 3, 1], [1, 5, 7]), [5, 1, 1])


def test_empty():
    eq(common_items([], [1, 2]), [])
    eq(common_items([1, 2], []), [])


def test_nothing_in_common():
    eq(common_items([1, 2, 3], [4, 5]), [])


def test_order_of_first():
    eq(common_items([3, 2, 1], [1, 2, 3]), [3, 2, 1])


def make_input(size: int) -> tuple[list[int], list[int]]:
    # No overlap, so a list search always scans to the end.
    return list(range(size)), list(range(size, 2 * size))


def test_speed_is_linear():
    grows_like("O(n)", lambda pair: common_items(*pair), make_input, n=1000)
