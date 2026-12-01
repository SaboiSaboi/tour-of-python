// Challenges that live only in this browser: built in /create, saved from a
// shared link, or written for a practice interview.

import type { Challenge } from './types'
import { ChallengeSchema } from './challengeKit'

export type Origin = 'built' | 'shared' | 'interview'
export interface MyChallenge {
  slug: string
  origin: Origin
  verified: boolean
  savedAt: string
  challenge: Challenge
}

const KEY = 'top:mine'
const items = ref<Record<string, MyChallenge>>({})
let loaded = false

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify(items.value))
  } catch {
    /* storage full or blocked: keeps working for this visit */
  }
}

export function useMyChallenges() {
  if (!loaded && import.meta.client) {
    loaded = true
    try {
      const raw = JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, MyChallenge>
      // Drop anything that no longer validates, rather than crash on it later.
      items.value = Object.fromEntries(Object.entries(raw).filter(([, v]) => ChallengeSchema.safeParse(v?.challenge).success))
    } catch {
      items.value = {}
    }
  }

  const list = computed(() => Object.values(items.value).sort((a, b) => b.savedAt.localeCompare(a.savedAt)))

  /** Save under a slug that's free (or the same one, to update). Returns the slug used. */
  function save(challenge: Challenge, origin: Origin, verified: boolean, slug?: string): string {
    let base = slug || challenge.id.split('/').pop() || 'my-challenge'
    let chosen = base
    if (!slug) for (let n = 2; items.value[chosen]; n++) chosen = `${base}-${n}`
    const stored = { ...challenge, id: `mine/${chosen}` }
    items.value = { ...items.value, [chosen]: { slug: chosen, origin, verified, savedAt: new Date().toISOString(), challenge: stored } }
    persist()
    return chosen
  }

  function remove(slug: string) {
    const next = { ...items.value }
    delete next[slug]
    items.value = next
    persist()
  }

  const get = (slug: string) => items.value[slug]

  return { list, get, save, remove }
}
