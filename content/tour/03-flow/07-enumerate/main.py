names = ["Ada", "Grace", "Linus"]

for i in range(len(names)):  # works, but not Pythonic
    print(i, names[i])

for i, name in enumerate(names):
    print(i, name)

for rank, name in enumerate(names, start=1):
    print(f"{rank}. {name}")

print(list(enumerate("hi")))
