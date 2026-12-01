def halvings(n: int) -> int:
    """How many times n can be halved (with //) before it reaches 1.

    >>> halvings(8)
    3
    """
    steps = 0
    while n > 1:
        n //= 2
        steps += 1
    return steps


print(halvings(8), halvings(1000), halvings(1))

n = 6
steps = 0
while n != 1:  # the Collatz sequence
    n = n // 2 if n % 2 == 0 else 3 * n + 1
    steps += 1
print(f"{steps=}")
