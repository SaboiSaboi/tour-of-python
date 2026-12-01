import json

data = {"name": "ana", "tags": ("a", "b"), "active": True, "score": None, 1: "one"}
text = json.dumps(data)
print(text)

back = json.loads(text)
print(back)  # the tuple is a list now, and the key 1 is "1"

print(json.dumps({"b": 1, "a": [1, 2]}, indent=2, sort_keys=True))

try:
    json.dumps({"ids": {1, 2}})
except TypeError as e:
    print("TypeError:", e)
