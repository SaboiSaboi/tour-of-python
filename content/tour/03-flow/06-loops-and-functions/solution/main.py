def sqrt(x: float) -> float:
    """Square root of x (x >= 0) by Newton's method.

    >>> round(sqrt(2.0), 6)
    1.414214
    """
    if x == 0:
        return 0.0
    z = 1.0
    while True:
        change = (z * z - x) / (2 * z)
        z -= change
        if abs(change) < 1e-12:
            return z


if __name__ == "__main__":
    print(sqrt(2.0))
    print(sqrt(9.0))
