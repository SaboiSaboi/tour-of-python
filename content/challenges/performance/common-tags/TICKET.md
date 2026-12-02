# Common tags and pair sums: right answer, too slow

Target time: 15 minutes.

## Ticket

Both functions return the right answers on small inputs, and all correctness
tests pass. On real catalog exports (tens of thousands of tags or scores), the
endpoint times out. The speed tests measure each function at size `n` and `8 * n`:
linear code slows down by roughly 8x, while the current code slows down by ~64x.

Make both functions O(n) (or O(n log n) only for the final sort of `common_tags`
when `n` is the input size and unique matches are small) without changing what
they return.

## Files

- `tags.py`
- `test_tags.py` (do not edit)
