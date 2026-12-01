import random

rng = random.Random(42)  # its own generator, fixed seed
print(rng.randint(1, 6), round(rng.random(), 3))
print(rng.choice(["rock", "paper", "scissors"]))
print(rng.sample(range(100), 3))
deck = list(range(10))
rng.shuffle(deck)
print(deck)

trials = 20_000
hits = 0
for _ in range(trials):
    if rng.randint(1, 6) + rng.randint(1, 6) == 7:
        hits += 1
print(f"{hits / trials:.3f} vs {1 / 6:.3f}")
