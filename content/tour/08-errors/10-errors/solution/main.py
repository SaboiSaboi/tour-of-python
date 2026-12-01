class ConfigError(ValueError):
    """A problem in a config file. The message says which line."""


def parse_config(text: str) -> dict[str, int]:
    """Parse lines of 'key = value' into a dict of ints.

    >>> parse_config("# server\\nport = 8080\\nworkers=4\\n")
    {'port': 8080, 'workers': 4}
    """
    config: dict[str, int] = {}
    for number, raw in enumerate(text.splitlines(), start=1):
        line = raw.strip()
        if not line or line.startswith("#"):
            continue
        key, sep, value = (part.strip() for part in line.partition("="))
        if not sep or not key:
            raise ConfigError(f"line {number}: expected 'key = value', got {line!r}")
        if key in config:
            raise ConfigError(f"line {number}: duplicate key {key!r}")
        try:
            config[key] = int(value)
        except ValueError as e:
            raise ConfigError(f"line {number}: {key!r} must be a whole number, got {value!r}") from e
    return config


if __name__ == "__main__":
    print(parse_config("# server\nport = 8080\n\nworkers=4\n"))
    for bad in ["port = 80\noops", "port = eighty", "a = 1\nb = 2\na = 3"]:
        try:
            parse_config(bad)
        except ValueError as e:
            print(f"{type(e).__name__}: {e}")
