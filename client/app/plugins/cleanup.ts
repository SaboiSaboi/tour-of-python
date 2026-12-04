// Practice interviews were removed. Clear what that page saved in this browser:
// an API key someone chose to remember, and the job description they pasted.
// Runs after the analytics plugin, so "new or returning" still sees them once.
const OLD_KEYS = ['top:interview:key', 'top:draft:interview:input', 'top:draft:interview:last']

export default defineNuxtPlugin(() => {
  try {
    for (const key of OLD_KEYS) localStorage.removeItem(key)
  } catch {
    /* storage blocked: nothing to clear */
  }
})
