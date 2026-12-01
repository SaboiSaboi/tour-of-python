class Account:
    """A bank account with a balance in cents.

    >>> acct = Account("ada")
    >>> acct.deposit(500)
    >>> acct.balance
    500
    """

    def __init__(self, owner: str) -> None:
        self.owner = owner
        self.balance = 0

    def deposit(self, cents: int) -> None:
        """Add cents to the balance.

        >>> Account("x").deposit(1)
        """
        self.balance += cents

    def can_afford(self, cents: int) -> bool:
        """True if the balance covers cents.

        >>> Account("x").can_afford(1)
        False
        """
        return self.balance >= cents


acct = Account("ada")
acct.deposit(500)
Account.deposit(acct, 250)  # the same call, spelled out
print(acct.balance, acct.can_afford(1000))
