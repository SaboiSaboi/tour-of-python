import asyncio
import time


async def fetch(n: int, delay: float) -> str:
    """Pretend to fetch page n, taking delay seconds.

    >>> asyncio.run(fetch(1, 0.0))
    'page 1'
    """
    await asyncio.sleep(delay)
    return f"page {n}"


async def main() -> None:
    """Time three fetches, first one by one, then together.

    >>> asyncio.run(main())  # doctest: +SKIP
    one by one: 0.30 s
    gather:     0.10 s  ['page 0', 'page 1', 'page 2']
    """
    start = time.perf_counter()
    for n in range(3):
        await fetch(n, 0.1)
    print(f"one by one: {time.perf_counter() - start:.2f} s")

    start = time.perf_counter()
    pages = await asyncio.gather(fetch(0, 0.1), fetch(1, 0.1), fetch(2, 0.1))
    print(f"gather:     {time.perf_counter() - start:.2f} s  {pages}")


asyncio.run(main())
