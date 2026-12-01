from collections import namedtuple
from typing import NamedTuple

Point = namedtuple("Point", ["x", "y"])
p = Point(3, 4)
print(p, p.x, p[1])
x, y = p
print(p._replace(x=10), p)


class Card(NamedTuple):
    rank: str
    suit: str


c = Card("Q", "hearts")
print(c, c.suit, c == ("Q", "hearts"))
print({c: "in hand"})
