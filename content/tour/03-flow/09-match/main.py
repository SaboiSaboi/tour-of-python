def describe(command: object) -> str:
    """Say what kind of command this is.

    >>> describe(["go", "north"])
    'move north'
    """
    match command:
        case "quit":
            return "bye"
        case ["go", direction]:
            return f"move {direction}"
        case ["drop", *items] if items:
            return f"drop {len(items)} things"
        case {"type": "click", "x": x, "y": y}:
            return f"click at {x},{y}"
        case int(n) if n < 0:
            return "negative number"
        case _:
            return f"unknown: {command!r}"


for c in ["quit", ["go", "north"], ["drop", "key", "map"], ["drop"],
          {"type": "click", "x": 3, "y": 4}, -5, 42]:
    print(describe(c))
