def count_islands(grid: list[str]) -> int:
    """Number of groups of "1" cells joined up, down, left or right.

    >>> count_islands(["110",
    ...                "100",
    ...                "001"])
    2
    """
    rows = len(grid)
    cols = len(grid[0]) if grid else 0
    seen: set[tuple[int, int]] = set()
    islands = 0
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] != "1" or (r, c) in seen:
                continue
            islands += 1  # a new island: visit all of it
            seen.add((r, c))
            stack = [(r, c)]
            while stack:
                cr, cc = stack.pop()
                for nr, nc in ((cr + 1, cc), (cr - 1, cc), (cr, cc + 1), (cr, cc - 1)):
                    if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] == "1" and (nr, nc) not in seen:
                        seen.add((nr, nc))
                        stack.append((nr, nc))
    return islands


if __name__ == "__main__":
    print(count_islands(["110", "100", "001"]))
    print(count_islands(["11000", "11000", "00100", "00011"]))
