names = ["Ada", "Grace", "Linus"]
scores = [91, 88, 75]

for name, score in zip(names, scores):
    print(f"{name:<6}{score}")

print(list(zip("abc", [1, 2])))  # stops at the shortest
try:
    list(zip("abc", [1, 2], strict=True))
except ValueError as err:
    print("ValueError:", err)

pairs = [("x", 1), ("y", 2), ("z", 3)]
letters, numbers = zip(*pairs)
print(letters, numbers)

xs = [1, 3, 3, 7]
print(list(zip(xs, xs[1:])))  # each item with the next one
