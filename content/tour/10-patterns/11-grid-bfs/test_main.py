from checks import eq, grows_like
from main import shortest_path


def test_example():
    eq(shortest_path(["..#", "#..", "#.."]), 4)


def test_open_grid():
    eq(shortest_path(["....", "....", "...."]), 5)


def test_detour_around_a_wall():
    eq(shortest_path(["...", "##.", "...", ".##", "..."]), 10)


def test_blocked():
    eq(shortest_path([".#", "#."]), -1)
    eq(shortest_path(["#."]), -1)


def test_one_cell():
    eq(shortest_path(["."]), 0)


def test_speed():
    # An open grid 40 cells wide: every cell gets visited.
    grows_like("O(n)", shortest_path, lambda size: ["." * 40] * (size // 40), n=1000)
