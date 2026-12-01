a = [1, 2, 3]
b = [1, 2, 3]
c = a

print(a == b, a is b)  # equal, but two objects
print(a == c, a is c)  # the same object

big1 = int("1000")
big2 = int("1000")
print(big1 == big2, big1 is big2)  # is fails: don't use it for numbers

result = a.sort()  # sorts in place, returns None
print(result is None)
