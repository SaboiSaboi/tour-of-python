def mean(values: list[float]) -> float | None:
    """Average of values, or None if the list is empty.

    >>> mean([1.0, 2.0, 6.0])
    3.0
    """
    if not values:
        return None
    return sum(values) / len(values)


if __name__ == "__main__":
    print(mean([1.0, 2.0, 6.0]))
    print(mean([]))
