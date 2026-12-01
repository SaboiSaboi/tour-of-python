class Dog:
    """A dog with tricks.

    >>> Dog("rex").species
    'canis familiaris'
    """

    species = "canis familiaris"  # shared by every Dog: fine, it's a str
    tricks: list[str] = []  # BUG: one list shared by every Dog

    def __init__(self, name: str) -> None:
        self.name = name

    def learn(self, trick: str) -> None:
        """Add a trick. Watch which list it goes into.

        >>> Dog("x").learn("sit")
        """
        self.tricks.append(trick)


rex, fido = Dog("rex"), Dog("fido")
rex.learn("sit")
print(fido.tricks)  # fido knows "sit" too
print(Dog.tricks is rex.tricks is fido.tricks)

rex.species = "wolf"  # a new attribute on rex only
print(rex.species, fido.species, Dog.species)
