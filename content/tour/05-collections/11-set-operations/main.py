python = {"ana", "bo", "cy"}
sql = {"bo", "cy", "di"}
print(sorted(python | sql))  # union
print(sorted(python & sql))  # intersection
print(sorted(python - sql))  # difference
print(sorted(python ^ sql))  # symmetric difference
print({"bo"} <= python)      # subset

print(type({}).__name__, type(set()).__name__)

teams = {frozenset(["ana", "bo"]): "team 1"}
print(teams[frozenset(["bo", "ana"])])  # same items, same key
