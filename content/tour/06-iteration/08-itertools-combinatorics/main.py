from itertools import combinations, permutations, product
from math import comb, factorial

print(list(combinations("abc", 2)))
print(list(permutations("abc", 2)))
print(list(product([0, 1], repeat=2)))

nums = [8, 3, 5, 1]
target = 9
print([(a, b) for a, b in combinations(nums, 2) if a + b == target])  # O(n^2)

n = 10
print(f"{n} items: {comb(n, 2)} pairs, {factorial(n):,} orderings, {2**n} subsets")
