import asyncio


async def slow_answer(delay: float) -> str:
    """Answer after delay seconds, tidying up if cancelled.

    >>> asyncio.run(slow_answer(0.0))
      cleanup after 0.0 s task
    'answer'
    """
    try:
        await asyncio.sleep(delay)
        return "answer"
    finally:
        print(f"  cleanup after {delay} s task")


async def main() -> None:
    """Try a fast and a slow call, each with a 0.05 s timeout.

    >>> asyncio.run(main())  # doctest: +SKIP
    """
    for delay in [0.01, 0.1]:
        try:
            async with asyncio.timeout(0.05):
                print("got", await slow_answer(delay))
        except TimeoutError:
            print("timed out")

    try:
        await asyncio.wait_for(slow_answer(0.1), timeout=0.05)
    except TimeoutError:
        print("wait_for timed out too")


asyncio.run(main())
