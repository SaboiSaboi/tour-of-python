import asyncio

balance = {"unsafe": 0, "safe": 0}


async def unsafe_add(amount: int) -> None:
    """Add amount to the balance, with a gap between read and write.

    >>> asyncio.run(unsafe_add(0))
    """
    current = balance["unsafe"]
    await asyncio.sleep(0)  # another task can run here, like waiting on a database
    balance["unsafe"] = current + amount


async def safe_add(amount: int, lock: asyncio.Lock) -> None:
    """Add amount to the balance, holding the lock across the gap.

    >>> asyncio.run(safe_add(0, asyncio.Lock()))
    """
    async with lock:
        current = balance["safe"]
        await asyncio.sleep(0)
        balance["safe"] = current + amount


async def main() -> None:
    """Make 100 deposits of 1 each way at the same time.

    >>> asyncio.run(main())  # doctest: +SKIP
    """
    lock = asyncio.Lock()
    await asyncio.gather(*(unsafe_add(1) for _ in range(100)))
    await asyncio.gather(*(safe_add(1, lock) for _ in range(100)))


asyncio.run(main())
print(balance)
