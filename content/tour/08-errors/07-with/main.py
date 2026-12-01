from pathlib import Path


def write_lines(path: str, lines: list[str]) -> None:
    """Write each line to path, each ending in a newline.

    >>> write_lines("demo.txt", ["a", "b"])
    >>> Path("demo.txt").read_text(encoding="utf-8")
    'a\\nb\\n'
    >>> Path("demo.txt").unlink()
    """
    with open(path, "w", encoding="utf-8") as f:
        for line in lines:
            f.write(line + "\n")


write_lines("notes.txt", ["first", "second"])

with open("notes.txt", encoding="utf-8") as f:
    for line in f:
        print(repr(line))
print("closed after the block:", f.closed)

try:
    with open("notes.txt", encoding="utf-8") as f:
        raise RuntimeError("something broke mid-read")
except RuntimeError as e:
    print(e, "| still closed:", f.closed)

Path("notes.txt").unlink()  # tidy up
