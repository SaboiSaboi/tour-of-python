import heapq


def top_k(nums: list[int], k: int) -> list[int]:
    """The k largest numbers, largest first. Duplicates count separately.

    >>> top_k([5, 1, 9, 3, 9, 7], 3)
    [9, 9, 7]
    """
    heap: list[int] = []
    # your code here
    return heap


if __name__ == "__main__":
    print(top_k([5, 1, 9, 3, 9, 7], 3))
