import asyncio


async def fetch_name(user_id: int) -> str:
    """Pretend to load a user's name from a server.

    >>> asyncio.run(fetch_name(1))
    'user-1'
    """
    await asyncio.sleep(0.01)  # stands in for waiting on the network
    return f"user-{user_id}"


async def main() -> None:
    """Load one user and print the name.

    >>> asyncio.run(main())
    name='user-1'
    """
    name = await fetch_name(1)
    print(f"{name=}")


coro = fetch_name(2)
print("calling it gives:", type(coro).__name__)
coro.close()  # we never ran it, so tidy up
asyncio.run(main())
