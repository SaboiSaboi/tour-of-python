nums = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
print(nums[2:5])    # positions 2, 3, 4
print(nums[:3])     # first three
print(nums[-3:])    # last three
print(nums[::2])    # every second item
print(nums[::-1])   # reversed copy
print(nums[5:100])  # no IndexError

copy = nums[:]
copy[0] = 99
print(nums[0], copy[0])

nums[1:4] = ["a", "b"]  # three items replaced by two
print(nums)
