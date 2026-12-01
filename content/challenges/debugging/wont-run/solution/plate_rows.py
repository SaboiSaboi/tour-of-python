"""Group 96-well names by row."""


def well_row(name: str) -> str:
    """Row letter of a well name, in uppercase.

    >>> well_row("b07")
    'B'
    """
    return name[0].upper()


def wells_in_row(wells: list[str], row: str) -> list[str]:
    """The wells that sit in the given row, keeping their order.

    >>> wells_in_row(["A01", "B02", "A05"], "A")
    ['A01', 'A05']
    """
    return [w for w in wells if well_row(w) == row]


def count_by_row(wells: list[str]) -> dict[str, int]:
    """How many wells are in each row. Rows with no wells are left out.

    >>> count_by_row(["A01", "B02", "A05"])
    {'A': 2, 'B': 1}
    """
    counts = {}
    for w in wells:
        row = well_row(w)
        if row in counts:
            counts[row] += 1
        else:
            counts[row] = 1
    return counts


def is_edge(name: str) -> bool:
    """True for edge wells (row A or H, or column 1 or 12), which evaporate faster.

    >>> is_edge("A05")
    True
    >>> is_edge("D06")
    False
    """
    row, col = well_row(name), int(name[1:])
    if row == "A" or row == "H":
        return True
    return col in (1, 12)
