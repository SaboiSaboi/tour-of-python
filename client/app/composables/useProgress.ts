// Progress and drafts live in this browser's localStorage. Every access is
// wrapped, because storage can be blocked (private windows, strict settings).

const PROGRESS_KEY = 'top:progress'
const progress = ref<Record<string, { done: boolean; at: string }>>({})
let loaded = false

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* storage unavailable: progress just won't persist */
  }
}

// First solve in this browser. Your own and shared challenges are counted by kind only.
function countSolve(key: string) {
  if (key.startsWith('tour/')) track('lesson-solved', repoId(key))
  else if (key.startsWith('challenges/')) track('challenge-solved', repoId(key))
  else track('challenge-solved', key.startsWith('shared/') ? 'shared' : 'mine')
}

export function useProgress() {
  if (!loaded && import.meta.client) {
    progress.value = readStorage(PROGRESS_KEY, {})
    loaded = true
  }
  const isDone = (id: string) => Boolean(progress.value[id]?.done)
  const markDone = (id: string) => {
    if (!progress.value[id]?.done) countSolve(id)
    progress.value = { ...progress.value, [id]: { done: true, at: new Date().toISOString() } }
    writeStorage(PROGRESS_KEY, progress.value)
  }
  return { progress, isDone, markDone }
}

/** A saved draft (code, worksheet answers) for one exercise. */
export function loadDraft<T>(id: string, fallback: T): T {
  return readStorage(`top:draft:${id}`, fallback)
}

export function saveDraft(id: string, value: unknown) {
  writeStorage(`top:draft:${id}`, value)
}

export function clearDraft(id: string) {
  try {
    localStorage.removeItem(`top:draft:${id}`)
  } catch {
    /* ignore */
  }
}
