def lcs_length(a: str, b: str) -> int:
    """Length of the longest common subsequence of a and b.

    >>> lcs_length("abcde", "ace")
    3
    """
    prev = [0] * (len(b) + 1)  # the row above in the table
    for i in range(1, len(a) + 1):
        row = [0] * (len(b) + 1)
        for j in range(1, len(b) + 1):
            if a[i - 1] == b[j - 1]:
                row[j] = prev[j - 1] + 1
            else:
                row[j] = max(prev[j], row[j - 1])
        prev = row
    return prev[-1]


if __name__ == "__main__":
    print(lcs_length("abcde", "ace"))
    print(lcs_length("abc", "def"))
