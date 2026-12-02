// Everything about challenges that don't come from the repo: ones people build
// in /create, open from a shared link, or get in a practice interview. They are
// untrusted, so they are validated before use and their Markdown is sanitized
// when rendered (see renderMarkdown).

import { Inflate, deflateSync, strFromU8, strToU8, zipSync } from 'fflate'
import { z } from 'zod'
import type { Challenge, Files, RunOutcome } from './types'

export const BUILDABLE_TRACKS = ['debugging', 'performance', 'algorithms'] as const
export type BuildableTrack = (typeof BUILDABLE_TRACKS)[number]

const pyName = z.string().regex(/^[A-Za-z_][A-Za-z0-9_]*\.py$/, 'File names must look like name.py')
const files = z.record(pyName, z.string().max(100_000))

/** The shape a challenge must have to be played. Used on every untrusted input. */
export const ChallengeSchema = z.object({
  id: z.string().max(200),
  track: z.enum(BUILDABLE_TRACKS),
  meta: z.object({
    title: z.string().min(1).max(200),
    difficulty: z.number().int().min(1).max(3).optional(),
    minutes: z.number().int().min(1).max(240).optional(),
    bugs: z.number().int().min(0).max(50).optional(),
    concepts: z.array(z.string().max(60)).max(20).optional(),
    files: z.array(pyName).min(1).max(10),
    test: pyName,
    explain: z.string().max(2000).optional(),
  }),
  ticket: z.string().max(50_000),
  files,
  tests: files,
  support: files,
  hints: z.array(z.string().max(2000)).max(20),
  solution: files,
  why: z.string().max(50_000),
  reference: z.string().max(0).default(''),
})

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'my-challenge'

// Share links: the whole challenge, compressed, in the URL fragment. The
// fragment never leaves the browser, so sharing needs no server.

function toBase64Url(bytes: Uint8Array): string {
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function fromBase64Url(text: string): Uint8Array {
  const binary = atob(text.replace(/-/g, '+').replace(/_/g, '/'))
  return Uint8Array.from(binary, (c) => c.charCodeAt(0))
}

export function encodeShare(challenge: Challenge): string {
  return toBase64Url(deflateSync(strToU8(JSON.stringify(challenge)), { level: 9 }))
}

// A share link is at most a few hundred KB of challenge. Stop inflating past
// this, so a tiny crafted link can't expand to gigabytes and crash the tab.
const MAX_SHARE_BYTES = 2_000_000

function inflateLimited(input: Uint8Array, max: number): Uint8Array {
  const chunks: Uint8Array[] = []
  let size = 0
  const inflater = new Inflate((chunk) => {
    size += chunk.length
    if (size > max) throw new Error('This challenge is too big to open.')
    chunks.push(chunk)
  })
  // Small pieces bound each step's output (deflate expands at most ~1000x).
  for (let i = 0; i < input.length; i += 1024) inflater.push(input.subarray(i, i + 1024), i + 1024 >= input.length)
  if (!input.length) inflater.push(input, true)
  const out = new Uint8Array(size)
  let at = 0
  for (const c of chunks) {
    out.set(c, at)
    at += c.length
  }
  return out
}

export function decodeShare(code: string): Challenge {
  if (code.length > 1_000_000) throw new Error('This link is too long.')
  const json = JSON.parse(strFromU8(inflateLimited(fromBase64Url(code), MAX_SHARE_BYTES)))
  return ChallengeSchema.parse(json) as Challenge
}

export function shareUrl(challenge: Challenge): string {
  const base = useRuntimeConfig().app.baseURL
  return `${window.location.origin}${base}play#c=${encodeShare(challenge)}`
}

/** The repo folder layout for a challenge, ready to unzip into content/challenges/<track>/. */
export function challengeZip(challenge: Challenge): Uint8Array {
  // The id comes from untrusted input, so never use it as a path as-is.
  const slug = slugify(challenge.id.split('/').pop() || '')
  const { meta } = challenge
  const metaJson = {
    title: meta.title,
    difficulty: meta.difficulty ?? 1,
    minutes: meta.minutes,
    ...(challenge.track === 'debugging' ? { bugs: meta.bugs ?? 1 } : {}),
    concepts: meta.concepts ?? [],
    files: meta.files,
    test: meta.test,
    ...(meta.explain ? { explain: meta.explain } : {}),
  }
  const out: Record<string, Uint8Array> = {
    [`${slug}/meta.json`]: strToU8(JSON.stringify(metaJson, null, 2) + '\n'),
    [`${slug}/TICKET.md`]: strToU8(challenge.ticket),
  }
  for (const [name, text] of Object.entries({ ...challenge.files, ...challenge.tests, ...challenge.support })) {
    out[`${slug}/${name}`] = strToU8(text)
  }
  if (challenge.hints.length) out[`${slug}/hints.json`] = strToU8(JSON.stringify(challenge.hints, null, 2) + '\n')
  for (const [name, text] of Object.entries(challenge.solution)) out[`${slug}/solution/${name}`] = strToU8(text)
  if (challenge.why) out[`${slug}/solution/WHY.md`] = strToU8(challenge.why)
  return zipSync(out)
}

export function downloadBytes(bytes: Uint8Array, filename: string, type = 'application/zip') {
  const url = URL.createObjectURL(new Blob([bytes as BlobPart], { type }))
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// Verification: the same rule the repo enforces. The starter must fail its
// tests and the solution must pass them.

export type CheckResult = { ok: boolean; summary: string; outcome: RunOutcome }
export type Verification = { ok: boolean; starter: CheckResult; solution: CheckResult }

type Runner = (kind: 'test' | 'script', files: Files, entry: string) => Promise<RunOutcome>

function describe(outcome: RunOutcome): { allPass: boolean; summary: string } {
  if (outcome.kind === 'stopped') return { allPass: false, summary: outcome.message }
  if (outcome.kind === 'script') return { allPass: outcome.report.ok, summary: outcome.report.ok ? 'Ran.' : outcome.report.error }
  if (!outcome.report.loaded) return { allPass: false, summary: 'Crashed before any test ran.' }
  const { passed, total } = outcome.report
  return { allPass: total > 0 && passed === total, summary: `${passed} of ${total} tests passed` }
}

export async function verifyChallenge(challenge: Challenge, run: Runner): Promise<Verification> {
  const base = { ...challenge.support, ...challenge.tests }
  const entry = challenge.meta.test as string
  const starterOutcome = await run('test', { ...base, ...challenge.files }, entry)
  const solutionOutcome = await run('test', { ...base, ...challenge.files, ...challenge.solution }, entry)
  const s = describe(starterOutcome)
  const v = describe(solutionOutcome)
  const testsExist = solutionOutcome.kind === 'test' && solutionOutcome.report.total > 0
  const starter = { ok: !s.allPass && testsExist, summary: s.summary, outcome: starterOutcome }
  const solution = { ok: v.allPass, summary: v.summary, outcome: solutionOutcome }
  return { ok: starter.ok && solution.ok, starter, solution }
}
