from collections import deque

queue = deque(["a", "b"])
queue.append("c")      # right end
queue.appendleft("z")  # left end, O(1)
print(queue)
print(queue.popleft(), queue.pop(), queue)

recent = deque(maxlen=3)  # keeps the newest 3
for page in ["home", "docs", "blog", "about", "faq"]:
    recent.append(page)
print(list(recent))
