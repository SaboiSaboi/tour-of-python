def encode(text: str) -> str:
    """Run-length encode text: each character followed by its run length.

    >>> encode("aaabccdddd")
    'a3b1c2d4'
    """
    return ""


if __name__ == "__main__":
    print(encode("aaabccdddd"))
    print(encode("zzzzzzzzzzzz"))
