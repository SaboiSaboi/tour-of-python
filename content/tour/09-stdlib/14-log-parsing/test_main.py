from checks import eq
from main import busiest_path, parse_line, status_counts

LOG = [
    '1.2.3.4 - - [01/Mar/2024:10:00:01] "GET /home HTTP/1.1" 200 512',
    '1.2.3.4 - - [01/Mar/2024:10:00:02] "POST /login HTTP/1.1" 302 0',
    '5.6.7.8 - - [01/Mar/2024:10:00:03] "GET /home HTTP/1.1" 200 512',
    '5.6.7.8 - - [01/Mar/2024:10:00:04] "GET /missing HTTP/1.1" 404 0',
    "not a request",
    "",
]


def test_parse_line():
    eq(parse_line(LOG[0]), ("GET", "/home", 200))
    eq(parse_line(LOG[1]), ("POST", "/login", 302))


def test_parse_bad_line():
    eq(parse_line("not a request"), None)
    eq(parse_line(""), None)


def test_status_counts():
    eq(status_counts(LOG), {200: 2, 302: 1, 404: 1})
    eq(status_counts([]), {})


def test_busiest_path():
    eq(busiest_path(LOG), "/home")


def test_busiest_path_tie_and_empty():
    tie = [LOG[3], LOG[1]]  # /missing and /login once each
    eq(busiest_path(tie), "/login")
    eq(busiest_path(["nothing here"]), None)
