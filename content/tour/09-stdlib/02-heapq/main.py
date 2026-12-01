import heapq

nums = [5, 1, 8, 3, 2]
heapq.heapify(nums)  # in place, O(n)
print(nums[0])       # the smallest is always first
heapq.heappush(nums, 0)
print(heapq.heappop(nums), heapq.heappop(nums))

tasks: list[tuple[int, str]] = []
heapq.heappush(tasks, (2, "write tests"))
heapq.heappush(tasks, (1, "fix bug"))
heapq.heappush(tasks, (3, "lunch"))
while tasks:
    priority, task = heapq.heappop(tasks)
    print(priority, task)

print(heapq.nlargest(2, [5, 1, 8, 3]), heapq.nsmallest(2, [5, 1, 8, 3]))
