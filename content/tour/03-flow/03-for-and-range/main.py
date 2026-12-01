for i in range(4):
    print(i, end=" ")
print()

print(list(range(2, 6)))
print(list(range(0, 20, 5)))
print(list(range(5, 0, -1)))

total = 0
for n in range(1, 101):
    total += n
print(f"{total=}")

for ch in "abc":
    print(ch.upper(), end="")
print()
