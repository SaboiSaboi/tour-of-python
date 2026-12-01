"""Busy times for a shared instrument."""


def busy_blocks(bookings: list[tuple[int, int]]) -> list[tuple[int, int]]:
    """Merge overlapping or touching bookings into sorted busy blocks.

    >>> busy_blocks([(90, 120), (60, 100), (200, 230)])
    [(60, 120), (200, 230)]
    """
    blocks: list[tuple[int, int]] = []
    for start, end in sorted(bookings):
        if blocks and start <= blocks[-1][1]:
            last_start, last_end = blocks[-1]
            blocks[-1] = (last_start, max(last_end, end))
        else:
            blocks.append((start, end))
    return blocks
