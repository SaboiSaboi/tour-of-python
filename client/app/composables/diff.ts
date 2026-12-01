/** How many lines differ between two versions of a file (lines added + removed, via LCS).
 *
 * changedLines("a\nb\nc", "a\nB\nc") === 2   (b removed, B added)
 */
export function changedLines(before: string, after: string): number {
  const a = before.split('\n')
  const b = after.split('\n')
  const row = new Array(b.length + 1).fill(0)
  for (let i = 1; i <= a.length; i++) {
    let diag = 0
    for (let j = 1; j <= b.length; j++) {
      const up = row[j]
      row[j] = a[i - 1] === b[j - 1] ? diag + 1 : Math.max(row[j], row[j - 1])
      diag = up
    }
  }
  const common = row[b.length]
  return a.length - common + (b.length - common)
}
