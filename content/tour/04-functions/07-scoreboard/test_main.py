from checks import eq, raises
from main import record


def test_new_board():
    eq(record("ana", 3), {"ana": [3]})


def test_boards_are_not_shared():
    record("ana", 3)
    eq(record("bo", 5), {"bo": [5]})


def test_updates_given_board_in_place():
    board = {"ana": [1]}
    result = record("ana", 4, board=board)
    eq(result, {"ana": [1, 4]})
    eq(result is board, True)


def test_board_is_keyword_only():
    raises(TypeError, record, "ana", 3, {})
