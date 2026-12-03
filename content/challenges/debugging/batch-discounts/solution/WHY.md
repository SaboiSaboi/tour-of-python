# Drill 3: what the bugs were

**Bug 1: strict greater-than on the tier boundary.** `if qty > 10:` skips the discount when `qty` is 10. The rule is 10 or more kits, so the comparison must be `if qty >= 10:`.
*Habit:* test the exact boundary value whenever a spec says "or more" or "at least".

**Bug 2: returning the discount instead of the discounted price.** Multiplying by `0.20` returns the 20% discount amount rather than the remaining 80% price to pay. Fix: `subtotal * 0.80` (or `subtotal * (1 - 0.20)`).
*Habit:* check whether a rate is the portion taken off or the portion kept.

**Bug 3: mutable default set.** `def dedupe_lines(lines, seen=set())` reuses the same set across calls, so SKUs from the first invoice are treated as duplicates in the second invoice. Fix: default `seen` to `None` and create `set()` inside the function.
*Habit:* never put `set()`, `[]` or `{}` in a parameter default.
