nums = [3, -1, 4, -1, 5, 9]
squares = [n * n for n in nums]
positives = [n for n in nums if n > 0]          # filter
signs = ["+" if n > 0 else "-" for n in nums]   # transform
unique = {abs(n) for n in nums}
lengths = {w: len(w) for w in ["fig", "kiwi", "apple"]}
print(squares, positives, signs, sorted(unique), lengths, sep="\n")

grid = [[1, 2, 3], [4, 5, 6]]
flat = [x for row in grid for x in row]  # outer loop first
print(flat)
