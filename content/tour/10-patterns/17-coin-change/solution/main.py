def min_coins(coins: list[int], amount: int) -> int:
    """Fewest coins adding up to amount, or -1 if impossible.

    >>> min_coins([1, 2, 5], 11)
    3
    """
    impossible = amount + 1  # more coins than any real answer needs
    best = [0] + [impossible] * amount  # best[a] = fewest coins for amount a
    for a in range(1, amount + 1):
        for coin in coins:
            if coin <= a and best[a - coin] + 1 < best[a]:
                best[a] = best[a - coin] + 1
    return best[amount] if best[amount] != impossible else -1


if __name__ == "__main__":
    print(min_coins([1, 2, 5], 11))
    print(min_coins([1, 3, 4], 6))
    print(min_coins([2], 3))
