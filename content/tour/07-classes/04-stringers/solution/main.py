class Money:
    """An amount of money stored as whole cents.

    >>> Money(1234)
    Money(1234)
    >>> print(Money(123456))
    $1,234.56
    """

    def __init__(self, cents: int) -> None:
        self.cents = cents

    def __repr__(self) -> str:
        """Code that rebuilds the object.

        >>> repr(Money(5))
        'Money(5)'
        """
        return f"Money({self.cents!r})"

    def __str__(self) -> str:
        """Dollars and cents for people to read.

        >>> str(Money(-505))
        '-$5.05'
        """
        sign = "-" if self.cents < 0 else ""
        dollars, cents = divmod(abs(self.cents), 100)
        return f"{sign}${dollars:,}.{cents:02d}"


if __name__ == "__main__":
    prices = [Money(1234), Money(5), Money(-505), Money(123456789)]
    print(prices)
    for price in prices:
        print(price)
