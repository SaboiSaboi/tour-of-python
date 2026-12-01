import re
from collections import Counter


def parse_line(line: str) -> tuple[str, str, int] | None:
    """Method, path and status of one log line, or None if it doesn't parse.

    >>> parse_line('1.2.3.4 - - [01/Mar/2024:10:00:01] "GET /home HTTP/1.1" 200 512')
    ('GET', '/home', 200)
    """
    return None


def status_counts(lines: list[str]) -> dict[int, int]:
    """How many lines have each status code. Bad lines are skipped.

    >>> status_counts(['1.2.3.4 - - [x] "GET / HTTP/1.1" 404 0', 'oops'])
    {404: 1}
    """
    return {}


def busiest_path(lines: list[str]) -> str | None:
    """The most requested path. Ties go to the path that sorts first.

    >>> busiest_path(['1.2.3.4 - - [x] "GET /a HTTP/1.1" 200 5'])
    '/a'
    """
    return None


if __name__ == "__main__":
    log = [
        '1.2.3.4 - - [01/Mar/2024:10:00:01] "GET /home HTTP/1.1" 200 512',
        '1.2.3.4 - - [01/Mar/2024:10:00:02] "POST /login HTTP/1.1" 302 0',
        '5.6.7.8 - - [01/Mar/2024:10:00:03] "GET /home HTTP/1.1" 200 512',
        "not a request",
    ]
    print(parse_line(log[0]))
    print(status_counts(log))
    print(busiest_path(log))
