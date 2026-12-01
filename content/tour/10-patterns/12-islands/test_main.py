from checks import eq, grows_like
from main import count_islands


def test_example():
    eq(count_islands(["110", "100", "001"]), 2)


def test_three_islands():
    eq(count_islands(["11000", "11000", "00100", "00011"]), 3)


def test_diagonal_does_not_join():
    eq(count_islands(["101", "010", "101"]), 5)


def test_empty_and_no_land():
    eq(count_islands([]), 0)
    eq(count_islands(["000", "000"]), 0)


def test_one_snake_island():
    eq(count_islands(["11111", "00001", "11111", "10000", "11111"]), 1)


def test_speed():
    # One island of land 40 cells wide: deeper than the recursion limit.
    grows_like("O(n)", count_islands, lambda size: ["1" * 40] * (size // 40), n=4000)
