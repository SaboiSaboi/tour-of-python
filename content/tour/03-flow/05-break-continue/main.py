for n in range(10):
    if n % 2 == 0:
        continue  # skip even numbers
    if n > 7:
        break
    print(n, end=" ")
print()

numbers = [3, 8, 5, 12]
target = 7
for i in range(len(numbers)):
    if numbers[i] == target:
        print("found at", i)
        break
else:
    print(target, "not found")
