from checks import eq, grows_like
from main import LRUCache


def test_example():
    cache = LRUCache(2)
    cache.put(1, 1)
    cache.put(2, 2)
    eq(cache.get(1), 1)
    cache.put(3, 3)  # evicts 2
    eq(cache.get(2), -1)
    cache.put(4, 4)  # evicts 1
    eq(cache.get(1), -1)
    eq(cache.get(3), 3)
    eq(cache.get(4), 4)


def test_get_counts_as_a_use():
    cache = LRUCache(2)
    cache.put(1, 1)
    cache.put(2, 2)
    cache.get(1)
    cache.put(3, 3)  # 2 is now the oldest
    eq([cache.get(1), cache.get(2), cache.get(3)], [1, -1, 3])


def test_put_updates_and_counts_as_a_use():
    cache = LRUCache(2)
    cache.put(1, 1)
    cache.put(2, 2)
    cache.put(1, 100)
    cache.put(3, 3)  # 2 is now the oldest
    eq([cache.get(1), cache.get(2), cache.get(3)], [100, -1, 3])


def test_capacity_one():
    cache = LRUCache(1)
    cache.put(1, 1)
    cache.put(2, 2)
    eq([cache.get(1), cache.get(2)], [-1, 2])


def busy_cache(size: int) -> None:
    """Fill a cache, read it newest-first, then push everything out."""
    cache = LRUCache(size)
    for k in range(size):
        cache.put(k, k)
    for k in reversed(range(size)):
        cache.get(k)
    for k in range(size, 2 * size):
        cache.put(k, k)


def test_speed():
    grows_like("O(n)", busy_cache, lambda size: size, n=2000)
