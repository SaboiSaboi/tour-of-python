print(int("42"), int(" 42\n"), float("2.5"), str(7) + "!")

try:
    int("3.5")
except ValueError as err:
    print("ValueError:", err)
print(int(float("3.5")))

print(int(-3.7), -37 // 10)  # int cuts toward zero, // rounds down
print(bool("False"), bool(""))
print(int("ff", 16), int("1_000"), int("101", 2))
