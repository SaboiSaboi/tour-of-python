from collections import OrderedDict


class LRUCache:
    """Hold at most capacity items. When full, drop the least recently used.

    >>> cache = LRUCache(2)
    >>> cache.put(1, 10)
    >>> cache.put(2, 20)
    >>> cache.get(1)
    10
    >>> cache.put(3, 30)  # evicts 2, the least recently used
    >>> cache.get(2)
    -1
    """

    def __init__(self, capacity: int) -> None:
        self.capacity = capacity
        self.items: OrderedDict[int, int] = OrderedDict()  # oldest first

    def get(self, key: int) -> int:
        """The value for key, or -1 if it's missing. A hit counts as a use.

        >>> LRUCache(1).get(7)
        -1
        """
        if key not in self.items:
            return -1
        self.items.move_to_end(key)
        return self.items[key]

    def put(self, key: int, value: int) -> None:
        """Insert or update key. Counts as a use. May evict the oldest item.

        >>> LRUCache(1).put(7, 70)
        """
        self.items[key] = value
        self.items.move_to_end(key)
        if len(self.items) > self.capacity:
            self.items.popitem(last=False)


if __name__ == "__main__":
    cache = LRUCache(2)
    cache.put(1, 10)
    cache.put(2, 20)
    print(cache.get(1))  # 10, and 1 is now the newest
    cache.put(3, 30)  # full: evicts 2
    print(cache.get(2), cache.get(3))  # -1 30
