class Well:
    """One well on a lab plate.

    >>> w = Well("A01", 50.0)
    >>> w.volume
    50.0
    """

    def __init__(self, name: str, volume: float) -> None:
        self.name = name
        self.volume = volume


a = Well("A01", 50.0)
b = Well("B02", 12.5)
b.volume -= 2.5  # only b changes

print(a.name, a.volume)
print(b.name, b.volume)
print(vars(a))
print(isinstance(a, Well), type(a).__name__)
