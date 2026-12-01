# How the solution works

**Sort by start, then sweep once.** After sorting, any booking that overlaps the
current block must start before that block ends. So you only ever compare
against the last block in the result.

- `start <= last_end` means overlap or touch (ends are exclusive), so extend.
- `max(last_end, end)` handles a booking that sits inside the block. Using
  plain `end` would shrink the block. This is the most common bug.
- `sorted()` returns a new list, so the caller's list isn't changed.

**Complexity:** O(n log n) time for the sort, plus O(n) for the sweep. O(n)
extra space for the sorted copy and the result.

**The O(n²) version** compares every booking with every other one and merges
repeatedly until nothing changes. It works, but say out loud why sorting
removes the need for it.

**What to say in an interview:** "If I sort by start time, overlaps can only
happen with the block I just built, so one pass after the sort is enough.
That's O(n log n), dominated by the sort."
