def checklist(done: set[str], steps: list[str]) -> str:
    """A text checklist, ticking the steps that are in done.

    >>> print(checklist({"tour"}, ["tour", "challenges"]))
    [x] tour
    [ ] challenges
    """
    return "\n".join(f"[{'x' if step in done else ' '}] {step}" for step in steps)


steps = [
    "finish the tour",
    "solve one challenge in each track",
    "do a challenge in interview mode",
    "take a practice interview for a job you want",
    "build and share a challenge",
    "read the Python tutorial at docs.python.org",
]
done = {"finish the tour"}  # add the ones you've done
print(checklist(done, steps))
print("\nGood luck. You've got this.")
