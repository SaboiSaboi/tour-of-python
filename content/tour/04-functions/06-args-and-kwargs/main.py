def total(*nums: float) -> float:
    """Sum any number of arguments.

    >>> total(1, 2, 3)
      nums is a tuple: (1, 2, 3)
    6
    """
    print(f"  nums is a {type(nums).__name__}: {nums}")
    return sum(nums)


def describe(name: str, **details: str) -> str:
    """Name followed by key=value pairs.

    >>> describe("mug", size="L")
      details is a dict: {'size': 'L'}
    'mug (size=L)'
    """
    print(f"  details is a {type(details).__name__}: {details}")
    pairs = ", ".join(f"{k}={v}" for k, v in details.items())
    return f"{name} ({pairs})"


print(total(1, 2, 3))
print(describe("mug", size="L", material="clay"))

values = [4, 5, 6]
options = {"size": "S"}
print(total(*values))  # same as total(4, 5, 6)
print(describe("cup", **options))  # same as describe("cup", size="S")
