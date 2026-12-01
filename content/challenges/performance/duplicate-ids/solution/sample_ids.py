"""Checks on the sample IDs received at intake."""
from collections import Counter


def find_duplicates(ids: list[str]) -> list[str]:
    """IDs that appear more than once, sorted.

    >>> find_duplicates(["S3", "S1", "S3", "S2", "S1", "S3"])
    ['S1', 'S3']
    """
    counts = Counter(ids)
    return sorted(sample_id for sample_id, n in counts.items() if n > 1)


def missing_from(expected: list[str], received: list[str]) -> list[str]:
    """IDs on the expected manifest that never arrived, in manifest order.

    >>> missing_from(["S1", "S2", "S3"], ["S3", "S1"])
    ['S2']
    """
    arrived = set(received)
    return [sample_id for sample_id in expected if sample_id not in arrived]
