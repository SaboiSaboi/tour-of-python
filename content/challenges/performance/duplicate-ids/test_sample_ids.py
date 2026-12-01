from checks import eq, grows_like
from sample_ids import find_duplicates, missing_from


def test_duplicates_found_and_sorted():
    eq(find_duplicates(["S3", "S1", "S3", "S2", "S1", "S3"]), ["S1", "S3"])


def test_no_duplicates():
    eq(find_duplicates(["S1", "S2"]), [])
    eq(find_duplicates([]), [])


def test_missing_keeps_manifest_order():
    eq(missing_from(["S4", "S1", "S2", "S3"], ["S3", "S1"]), ["S4", "S2"])


def test_nothing_missing():
    eq(missing_from(["S1"], ["S1", "S9"]), [])


def test_find_duplicates_is_linear():
    # Worst case: every ID is different, so nothing ends the search early.
    grows_like("O(n)", find_duplicates, lambda size: [f"S{i}" for i in range(size)], n=1500)


def test_missing_from_is_linear():
    def manifest_and_received(size):
        ids = [f"S{i}" for i in range(size)]
        return ids, ids[::-1]

    grows_like("O(n)", lambda pair: missing_from(*pair), manifest_and_received, n=1500)
