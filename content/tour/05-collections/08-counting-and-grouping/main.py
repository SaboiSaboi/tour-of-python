from collections import Counter, defaultdict

votes = ["red", "blue", "red", "green", "red", "blue"]
counts = Counter(votes)
print(counts)
print(counts.most_common(2))
print(counts["purple"])  # missing keys count as 0

words = ["apple", "avocado", "banana", "blueberry", "cherry"]
by_letter = defaultdict(list)
for word in words:
    by_letter[word[0]].append(word)  # no "is the key there?" check
print(dict(by_letter))

print(by_letter["z"], "z" in by_letter)  # reading added the key
