from checks import eq
from main import flatten


def test_example():
    eq(flatten([1, [2, [3, 4]], 5]), [1, 2, 3, 4, 5])


def test_already_flat():
    eq(flatten([3, 1, 2]), [3, 1, 2])


def test_empty_lists():
    eq(flatten([]), [])
    eq(flatten([[], [[]], [[], []]]), [])


def test_deep_nesting():
    nested = [9]
    for _ in range(50):
        nested = [nested, 0]
    eq(flatten(nested), [9] + [0] * 50)


def test_input_unchanged():
    data = [1, [2, [3]], [4]]
    flatten(data)
    eq(data, [1, [2, [3]], [4]])
