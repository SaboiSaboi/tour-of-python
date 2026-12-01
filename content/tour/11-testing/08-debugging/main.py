def total(lines: list[str]) -> int:
    """Sum the numbers in lines, skipping any that can't be read.

    >>> total(["1", "2"])
    3
    """
    result = 0
    for line in lines:
        try:
            result += int(line)
        except ValueError:
            print("skipped:", line)
            print("skipped:", repr(line))
    return result


rows = ["10", "20", "30\u200b"]  # the last one was pasted from a web page
print(total(rows))
