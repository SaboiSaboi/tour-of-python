from checks import eq, grows_like
from main import course_order


def check_valid(n: int, prereqs: list[tuple[int, int]]) -> None:
    order = course_order(n, prereqs)
    eq(sorted(order), list(range(n)))
    position = {course: i for i, course in enumerate(order)}
    for a, b in prereqs:
        assert position[b] < position[a], f"{b} must come before {a} in {order}"


def test_example():
    eq(course_order(3, [(1, 0), (2, 1)]), [0, 1, 2])


def test_diamond():
    check_valid(4, [(1, 0), (2, 0), (3, 1), (3, 2)])


def test_no_prerequisites():
    check_valid(3, [])
    eq(course_order(0, []), [])


def test_cycle():
    eq(course_order(2, [(0, 1), (1, 0)]), [])
    eq(course_order(4, [(1, 0), (2, 1), (3, 2), (1, 3)]), [])


def test_speed():
    # A long chain listed backwards: scanning for a free course each step is O(n^2).
    def make(size: int) -> tuple[int, list[tuple[int, int]]]:
        return size, [(i, i + 1) for i in range(size - 1)]

    grows_like("O(n)", lambda args: course_order(*args), make, n=1000)
