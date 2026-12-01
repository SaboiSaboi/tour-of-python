// The Challenge Builder's draft: one editable file, one test file, one
// solution. Multi-file challenges are still welcome in the repo by hand.

import type { Challenge } from './types'
import { slugify, type BuildableTrack } from './challengeKit'

export interface BuilderDraft {
  track: BuildableTrack
  title: string
  difficulty: number
  minutes: number
  bugs: number
  concepts: string
  ticket: string
  module: string
  starter: string
  solution: string
  tests: string
  hints: string
  why: string
  explain: string
}

export const testFileFor = (module: string) => `test_${module}.py`

export function draftToChallenge(d: BuilderDraft): Challenge {
  const file = `${d.module}.py`
  const test = testFileFor(d.module)
  return {
    id: `mine/${slugify(d.title)}`,
    track: d.track,
    meta: {
      title: d.title.trim(),
      difficulty: d.difficulty,
      minutes: d.minutes,
      ...(d.track === 'debugging' ? { bugs: d.bugs } : {}),
      concepts: d.concepts
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      files: [file],
      test,
      ...(d.explain.trim() ? { explain: d.explain.trim() } : {}),
    },
    ticket: d.ticket,
    files: { [file]: d.starter },
    tests: { [test]: d.tests },
    support: {},
    hints: d.hints
      .split('\n')
      .map((h) => h.trim())
      .filter(Boolean),
    solution: { [file]: d.solution },
    why: d.why,
    reference: '',
  }
}

export function challengeToDraft(c: Challenge): BuilderDraft {
  const file = c.meta.files?.[0] ?? Object.keys(c.files)[0] ?? 'main.py'
  return {
    track: (c.track as BuildableTrack) || 'algorithms',
    title: c.meta.title,
    difficulty: c.meta.difficulty ?? 1,
    minutes: c.meta.minutes ?? 15,
    bugs: c.meta.bugs ?? 1,
    concepts: (c.meta.concepts ?? []).join(', '),
    ticket: c.ticket,
    module: file.replace(/\.py$/, ''),
    starter: c.files[file] ?? '',
    solution: c.solution[file] ?? '',
    tests: Object.values(c.tests)[0] ?? '',
    hints: c.hints.join('\n'),
    why: c.why,
    explain: c.meta.explain ?? '',
  }
}

/** A small working example, so the format is clear from the first look. */
export const EXAMPLE_DRAFT: BuilderDraft = {
  track: 'algorithms',
  title: 'Most common word',
  difficulty: 1,
  minutes: 10,
  bugs: 1,
  concepts: 'dicts, counting',
  ticket: `# Most common word

Write \`most_common_word(text)\`. It returns the word that appears most often.

- Ignore case: "Go" and "go" are the same word.
- If two words tie, return the one that appears first.
- Return an empty string for empty text.

\`\`\`python
most_common_word("the cat and the hat")  # "the"
\`\`\`
`,
  module: 'words',
  starter: `def most_common_word(text: str) -> str:
    """Return the word that appears most often. Ties go to the word seen first.

    >>> most_common_word("the cat and the hat")
    'the'
    """
    return ""
`,
  solution: `def most_common_word(text: str) -> str:
    """Return the word that appears most often. Ties go to the word seen first.

    >>> most_common_word("the cat and the hat")
    'the'
    """
    counts: dict[str, int] = {}
    for word in text.lower().split():
        counts[word] = counts.get(word, 0) + 1
    # max() keeps the first of equal counts, and dicts keep insertion order.
    return max(counts, key=lambda w: counts[w]) if counts else ""
`,
  tests: `from checks import eq
from words import most_common_word


def test_example():
    eq(most_common_word("the cat and the hat"), "the")


def test_case_is_ignored():
    eq(most_common_word("Go go GO stop"), "go")


def test_tie_goes_to_first():
    eq(most_common_word("a b b a"), "a")


def test_empty():
    eq(most_common_word(""), "")
`,
  hints: `Count each word in a dict.\nLowercase the text before you split it.`,
  why: `Count words in one pass with a dict, then take the max. That's O(n) time and O(k) space for k distinct words.\n\nDicts keep insertion order and \`max\` returns the first of equal values, so ties go to the word seen first.\n`,
  explain: 'Before you see the solution: describe your approach, then give its time and space complexity.',
}
