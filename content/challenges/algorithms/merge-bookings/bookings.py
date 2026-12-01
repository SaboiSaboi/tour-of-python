"""Busy times for a shared instrument."""


def busy_blocks(bookings: list[tuple[int, int]]) -> list[tuple[int, int]]:
    """Merge overlapping or touching bookings into sorted busy blocks.

    >>> busy_blocks([(90, 120), (60, 100), (200, 230)])
    [(60, 120), (200, 230)]
    """
    raise NotImplementedError("write busy_blocks")
