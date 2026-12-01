import sys


def pick_tool(task: str) -> str:
    """The usual tool for an "io" or "cpu" bound task.

    >>> pick_tool("io")
    'asyncio or threads'
    """
    if task == "io":
        return "asyncio or threads"
    if task == "cpu":
        return "processes"
    raise ValueError(f"unknown task kind: {task!r}")


tasks = {"download 100 pages": "io", "resize 1000 images": "cpu", "query a database": "io"}
for name, kind in tasks.items():
    print(f"{name:<20} {kind:<4} -> {pick_tool(kind)}")

gil = getattr(sys, "_is_gil_enabled", lambda: True)()
print(f"GIL enabled: {gil}")
