def record(name: str, score: int, *, board: dict[str, list[int]] | None = None) -> dict[str, list[int]]:
    """Add score under name on board, and return the board.

    >>> record("ana", 3, board={"bo": [1]})
    {'bo': [1], 'ana': [3]}
    """
    if board is None:
        board = {}
    board.setdefault(name, []).append(score)
    return board


if __name__ == "__main__":
    print(record("ana", 3))
    print(record("bo", 5))  # should be {'bo': [5]}
