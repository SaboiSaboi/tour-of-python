import copy

team = {"name": "red", "members": ["ana", "bo"]}
shallow = copy.copy(team)
deep = copy.deepcopy(team)

team["name"] = "blue"
team["members"].append("cy")

print(team)
print(shallow)  # own name, but the members list is shared
print(deep)     # fully separate
print(shallow["members"] is team["members"], deep["members"] is team["members"])
