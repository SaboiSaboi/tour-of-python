// Counts page views and a few events with our own collector (see analytics/
// in the repo). No cookies, no storage, nothing tied to one person. Only
// counts are sent: never code, answers, AI replies, keys, or anything from a
// share link. The collector keeps daily totals, not visits.
//
// Off unless the build sets NUXT_PUBLIC_ANALYTICS_URL (the collector's
// /e endpoint). Local dev, forks and automated browsers send nothing, and
// neither do browsers that ask not to be tracked.

type Count = { k: 'visit' | 'page' | 'event'; n: string; r?: string; d?: string }

let enabledCache: boolean | null = null
let firstView = true

function endpoint(): string {
  const url = String(useRuntimeConfig().public.analyticsUrl || '').trim()
  return url.startsWith('https://') ? url : ''
}

function enabled(): boolean {
  if (enabledCache !== null) return enabledCache
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean }
  enabledCache =
    import.meta.client &&
    Boolean(endpoint()) &&
    !/^(localhost|127\.|\[::1\])/.test(location.hostname) &&
    !nav.webdriver &&
    !nav.globalPrivacyControl &&
    nav.doNotTrack !== '1'
  return enabledCache
}

function send(count: Count) {
  if (!enabled()) return
  // text/plain keeps it a simple request (no CORS preflight), and sendBeacon
  // still delivers when the tab is closing.
  const body = new Blob([JSON.stringify(count)], { type: 'text/plain' })
  try {
    if (navigator.sendBeacon?.(endpoint(), body)) return
    void fetch(endpoint(), { method: 'POST', body, keepalive: true, mode: 'no-cors' }).catch(() => {})
  } catch {
    /* counting must never break the page */
  }
}

/** Page paths without query or hash. Your own challenges' slugs are collapsed. */
export function analyticsPath(path: string): string {
  return path.replace(/\/+$/, '').replace(/^\/mine\/[^/]+$/, '/mine/*') || '/'
}

// A mouse or trackpad means desktop. With touch only, the short side of the
// screen tells a phone from a tablet.
function device(): string {
  if (!matchMedia('(pointer: coarse)').matches || matchMedia('(any-pointer: fine)').matches) return 'desktop'
  return Math.min(screen.width, screen.height) < 600 ? 'mobile' : 'tablet'
}

/** The first page of a tab is a visit, with the referring site and device size. */
export function trackPage(path: string) {
  const n = analyticsPath(path)
  if (!firstView) return send({ k: 'page', n })
  firstView = false
  let r = ''
  try {
    const ref = document.referrer ? new URL(document.referrer) : null
    if (ref && ref.hostname !== location.hostname) r = ref.origin
  } catch {
    /* unreadable referrer */
  }
  send({ k: 'visit', n, r, d: device() })
}

/**
 * Count an event. `detail` is a fixed id from the repo (like a lesson id),
 * never text a learner wrote or a challenge from a link.
 */
export function track(event: string, detail?: string) {
  send({ k: 'event', n: detail ? `${event}/${detail}` : event })
}

/** The repo id inside a progress key, or '' for your own and shared challenges. */
export function repoId(progressKey: string): string {
  return /^(tour|challenges)\//.test(progressKey) ? progressKey.replace(/^(tour|challenges)\//, '') : ''
}
