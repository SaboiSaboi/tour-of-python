import asyncio

from checks import eq
from main import WEB, crawl


class FakeWeb:
    """A fake fetch that counts fetches per URL and how many run at once."""

    def __init__(self, pages: dict[str, list[str]]) -> None:
        self.pages = pages
        self.calls: dict[str, int] = {}
        self.running = 0
        self.most_at_once = 0

    async def fetch(self, url: str) -> list[str]:
        self.calls[url] = self.calls.get(url, 0) + 1
        self.running += 1
        self.most_at_once = max(self.most_at_once, self.running)
        await asyncio.sleep(0.005)
        self.running -= 1
        return self.pages.get(url, [])


# One home page linking to 10 pages, which all link back and to each other.
HUB = {"/": [f"/p{i}" for i in range(10)]}
for i in range(10):
    HUB[f"/p{i}"] = ["/"] + [f"/p{j}" for j in range(10)]


def test_visits_every_reachable_page():
    web = FakeWeb(WEB)
    got = asyncio.run(crawl("/", web.fetch))
    eq(sorted(got), ["/", "/about", "/blog", "/blog/1", "/blog/2", "/missing", "/team"])


def test_fetches_each_url_once():
    web = FakeWeb(HUB)
    asyncio.run(crawl("/", web.fetch, limit=4))
    eq(len(web.calls), 11)
    eq(max(web.calls.values()), 1)


def test_fetches_concurrently():
    web = FakeWeb(HUB)
    asyncio.run(crawl("/", web.fetch, limit=4))
    eq(web.most_at_once, 4)


def test_respects_limit_of_one():
    web = FakeWeb(HUB)
    got = asyncio.run(crawl("/", web.fetch, limit=1))
    eq(len(got), 11)
    eq(web.most_at_once, 1)


def test_page_with_no_links():
    web = FakeWeb({})
    eq(asyncio.run(crawl("/lonely", web.fetch)), {"/lonely"})
