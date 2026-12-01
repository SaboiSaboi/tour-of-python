import asyncio


async def worker(name: str, queue: asyncio.Queue[str], done: list[str]) -> None:
    """Take jobs from queue forever, recording each finished one in done.

    >>> task = asyncio.create_task(worker("w0", queue, done))  # doctest: +SKIP
    """
    while True:
        job = await queue.get()
        await asyncio.sleep(0.01)  # pretend to work on it
        done.append(f"{name}:{job}")
        queue.task_done()


async def main(jobs: list[str], workers: int) -> list[str]:
    """Run jobs through a queue with several workers.

    >>> len(asyncio.run(main(["a", "b", "c"], workers=2)))
    3
    """
    queue: asyncio.Queue[str] = asyncio.Queue(maxsize=2)
    done: list[str] = []
    tasks = [asyncio.create_task(worker(f"w{i}", queue, done)) for i in range(workers)]
    for job in jobs:
        await queue.put(job)  # waits while the queue is full
    await queue.join()  # every job has called task_done
    for task in tasks:
        task.cancel()
    return done


print(asyncio.run(main(["a", "b", "c", "d", "e", "f"], workers=2)))
