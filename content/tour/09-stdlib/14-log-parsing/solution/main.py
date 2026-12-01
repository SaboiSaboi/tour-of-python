import re
from collections import Counter

LINE = re.compile(r'"(\w+) (\S+) [^"]*" (\d{3})')


def parse_line(line: str) -> tuple[str, str, int] | None:
    """Method, path and status of one log line, or None if it doesn't parse.

    >>> parse_line('1.2.3.4 - - [01/Mar/2024:10:00:01] "GET /home HTTP/1.1" 200 512')
    ('GET', '/home', 200)
    """
    m = LINE.search(line)
    if m is None:
        return None
    method, path, status = m.groups()
    return method, path, int(status)


def status_counts(lines: list[str]) -> dict[int, int]:
    """How many lines have each status code. Bad lines are skipped.

    >>> status_counts(['1.2.3.4 - - [x] "GET / HTTP/1.1" 404 0', 'oops'])
    {404: 1}
    """
    parsed = [parse_line(line) for line in lines]
    return dict(Counter(p[2] for p in parsed if p is not None))


def busiest_path(lines: list[str]) -> str | None:
    """The most requested path. Ties go to the path that sorts first.

    >>> busiest_path(['1.2.3.4 - - [x] "GET /a HTTP/1.1" 200 5'])
    '/a'
    """
    parsed = [parse_line(line) for line in lines]
    counts = Counter(p[1] for p in parsed if p is not None)
    if not counts:
        return None
    return min(counts, key=lambda path: (-counts[path], path))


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
