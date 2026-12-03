"""Invoice pricing and duplicate-SKU filtering for reagent orders."""


def line_total(unit_price: float, qty: int) -> float:
    """Return the line total after a 20% discount for 10 or more kits.

    >>> line_total(50.0, 2)
    100.0
    """
    subtotal = unit_price * qty
    if qty >= 10:
        return subtotal * 0.80
    return subtotal


def dedupe_lines(lines: list[dict], seen: set[str] | None = None) -> list[dict]:
    """Keep only the first occurrence of each SKU in an order.

    >>> dedupe_lines([{"sku": "K1", "price": 10.0, "qty": 1}, {"sku": "K1", "price": 10.0, "qty": 2}])
    [{'sku': 'K1', 'price': 10.0, 'qty': 1}]
    """
    if seen is None:
        seen = set()
    unique = []
    for line in lines:
        sku = line["sku"]
        if sku not in seen:
            seen.add(sku)
            unique.append(line)
    return unique


def invoice_total(lines: list[dict]) -> float:
    """Compute the total cost for unique SKU lines in an invoice.

    >>> invoice_total([{"sku": "K1", "price": 25.0, "qty": 2}])
    50.0
    """
    kept = dedupe_lines(lines)
    return round(sum(line_total(item["price"], item["qty"]) for item in kept), 2)
