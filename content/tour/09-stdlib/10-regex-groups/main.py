import re

line = "2024-03-01 ERROR disk full"
m = re.match(r"(\d{4})-(\d{2})-(\d{2}) (\w+) (.*)", line)
if m:
    year, month, day, level, message = m.groups()
    print(level, message, m.group(1))

m = re.match(r"(?P<date>\S+) (?P<level>\w+)", line)
if m:
    print(m["level"], m.groupdict())

print(re.fullmatch(r"\d{4}", "2024"), re.fullmatch(r"\d{4}", "20245"))
print(re.sub(r"\s+", " ", "too   many    spaces"))
print(re.sub(r"(\w+)@(\w+)", r"\2: \1", "ana@home bo@work"))
