from itertools import accumulate, chain, groupby, pairwise

print(list(chain([1, 2], (3, 4), "ab")))
print(list(chain.from_iterable([[1], [2, 3], []])))

sales = [3, 1, 4, 1, 5]
print(list(accumulate(sales)))  # prefix sums
print(list(accumulate(sales, max)))  # running max

temps = [20, 23, 22, 25]
print([b - a for a, b in pairwise(temps)])

words = ["bee", "ant", "bat", "cow", "ape"]
for letter, group in groupby(sorted(words), key=lambda w: w[0]):
    print(letter, list(group))
