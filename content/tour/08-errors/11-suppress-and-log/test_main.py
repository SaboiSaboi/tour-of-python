from checks import eq, raises
from main import suppress_and_log


def test_suppresses_and_logs():
    log: list[str] = []
    with suppress_and_log(log, ValueError):
        raise ValueError("bad row")
    eq(log, ["ValueError: bad row"])


def test_rest_of_block_is_skipped():
    log: list[str] = []
    reached = False
    with suppress_and_log(log, KeyError):
        {}["missing"]
        reached = True
    eq(reached, False)
    eq(log, ["KeyError: 'missing'"])


def test_no_error_logs_nothing():
    log: list[str] = []
    ran = False
    with suppress_and_log(log, ValueError):
        ran = True
    eq((ran, log), (True, []))


def test_other_errors_pass_through():
    log: list[str] = []

    def run() -> None:
        with suppress_and_log(log, ValueError):
            raise TypeError("not mine")

    raises(TypeError, run)
    eq(log, [])


def test_subclasses_and_several_types():
    log: list[str] = []
    with suppress_and_log(log, LookupError, ZeroDivisionError):
        [][1]
    with suppress_and_log(log, LookupError, ZeroDivisionError):
        1 / 0
    eq(log, ["IndexError: list index out of range", "ZeroDivisionError: division by zero"])
