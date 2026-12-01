def count_primes(lo: int, hi: int) -> int:
    """How many primes are in range(lo, hi).

    >>> count_primes(0, 20)
    8
    """
    count = 0
    for n in range(max(lo, 2), hi):
        if all(n % d for d in range(2, int(n**0.5) + 1)):
            count += 1
    return count


limit = 40_000
chunks = [(0, 10_000), (10_000, 20_000), (20_000, 30_000), (30_000, 40_000)]
# With a pool, each chunk would go to a different core.
counts = [count_primes(lo, hi) for lo, hi in chunks]
print(f"{counts=}")
print(f"total: {sum(counts)}, check: {count_primes(0, limit)}")
