from plate_rows import well_row, wells_in_row, count_by_row, is_edge


def eq(got, want):
    assert got == want, f"\n    got:  {got!r}\n    want: {want!r}"


def close(got, want, tol=1e-9):
    assert got is not None and abs(got - want) < tol, f"\n    got:  {got!r}\n    want: {want!r}"


def raises(exc_type, fn, *args, **kwargs):
    try:
        fn(*args, **kwargs)
    except exc_type:
        return
    raise AssertionError(f"expected {exc_type.__name__}, nothing was raised")


def test_well_row():
    eq(well_row("b07"), "B")


def test_wells_in_row():
    eq(wells_in_row(["A01", "B02", "A05"], "A"), ["A01", "A05"])


def test_count_by_row():
    eq(count_by_row(["A01", "B02", "A05"]), {"A": 2, "B": 1})


def test_is_edge():
    eq([is_edge(w) for w in ["A05", "H01", "C01", "D12", "D06"]], [True, True, True, True, False])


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
