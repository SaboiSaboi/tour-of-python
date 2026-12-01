import heapq


def top_k(nums: list[int], k: int) -> list[int]:
    """The k largest numbers, largest first. Duplicates count separately.

    >>> top_k([5, 1, 9, 3, 9, 7], 3)
    [9, 9, 7]
    """
    heap: list[int] = []
    if k <= 0:
        return heap
    for x in nums:
        if len(heap) < k:
            heapq.heappush(heap, x)
        elif x > heap[0]:
            heapq.heapreplace(heap, x)  # drop the smallest, add x
    return sorted(heap, reverse=True)


if __name__ == "__main__":
    print(top_k([5, 1, 9, 3, 9, 7], 3))
