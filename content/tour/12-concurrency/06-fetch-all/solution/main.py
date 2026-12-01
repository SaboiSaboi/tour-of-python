import asyncio
from typing import Awaitable, Callable


async def fetch_all(urls: list[str], fetch: Callable[[str], Awaitable[str]]) -> list[str]:
    """Fetch every url at the same time. Results are in the order of urls.

    >>> async def fake(url: str) -> str:
    ...     return url.upper()
    >>> asyncio.run(fetch_all(["a", "b"], fake))
    ['A', 'B']
    """
    return await asyncio.gather(*(fetch(url) for url in urls))


async def slow_fetch(url: str) -> str:
    """Pretend to download url.

    >>> asyncio.run(slow_fetch("x.com"))
    '<x.com>'
    """
    await asyncio.sleep(0.05)
    return f"<{url}>"


if __name__ == "__main__":
    print(asyncio.run(fetch_all(["a.com", "b.com", "c.com"], slow_fetch)))
