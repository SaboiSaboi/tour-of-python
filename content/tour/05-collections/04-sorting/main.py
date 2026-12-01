words = ["pear", "Fig", "apple", "kiwi", "banana"]
print(sorted(words))  # capitals sort before lowercase
print(sorted(words, key=str.lower))
print(sorted(words, key=len, reverse=True))

result = words.sort()  # in place, returns None
print(result, words)

people = [("ana", 31), ("bo", 25), ("cy", 31), ("di", 25)]
# oldest first, then name A to Z
print(sorted(people, key=lambda p: (-p[1], p[0])))
