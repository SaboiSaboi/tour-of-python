a = [1, 2]
b = a           # a second name, not a copy
b.append(3)
print(a, b)

x = 10
y = x
x += 1          # new int object, y still points at 10
print(x, y)

left, right = "L", "R"
left, right = right, left
print(left, right)

total = 0
total += 5
total *= 3
print(f"{total=}")
