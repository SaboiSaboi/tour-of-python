import time
from collections import deque


def drain_list(items: list[int]) -> int:
    """Empty a list from the front with pop(0). Each pop shifts every item.

    >>> drain_list([1, 2, 3])
    3
    """
    count = 0
    while items:
        items.pop(0)
        count += 1
    return count


def drain_deque(items: deque[int]) -> int:
    """Empty a deque from the front with popleft(). Each pop is O(1).

    >>> drain_deque(deque([1, 2, 3]))
    3
    """
    count = 0
    while items:
        items.popleft()
        count += 1
    return count


n = 50_000
start = time.perf_counter()
drain_list(list(range(n)))
print(f"list.pop(0):     {time.perf_counter() - start:.3f} s")
start = time.perf_counter()
drain_deque(deque(range(n)))
print(f"deque.popleft(): {time.perf_counter() - start:.3f} s")
