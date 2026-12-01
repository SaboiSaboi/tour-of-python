// Light, dark, or follow the system. The choice lives in localStorage; the
// inline script in nuxt.config applies it before the first paint.

export type ThemeChoice = 'system' | 'light' | 'dark'

const KEY = 'top:theme'
const choice = ref<ThemeChoice>('system')
const systemDark = ref(false)
let started = false

function apply() {
  const root = document.documentElement
  if (choice.value === 'system') delete root.dataset.theme
  else root.dataset.theme = choice.value
}

export function useTheme() {
  if (!started && import.meta.client) {
    started = true
    try {
      const saved = localStorage.getItem(KEY)
      if (saved === 'light' || saved === 'dark') choice.value = saved
    } catch {
      /* storage blocked: follow the system */
    }
    const media = window.matchMedia('(prefers-color-scheme: dark)')
    systemDark.value = media.matches
    media.addEventListener('change', (e) => (systemDark.value = e.matches))
  }

  const isDark = computed(() => (choice.value === 'system' ? systemDark.value : choice.value === 'dark'))

  function setTheme(next: ThemeChoice) {
    choice.value = next
    apply()
    try {
      if (next === 'system') localStorage.removeItem(KEY)
      else localStorage.setItem(KEY, next)
    } catch {
      /* ignore */
    }
  }

  return { choice, isDark, setTheme }
}
