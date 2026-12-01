from operator import itemgetter

people = [("ana", 31), ("bo", 25), ("cy", 31), ("dee", 19)]

print(sorted(people, key=lambda p: p[1]))  # by age
print(sorted(people, key=lambda p: (-p[1], p[0])))  # age desc, then name
print(max(people, key=itemgetter(1)))  # first oldest
print(min(["pear", "fig", "banana"], key=len))

words = ["Banana", "apple", "Cherry"]
print(sorted(words))  # capitals sort first
print(sorted(words, key=str.lower))  # any function works as a key
