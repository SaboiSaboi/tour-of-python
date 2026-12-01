from enum import Enum, auto


class Status(Enum):
    ACTIVE = auto()
    PAUSED = auto()
    DONE = auto()


s = Status.PAUSED
print(s, s.name, s.value)
print(s is Status.PAUSED, Status["DONE"], Status(1))
print([member.name for member in Status])

try:
    Status.DONE = 99
except AttributeError as e:
    print("AttributeError:", e)
