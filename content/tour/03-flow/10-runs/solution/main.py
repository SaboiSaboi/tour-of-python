def encode(text: str) -> str:
    """Run-length encode text: each character followed by its run length.

    >>> encode("aaabccdddd")
    'a3b1c2d4'
    """
    if not text:
        return ""
    pieces = []
    current, count = text[0], 0
    for ch in text:
        if ch == current:
            count += 1
        else:
            pieces.append(f"{current}{count}")
            current, count = ch, 1
    pieces.append(f"{current}{count}")  # the last run
    return "".join(pieces)


if __name__ == "__main__":
    print(encode("aaabccdddd"))
    print(encode("zzzzzzzzzzzz"))
