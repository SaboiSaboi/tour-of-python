from checks import eq, raises
from main import ConfigError, parse_config


def error_from(text: str) -> ConfigError | None:
    """The ConfigError that parse_config raises for text, or None."""
    try:
        parse_config(text)
    except ConfigError as e:
        return e
    return None


def test_example():
    text = "# server\nport = 8080\n\nworkers=4\n"
    eq(parse_config(text), {"port": 8080, "workers": 4})


def test_empty_and_comments_only():
    eq(parse_config(""), {})
    eq(parse_config("# nothing here\n\n   \n"), {})


def test_missing_equals_or_key():
    eq(str(error_from("a = 1\n  oops  ")), "line 2: expected 'key = value', got 'oops'")
    eq(str(error_from("= 5")), "line 1: expected 'key = value', got '= 5'")


def test_bad_number_is_chained():
    e = error_from("port = eighty")
    eq(str(e), "line 1: 'port' must be a whole number, got 'eighty'")
    eq(type(e.__cause__).__name__ if e else None, "ValueError")


def test_duplicate_key():
    eq(str(error_from("a = 1\nb = 2\na = 3")), "line 3: duplicate key 'a'")


def test_config_error_is_a_value_error():
    eq(issubclass(ConfigError, ValueError), True)
    raises(ValueError, parse_config, "oops")
