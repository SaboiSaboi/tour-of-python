import asyncio
from typing import Awaitable, Callable

WEB = {
    "/": ["/about", "/blog"],
    "/about": ["/", "/team"],
    "/blog": ["/blog/1", "/blog/2", "/about"],
    "/blog/1": ["/blog/2"],
    "/blog/2": ["/missing"],
    "/team": [],
}


async def fetch(url: str) -> list[str]:
    """Pretend to download url and return the links on it.

    >>> asyncio.run(fetch("/about"))
    ['/', '/team']
    """
    await asyncio.sleep(0.01)
    return WEB.get(url, [])


async def crawl(start: str, fetch: Callable[[str], Awaitable[list[str]]], limit: int = 3) -> set[str]:
    """Every URL reachable from start, fetching each once, limit at a time.

    >>> sorted(asyncio.run(crawl("/team", fetch)))
    ['/team']
    """
    return set()  # your code here


if __name__ == "__main__":
    print(sorted(asyncio.run(crawl("/", fetch))))
