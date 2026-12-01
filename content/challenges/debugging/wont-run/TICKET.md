# Drill F3: Won't even run: SyntaxError and IndentationError

Target time: 10 minutes. Bugs: 4.

## Ticket

This file won't load at all, so every test reports the same error. Python stops
at the first syntax problem it finds, so you'll fix them one at a time: fix one,
run again, read the next. The error points at a line and often at a column (^).
The real mistake is on that line or the one just before it.

## Files

- `plate_rows.py`
- `test_plate_rows.py` (the tests are correct; don't change them)
