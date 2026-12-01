// The command palette (Cmd/Ctrl+K): one place to jump to any lesson,
// challenge, page or action. Shared state, so any component can open it.

const open = ref(false)

export const isMac = () => import.meta.client && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
/** The label for the main modifier key: ⌘ on Apple devices, Ctrl elsewhere. */
export const modKey = () => (isMac() ? '⌘' : 'Ctrl')

/** True when the user is typing somewhere, so single-key shortcuts must not fire. */
export function isTyping(e: KeyboardEvent): boolean {
  const el = e.target as HTMLElement | null
  if (!el) return false
  return el.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName) || Boolean(el.closest('.cm-editor'))
}

export function usePalette() {
  return {
    open,
    show: () => (open.value = true),
    hide: () => (open.value = false),
    toggle: () => (open.value = !open.value),
  }
}

/** Fuzzy match: every query character appears in order. Lower score is better. */
export function fuzzyScore(query: string, text: string): number | null {
  const q = query.toLowerCase().replace(/\s+/g, '')
  const t = text.toLowerCase()
  if (!q) return 0
  const direct = t.indexOf(q)
  if (direct >= 0) return direct
  let score = 100
  let at = -1
  for (const ch of q) {
    const next = t.indexOf(ch, at + 1)
    if (next < 0) return null
    score += next - at
    at = next
  }
  return score
}
