from checks import eq
from main import count_by_plate


def test_counts():
    eq(count_by_plate([{"plate": "P1"}, {"plate": "P2"}, {"plate": "P1"}]), {"P1": 2, "P2": 1})


def test_empty():
    eq(count_by_plate([]), {})


def test_fresh_dict_each_call():
    count_by_plate([{"plate": "P1"}])
    eq(count_by_plate([{"plate": "P1"}]), {"P1": 1})


def test_insertion_order():
    got = count_by_plate([{"plate": "P9"}, {"plate": "P1"}, {"plate": "P9"}])
    eq(list(got), ["P9", "P1"])
