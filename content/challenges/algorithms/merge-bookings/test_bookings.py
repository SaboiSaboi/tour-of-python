import random

from bookings import busy_blocks
from checks import eq, grows_like


def test_example():
    eq(busy_blocks([(90, 120), (60, 100), (200, 230)]), [(60, 120), (200, 230)])


def test_empty_and_single():
    eq(busy_blocks([]), [])
    eq(busy_blocks([(10, 20)]), [(10, 20)])


def test_touching_bookings_merge():
    eq(busy_blocks([(90, 120), (60, 90)]), [(60, 120)])


def test_booking_inside_another():
    eq(busy_blocks([(0, 100), (10, 20), (30, 40)]), [(0, 100)])


def test_gap_stays_a_gap():
    eq(busy_blocks([(0, 10), (11, 20)]), [(0, 10), (11, 20)])


def test_input_not_changed():
    bookings = [(30, 40), (0, 10)]
    busy_blocks(bookings)
    eq(bookings, [(30, 40), (0, 10)])


def test_speed():
    def separate_bookings(size):
        # No overlaps, so a naive approach can't stop early.
        items = [(i * 10, i * 10 + 5) for i in range(size)]
        random.Random(size).shuffle(items)
        return items

    grows_like("O(n log n)", busy_blocks, separate_bookings, n=1000)
