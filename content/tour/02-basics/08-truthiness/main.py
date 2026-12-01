for value in [0, 0.0, "", "0", [], [0], None, "False"]:
    print(repr(value), "is", bool(value))

name = ""
print(name or "anonymous")

items = []
print(repr(items and items[0]))  # safe: and stops at the empty list

given = 0
print("with or:", given or 10)
print("with is None:", 10 if given is None else given)
