import re

text = "Order 66 shipped on 2024-03-01, order 7 on 2024-03-09."

match = re.search(r"\d+", text)
if match:
    print(match.group())  # first match only

print(re.findall(r"\d{4}-\d{2}-\d{2}", text))
print(re.findall(r"order (\d+)", text, flags=re.IGNORECASE))  # the group only
print(re.search(r"refund", text))  # no match gives None

print(len("\b"), len(r"\b"))  # an escape character vs backslash and b
