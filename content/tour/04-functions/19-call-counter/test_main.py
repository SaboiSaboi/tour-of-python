from checks import eq
from main import count_calls


def test_starts_at_zero_and_counts():
    @count_calls
    def ping() -> str:
        return "pong"

    eq(ping.calls, 0)
    ping()
    ping()
    ping()
    eq(ping.calls, 3)


def test_passes_arguments_and_returns_result():
    @count_calls
    def area(width: float, height: float = 1.0) -> float:
        return width * height

    eq(area(3, 4), 12)
    eq(area(2, height=5), 10)
    eq(area(7), 7.0)
    eq(area.calls, 3)


def test_keeps_name_and_docstring():
    @count_calls
    def greet(name: str) -> str:
        """Say hello."""
        return "hello " + name

    eq(greet.__name__, "greet")
    eq(greet.__doc__, "Say hello.")


def test_counts_are_separate():
    @count_calls
    def a() -> None:
        pass

    @count_calls
    def b() -> None:
        pass

    a()
    a()
    b()
    eq((a.calls, b.calls), (2, 1))
