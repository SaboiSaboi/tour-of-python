import time

items = [3, 1, 4, 1, 5]
items.append(9)       # end: O(1)
items.insert(0, 2)    # front: O(n), every item shifts
last = items.pop()    # end: O(1)
first = items.pop(0)  # front: O(n)
items.remove(1)       # removes the first 1 only
print(items, last, first, items.index(5))

n = 50_000
start = time.perf_counter()
a = []
for i in range(n):
    a.append(i)
print(f"append:    {time.perf_counter() - start:.3f} s")

start = time.perf_counter()
b = []
for i in range(n):
    b.insert(0, i)
print(f"insert(0): {time.perf_counter() - start:.3f} s")
