class BankError(Exception):
    """Base class for every error this module raises."""


class InsufficientFundsError(BankError):
    """A withdrawal is bigger than the balance.

    >>> str(InsufficientFundsError(5, 8))
    'balance 5 is less than 8'
    """

    def __init__(self, balance: int, amount: int) -> None:
        super().__init__(f"balance {balance} is less than {amount}")
        self.balance = balance
        self.amount = amount


class AccountLockedError(BankError):
    """The account is frozen."""


def withdraw(balance: int, amount: int, locked: bool = False) -> int:
    """The new balance after taking out amount.

    >>> withdraw(10, 3)
    7
    """
    if locked:
        raise AccountLockedError("account is locked")
    if amount > balance:
        raise InsufficientFundsError(balance, amount)
    return balance - amount


for args in [(10, 3, False), (5, 8, False), (10, 1, True)]:
    try:
        print(withdraw(*args))
    except InsufficientFundsError as e:
        print("short by", e.amount - e.balance)
    except BankError as e:  # any other error from this module
        print(type(e).__name__, e)
