line = "  Ada,  Grace ,Linus  "

print(line.split(","))
print("a  b   c".split())
print("a,,b".split(","))

print(repr(line.strip()))
print(" | ".join(["Ada", "Grace", "Linus"]))

print("Hello".lower(), "Hello".upper(), "Hello".replace("l", "L"))
print("report.csv".endswith(".csv"), "2024".isdigit(), "-5".isdigit())

print("banana".find("n"), "banana".find("z"))
try:
    "banana".index("z")
except ValueError as err:
    print("ValueError:", err)
