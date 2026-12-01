import math

print(2 ** 100)
print(0.1 + 0.2, 0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))

print(7 / 2, 7 // 2, 7 % 2)
print(-7 // 2, -7 % 2)  # rounds toward minus infinity

minutes, seconds = divmod(135, 60)
print(f"{minutes} min {seconds} s")

print(round(0.5), round(1.5), round(2.5))  # halves go to even
print(round(3.14159, 2), abs(-4))
