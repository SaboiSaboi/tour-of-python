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
    seen = {start}
    sem = asyncio.Semaphore(limit)

    async def visit(url: str) -> None:
        async with sem:
            links = await fetch(url)
        # No await between the check and the add, so no other task can slip in.
        new = [link for link in links if link not in seen]
        seen.update(new)
        await asyncio.gather(*(visit(link) for link in new))

    await visit(start)
    return seen


if __name__ == "__main__":
    print(sorted(asyncio.run(crawl("/", fetch))))
