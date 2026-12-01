from collections import deque


def shortest_path(grid: list[str]) -> int:
    """Fewest moves from top-left to bottom-right, or -1 if blocked.

    >>> shortest_path(["..#",
    ...                "#..",
    ...                "#.."])
    4
    """
    if not grid or grid[0][0] == "#" or grid[-1][-1] == "#":
        return -1
    rows, cols = len(grid), len(grid[0])
    seen = {(0, 0)}
    queue = deque([(0, 0, 0)])  # row, col, steps so far
    while queue:
        r, c, steps = queue.popleft()
        if (r, c) == (rows - 1, cols - 1):
            return steps
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "." and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append((nr, nc, steps + 1))
    return -1


if __name__ == "__main__":
    print(shortest_path(["..#", "#..", "#.."]))
    print(shortest_path([".#", "#."]))
