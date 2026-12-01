def reverse_digits(n: int) -> int:
    """n with its digits reversed, keeping the sign.

    >>> reverse_digits(-450)
    -54
    """
    flipped = int(str(abs(n))[::-1])
    return -flipped if n < 0 else flipped


if __name__ == "__main__":
    print(reverse_digits(123))
    print(reverse_digits(-450))
