colors = ["red", "green", "blue"]
it = iter(colors)
print(next(it))
print(next(it))
print(next(it))
try:
    next(it)
except StopIteration:
    print("StopIteration: no more items")
print(next(it, "done"))  # a default instead of an exception

# What `for color in colors:` does under the hood:
it = iter(colors)
while True:
    try:
        color = next(it)
    except StopIteration:
        break
    print("loop:", color)

squares = map(lambda n: n * n, [1, 2, 3])
print("first pass: ", list(squares))
print("second pass:", list(squares))  # empty: the iterator is used up
