import math
import statistics

print(0.1 + 0.2 == 0.3, math.isclose(0.1 + 0.2, 0.3))
print(math.floor(-2.5), math.ceil(-2.5), int(-2.5), -5 // 2)
print(math.gcd(12, 18), math.lcm(4, 6), math.comb(5, 2), math.isqrt(17))

best = math.inf
for cost in [7, 3, 9]:
    best = min(best, cost)
print(best, math.inf > 10**100)

data = [2, 4, 4, 5, 7, 9]
print(statistics.mean(data), statistics.median(data), statistics.mode(data))
