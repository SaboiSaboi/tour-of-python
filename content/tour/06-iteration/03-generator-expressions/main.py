import sys

limit = 1_000_000
as_list = [n * n for n in range(limit)]
as_gen = (n * n for n in range(limit))
print(f"list: {sys.getsizeof(as_list):>9} bytes")
print(f"gen:  {sys.getsizeof(as_gen):>9} bytes")
print(sum(as_list) == sum(as_gen))

words = ["apple", "fig", "kiwi", "banana"]
print(sum(1 for w in words if len(w) > 3))  # count matches
print(max(len(w) for w in words))


def is_big(n: int) -> bool:
    """Noisy test so you can see when it runs.

    >>> is_big(5)
    check 5
    False
    """
    print("check", n)
    return n > 10


print(any(is_big(n) for n in [3, 50, 7, 99]))  # stops at 50
