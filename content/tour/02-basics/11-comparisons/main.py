i = 5
print(0 <= i < 10, 0 <= i < 3)

print(1 == 1.0, 1 == "1", True == 1)
try:
    print(1 < "2")
except TypeError as err:
    print("TypeError:", err)

print("Zebra" < "apple", ord("Z"), ord("a"))

words = ["pear", "Zebra", "apple"]
print(sorted(words))
print(sorted(words, key=str.lower))
