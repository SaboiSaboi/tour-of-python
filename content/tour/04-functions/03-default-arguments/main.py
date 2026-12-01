import time


def greet(name: str, greeting: str = "Hello", punct: str = "!") -> str:
    """Build a greeting.

    >>> greet("Ada")
    'Hello, Ada!'
    """
    return f"{greeting}, {name}{punct}"


print(greet("Ada"))
print(greet("Ada", "Hi"))
print(greet("Ada", "Hi", "?"))


def stamp(label: str, when: float = time.time()) -> str:
    """Label with a timestamp. The default is read once, at def time.

    >>> stamp("x", 1.0)
    'x at 1.0'
    """
    return f"{label} at {when}"


print(stamp("first"))
time.sleep(0.05)
print(stamp("second"))  # same time as first!
