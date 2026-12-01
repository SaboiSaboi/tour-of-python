# Drill 1: what the bugs were

**Bug 1: mutable default argument.** `def group_by_plate(records, groups={})` creates that dict once, when the function is defined, and reuses it on every call. The second call adds to the first call's groups, so counts climb. Fix: default to `None` and make a new dict inside.
*Habit:* any `=[]`, `={}` or `=set()` in a signature is a bug until proven otherwise.

**Bug 2: loop starts at 1.** `range(1, len(wells))` skips the first well, so the total is missing one volume. Fix: `range(len(wells))`, or better, `sum(w["volume"] for w in wells)`.
*Habit:* when you see an index loop, check both ends of the range.

**Bug 3: floor division.** `//` rounds down (115 // 3 is 38, not 38.33), even on floats. Fix: `/`.
*Habit:* "looks rounded" in a ticket means look for `//`, `int()` or `round()`.
