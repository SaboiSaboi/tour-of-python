import time


def fetch(url: str) -> int:
    """Pretend to download url: wait, then return its length.

    >>> fetch("a.com")
    5
    """
    time.sleep(0.05)  # stands in for waiting on the network
    return len(url)


urls = ["python.org", "pypi.org", "docs.python.org"]
start = time.perf_counter()
sizes = [fetch(url) for url in urls]  # pool.map(fetch, urls) would overlap the waits
elapsed = time.perf_counter() - start
print(f"{sizes=}")
print(f"one after another: {elapsed:.2f} s")
