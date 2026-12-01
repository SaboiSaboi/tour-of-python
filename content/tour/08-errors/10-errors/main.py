class ConfigError(Exception):  # should also be a ValueError
    """A problem in a config file. The message says which line."""


def parse_config(text: str) -> dict[str, int]:
    """Parse lines of 'key = value' into a dict of ints.

    >>> parse_config("# server\\nport = 8080\\nworkers=4\\n")
    {'port': 8080, 'workers': 4}
    """
    return {}  # your code here


if __name__ == "__main__":
    print(parse_config("# server\nport = 8080\n\nworkers=4\n"))
    for bad in ["port = 80\noops", "port = eighty", "a = 1\nb = 2\na = 3"]:
        try:
            parse_config(bad)
        except ValueError as e:
            print(f"{type(e).__name__}: {e}")
