from itertools import count, cycle, islice
from typing import Iterator


def primes() -> Iterator[int]:
    """Yield prime numbers forever.

    >>> list(islice(primes(), 5))
    [2, 3, 5, 7, 11]
    """
    found: list[int] = []
    for n in count(2):
        if all(n % p for p in found if p * p <= n):
            found.append(n)
            yield n


print(list(islice(primes(), 8)))
print(list(islice(count(10, 5), 4)))
print(list(islice(cycle("ab"), 5)))

for i, p in enumerate(primes()):
    if p > 50:
        print(f"first prime over 50 is {p}, prime number {i + 1}")
        break

try:
    primes()[:5]
except TypeError as err:
    print("TypeError:", err)
