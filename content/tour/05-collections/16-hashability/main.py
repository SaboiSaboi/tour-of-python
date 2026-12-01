locations = {(0, 0): "start", (2, 3): "treasure"}
print(locations[(2, 3)])

try:
    bad = {[0, 0]: "start"}
except TypeError as e:
    print("TypeError:", e)

try:
    hash((1, [2]))  # a tuple holding a list
except TypeError as e:
    print("TypeError:", e)

letters = ["t", "e", "a"]
key = tuple(sorted(letters))  # a list turned into a usable key
seen = {key}
print(key, ("a", "e", "t") in seen)
