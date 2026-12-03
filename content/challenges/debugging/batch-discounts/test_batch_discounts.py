from batch_discounts import invoice_total, line_total


def eq(got, want):
    assert got == want, f"\n    got:  {got!r}\n    want: {want!r}"


def close(got, want, tol=1e-9):
    assert got is not None and abs(got - want) < tol, f"\n    got:  {got!r}\n    want: {want!r}"


def test_small_order_pays_full_price():
    close(line_total(25.0, 4), 100.0)


def test_ten_kits_qualify_for_bulk_discount():
    close(line_total(10.0, 10), 80.0)


def test_twenty_kits_pay_eighty_percent():
    close(line_total(10.0, 20), 160.0)


def test_duplicate_skus_in_same_invoice_are_ignored():
    order = [
        {"sku": "KIT-A", "price": 20.0, "qty": 2},
        {"sku": "KIT-A", "price": 20.0, "qty": 5},
        {"sku": "KIT-B", "price": 10.0, "qty": 10},
    ]
    close(invoice_total(order), 120.0)


def test_second_invoice_is_independent():
    first = [{"sku": "KIT-A", "price": 30.0, "qty": 2}]
    second = [{"sku": "KIT-A", "price": 30.0, "qty": 3}]
    close(invoice_total(first), 60.0)
    close(invoice_total(second), 90.0)


if __name__ == "__main__":
    import traceback
    tests = [(n, f) for n, f in list(globals().items()) if n.startswith("test_") and callable(f)]
    passed = 0
    for name, fn in tests:
        try:
            fn()
        except Exception:
            print(f"FAIL  {name}")
            print("      " + traceback.format_exc().strip().replace("\n", "\n      "))
            print()
        else:
            passed += 1
            print(f"PASS  {name}")
    print(f"\n{passed}/{len(tests)} passed")
    raise SystemExit(0 if passed == len(tests) else 1)
