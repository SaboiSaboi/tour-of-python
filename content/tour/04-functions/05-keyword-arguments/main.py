def connect(host: str, port: int = 5432, *, timeout: float = 1.0, retry: bool = False) -> str:
    """Describe a connection. timeout and retry are keyword-only.

    >>> connect("db", timeout=2.0)
    'db:5432 timeout=2.0 retry=False'
    """
    return f"{host}:{port} timeout={timeout} retry={retry}"


def clamp(value: float, low: float, high: float, /) -> float:
    """Limit value to [low, high]. All parameters are positional-only.

    >>> clamp(15, 0, 10)
    10
    """
    return max(low, min(value, high))


print(connect("db"))
print(connect(port=6543, host="cache", retry=True))
print(clamp(15, 0, 10))

try:
    connect("db", 5432, 3.0)
except TypeError as err:
    print("TypeError:", err)

try:
    clamp(value=5, low=0, high=10)
except TypeError as err:
    print("TypeError:", err)
