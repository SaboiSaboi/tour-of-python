import logging
import sys

# force=True replaces any setup left over from an earlier run.
logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)-7s %(name)s: %(message)s",
    stream=sys.stdout,
    force=True,
)
log = logging.getLogger("shop")


def checkout(prices: list[float]) -> float:
    """Total of the prices, with logging along the way.

    >>> checkout([])
    0
    """
    log.debug("prices=%s", prices)
    if not prices:
        log.warning("empty cart")
    total = sum(prices)
    log.info("total %.2f for %d items", total, len(prices))
    return total


checkout([2.5, 4.0])
checkout([])
