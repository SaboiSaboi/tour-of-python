from checks import close, eq, raises
from main import Vector


def test_repr():
    eq(repr(Vector(1, 2)), "Vector(1, 2)")


def test_equality():
    eq(Vector(1, 2) == Vector(1, 2), True)
    eq(Vector(1, 2) == Vector(2, 1), False)
    eq(Vector(1, 2) == (1, 2), False)


def test_add():
    eq(Vector(1, 2) + Vector(3, -4), Vector(4, -2))


def test_scalar_multiply_on_both_sides():
    eq(Vector(1, -2) * 3, Vector(3, -6))
    eq(3 * Vector(1, -2), Vector(3, -6))
    eq(Vector(2, 4) * 0.5, Vector(1.0, 2.0))


def test_abs_is_length():
    close(abs(Vector(3, 4)), 5.0)
    close(abs(Vector(0, 0)), 0.0)


def test_wrong_types_raise_type_error():
    raises(TypeError, lambda: Vector(1, 2) + 5)
    raises(TypeError, lambda: Vector(1, 2) * Vector(1, 2))
    raises(TypeError, lambda: Vector(1, 2) * "3")
