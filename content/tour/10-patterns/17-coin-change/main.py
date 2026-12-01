def min_coins(coins: list[int], amount: int) -> int:
    """Fewest coins adding up to amount, or -1 if impossible.

    >>> min_coins([1, 2, 5], 11)
    3
    """
    # your code here
    return -1


if __name__ == "__main__":
    print(min_coins([1, 2, 5], 11))
    print(min_coins([1, 3, 4], 6))
    print(min_coins([2], 3))
