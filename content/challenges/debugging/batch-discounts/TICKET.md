# Drill 3: Invoice totals for bulk reagent orders

Target time: 10 minutes. Bugs: 3.

## Ticket

Orders of 10 or more kits qualify for a 20% bulk discount, but an order of
exactly 10 kits gets no discount at all, and an order of 20 kits gets charged
only 20% of the list price instead of 80%. Also, when a second invoice is
processed in the same worker session, duplicate line SKU filtering rejects SKUs
that only appeared on the previous invoice.

## Files

- `batch_discounts.py`
- `test_batch_discounts.py` (the tests are correct; don't change them)
