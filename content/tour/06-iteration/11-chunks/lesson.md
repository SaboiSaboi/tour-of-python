# Exercise: Batching into chunks

Sending 10,000 rows to an API or a database one by one is slow, and sending
all 10,000 at once can blow past memory or payload limits. Batching an
iterable into fixed-size chunks is a common interview and production task.

**Exercise:** write `chunks`, a generator that yields non-overlapping lists of
at most `size` items from `items`.

```python
list(chunks([1, 2, 3, 4, 5], 2))  # [[1, 2], [3, 4], [5]]
```

- It must work on **any** iterable, including a generator you can only read
  once, so no `len()` and no slicing.
- It must be lazy: on an endless stream, it yields one chunk at a time.
- The last chunk may have fewer than `size` items if the input runs out.
- An empty input yields nothing.
- `size` less than 1 raises `ValueError`.

Hint: collect items into a `batch: list[Any] = []` inside a `for` loop. When
`len(batch) == size`, yield `batch` and start a new list. After the loop, yield
`batch` if it is non-empty.

Press **Check** to run the tests.
