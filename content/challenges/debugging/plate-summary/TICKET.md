# Drill 1: Plate summary from a liquid-handler export

Target time: 10 minutes. Bugs: 3.

## Ticket

Plate P1 has three wells in the export, but the summary's mean fill volume
for P1 is wrong and looks rounded down. Also, if the summary is generated twice
in the same session, the well counts go up every time.

## Files

- `plate_counts.py`
- `test_plate_counts.py` (the tests are correct; don't change them)
