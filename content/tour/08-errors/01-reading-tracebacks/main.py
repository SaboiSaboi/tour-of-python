volumes = {"A01": 50.0, "A02": 40.0}


def total_volume(wells: list[str]) -> float:
    """Sum the volumes of the named wells.

    >>> total_volume(["A01", "A02"])
    90.0
    """
    return sum(volumes[w] for w in wells)


def report(wells: list[str]) -> None:
    """Print the total volume of the wells.

    >>> report(["A01"])
    total: 50.0
    """
    print("total:", total_volume(wells))


report(["A01", "A02", "A03"])
