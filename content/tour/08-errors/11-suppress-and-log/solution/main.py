from collections.abc import Iterator
from contextlib import contextmanager


@contextmanager
def suppress_and_log(log: list[str], *exc_types: type[BaseException]) -> Iterator[None]:
    """Swallow the listed exceptions, appending "Type: message" to log.

    >>> log: list[str] = []
    >>> with suppress_and_log(log, KeyError):
    ...     {}["missing"]
    >>> log
    ["KeyError: 'missing'"]
    """
    try:
        yield
    except exc_types as e:
        log.append(f"{type(e).__name__}: {e}")


if __name__ == "__main__":
    log: list[str] = []
    for row in ["10", "x", "30", ""]:
        with suppress_and_log(log, ValueError):
            print(int(row) * 2)
    print(log)
