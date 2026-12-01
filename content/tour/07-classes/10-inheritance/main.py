class Animal:
    """Something with a name that can speak.

    >>> Animal("cat").speak()
    'cat makes a sound'
    """

    def __init__(self, name: str) -> None:
        self.name = name

    def speak(self) -> str:
        return f"{self.name} makes a sound"


class Dog(Animal):
    """An Animal that knows some tricks.

    >>> Dog("rex", 3).speak()
    'rex says woof'
    """

    def __init__(self, name: str, tricks: int) -> None:
        super().__init__(name)  # let Animal set self.name
        self.tricks = tricks

    def speak(self) -> str:
        return f"{self.name} says woof"


class Puppy(Dog):
    """A Dog that builds on its parent's answer.

    >>> Puppy("bit", 0).speak()
    'bit says woof (quietly)'
    """

    def speak(self) -> str:
        return super().speak() + " (quietly)"


for a in [Animal("cat"), Dog("rex", 3), Puppy("bit", 0)]:
    print(a.speak(), isinstance(a, Animal), isinstance(a, Dog))
print([c.__name__ for c in Puppy.__mro__])
