n = 7
print("even" if n % 2 == 0 else "odd")

count = 1
print(f"{count} {'item' if count == 1 else 'items'}")

y = 0
ratio = 10 / y if y else 0  # the division never runs
print(f"{ratio=}")

sign = "positive" if n > 0 else "zero" if n == 0 else "negative"
print(sign)  # legal, but nested is hard to read
