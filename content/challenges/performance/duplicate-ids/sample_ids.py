"""Checks on the sample IDs received at intake."""


def find_duplicates(ids: list[str]) -> list[str]:
    """IDs that appear more than once, sorted.

    >>> find_duplicates(["S3", "S1", "S3", "S2", "S1", "S3"])
    ['S1', 'S3']
    """
    dups = []
    for sample_id in ids:
        if ids.count(sample_id) > 1 and sample_id not in dups:
            dups.append(sample_id)
    return sorted(dups)


def missing_from(expected: list[str], received: list[str]) -> list[str]:
    """IDs on the expected manifest that never arrived, in manifest order.

    >>> missing_from(["S1", "S2", "S3"], ["S3", "S1"])
    ['S2']
    """
    return [sample_id for sample_id in expected if sample_id not in received]
