orders = [
    {"id": 1, "customer": "ana", "items": ["pen", "ink"]},
    {"id": 2, "customer": "bo", "items": ["pad"]},
    {"id": 3, "customer": "ana", "items": ["pad", "pen"]},
]


def items_by_customer(orders: list[dict]) -> dict[str, list[str]]:
    """Every item each customer ordered, in order.

    >>> items_by_customer([{"customer": "ana", "items": ["pen"]}])
    {'ana': ['pen']}
    """
    result: dict[str, list[str]] = {}
    for order in orders:
        result.setdefault(order["customer"], []).extend(order["items"])
    return result


print(orders[0]["items"][1])
print(items_by_customer(orders))
print([item for order in orders for item in order["items"]])
