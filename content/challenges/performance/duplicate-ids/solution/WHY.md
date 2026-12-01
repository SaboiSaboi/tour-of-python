# Why the original was slow

**`find_duplicates`: O(n²).** `ids.count(sample_id)` walks the whole list, and
it runs once per ID. So n IDs cost n walks of n items. `sample_id not in dups`
is a second list search inside the loop. Fix: count everything in one pass with
`Counter(ids)`, which is a dict, so each update is O(1). The sort at the end is
O(d log d) for d duplicates, which is at most O(n log n).

**`missing_from`: O(n × m).** `x not in received` searches a list, which checks
items one by one. Fix: turn `received` into a set once, at O(m) cost. Each
lookup is then O(1) on average, and the total is O(n + m).

*Habit:* `in` on a list, `.count()`, `.index()` and `.remove()` are all hidden
loops. Inside another loop they make the code quadratic. Sets and dicts make
membership checks O(1).

**What to say in an interview:** "This is O(n²) because `count` scans the list
for every element. If I count once into a dict it's O(n), at the cost of O(n)
extra memory."
