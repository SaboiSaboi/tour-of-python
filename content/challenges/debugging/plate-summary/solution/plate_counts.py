"""Summaries of well records exported from the liquid handler."""


def parse_record(line: str) -> dict:
    """Parse one line of the export into a record dict.

    >>> parse_record("P1,A01,50.0")
    {'plate': 'P1', 'well': 'A01', 'volume': 50.0}
    """
    plate, well, volume = line.strip().split(",")
    return {"plate": plate, "well": well, "volume": float(volume)}


def group_by_plate(records: list[dict], groups: dict | None = None) -> dict[str, list[dict]]:
    """Group record dicts by plate: {"P1": [record, record], "P2": [record]}.

    If groups is passed in, records are added to it. Otherwise a new dict is made.
    """
    if groups is None:
        groups = {}
    for record in records:
        groups.setdefault(record["plate"], []).append(record)
    return groups


def summarize(lines: list[str]) -> dict:
    """Per-plate summary of export lines. Blank lines are skipped.

    >>> summarize(["P1,A01,50.0", "P1,A02,40.0", "P2,A01,30.0"])
    {'P1': {'wells': 2, 'mean_volume': 45.0}, 'P2': {'wells': 1, 'mean_volume': 30.0}}
    """
    records = [parse_record(line) for line in lines if line.strip()]
    groups = group_by_plate(records)
    summary = {}
    for plate, wells in groups.items():
        total = 0
        for i in range(len(wells)):
            total += wells[i]["volume"]
        summary[plate] = {
            "wells": len(wells),
            "mean_volume": total / len(wells),
        }
    return summary
