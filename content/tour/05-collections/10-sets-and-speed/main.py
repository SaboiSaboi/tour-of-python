import time

n = 5000
ids = [f"S{i}" for i in range(n)]
wanted = ids[::-1]

start = time.perf_counter()
found = [x for x in wanted if x in ids]  # list: each check scans the list
print(f"list: {time.perf_counter() - start:.3f} s")

id_set = set(ids)
start = time.perf_counter()
found = [x for x in wanted if x in id_set]  # set: each check is one lookup
print(f"set:  {time.perf_counter() - start:.3f} s")
