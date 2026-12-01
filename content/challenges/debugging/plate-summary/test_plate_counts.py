from plate_counts import parse_record, summarize

LINES = ["P1,A01,50.0\n", "P1,A02,40.0\n", "P2,A01,30.0\n", "P1,A03,25.0\n", "\n"]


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


def test_parse_record():
    eq(parse_record("P1,A01,50.0\n"), {"plate": "P1", "well": "A01", "volume": 50.0})


def test_well_counts():
    s = summarize(LINES)
    eq(s["P1"]["wells"], 3)
    eq(s["P2"]["wells"], 1)


def test_mean_volume():
    s = summarize(LINES)
    close(s["P1"]["mean_volume"], 115 / 3)
    close(s["P2"]["mean_volume"], 30.0)


def test_running_twice_gives_same_answer():
    first = summarize(LINES)
    second = summarize(LINES)
    eq(second, first)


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
