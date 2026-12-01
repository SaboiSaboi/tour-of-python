from abc import ABC, abstractmethod


class Storage(ABC):
    """Base class: subclasses must say how to save one item.

    >>> Memory().save_all(["a", "b"])
    2
    """

    @abstractmethod
    def save(self, item: str) -> None:
        """Store one item."""

    def save_all(self, items: list[str]) -> int:
        """Shared code that calls the abstract method."""
        for item in items:
            self.save(item)
        return len(items)


class Memory(Storage):
    def __init__(self) -> None:
        self.items: list[str] = []

    def save(self, item: str) -> None:
        self.items.append(item)


class Broken(Storage):
    pass  # forgot save()


m = Memory()
print(m.save_all(["a", "b"]), m.items)
for cls in (Storage, Broken):
    try:
        cls()
    except TypeError as e:
        print("TypeError:", e)
