import asyncio

from checks import eq
from main import fetch_all


class FakeWeb:
    """A fake fetch that records how many fetches run at the same time."""

    def __init__(self) -> None:
        self.running = 0
        self.most_at_once = 0
        self.fetched: list[str] = []

    async def fetch(self, url: str) -> str:
        self.running += 1
        self.most_at_once = max(self.most_at_once, self.running)
        # "a" finishes last, so results can't be in order by accident.
        await asyncio.sleep(0.01 if url == "a" else 0.002)
        self.fetched.append(url)
        self.running -= 1
        return url.upper()


def test_results_in_order():
    web = FakeWeb()
    eq(asyncio.run(fetch_all(["a", "b", "c"], web.fetch)), ["A", "B", "C"])


def test_fetches_run_at_the_same_time():
    web = FakeWeb()
    asyncio.run(fetch_all(["a", "b", "c", "d"], web.fetch))
    eq(web.most_at_once, 4)


def test_each_url_fetched_once():
    web = FakeWeb()
    asyncio.run(fetch_all(["a", "b"], web.fetch))
    eq(sorted(web.fetched), ["a", "b"])


def test_empty():
    web = FakeWeb()
    eq(asyncio.run(fetch_all([], web.fetch)), [])
