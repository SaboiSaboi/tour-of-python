scores = {"ana": 72, "bo": 91, "cy": 85}
words = ["kiwi", "fig", "banana", "pear"]

print(sum(scores.values()), sum([0.5, 0.25], 10))
print(max(scores, key=scores.get))  # key with highest value
print(min(words, key=len), max(words, key=len))
print(max([], default=None))

print(any(s > 90 for s in scores.values()), all(s > 80 for s in scores.values()))
print(all([]), any([]))  # True False

print(sorted(words, reverse=True))
print(list(reversed(words)))
for rank, (name, score) in enumerate(sorted(scores.items(), key=lambda kv: -kv[1]), start=1):
    print(rank, name, score)

try:
    list(zip([1, 2, 3], "ab", strict=True))
except ValueError as err:
    print("ValueError:", err)
