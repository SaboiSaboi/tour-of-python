// Counts page views and a few events with our own collector (see analytics/
// in the repo). No cookies, no storage, nothing tied to one person. Only
// counts are sent: never code, answers, AI replies, keys, or anything from a
// share link. The collector keeps daily totals, not visits. A visible tab also
// sends a bare ping about once a minute for "Online now"; the collector keeps
// one total per minute and deletes it within about 15 minutes.
//
// Off unless the build sets NUXT_PUBLIC_ANALYTICS_URL (the collector's
// /e endpoint). Local dev, forks and automated browsers send nothing, and
// neither do browsers that ask not to be tracked.

type Count = { k: 'visit' | 'page' | 'event'; n: string; r?: string; d?: string } | { k: 'ping' }

let enabledCache: boolean | null = null
let firstView = true
let pagesSeen = 0
let visitStart = 0
let returning = false
let errorsSent = 0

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

/**
 * Where a visit came from: a tag on the link we shared (?ref=hn), else the
 * referring site, else "self" for a reload or new tab opened from this site.
 * Apps like Slack or HN readers send no referrer, so tags are the reliable way
 * to see what a post brought in. The Worker only keeps tags from a fixed list.
 */
function visitSource(): string {
  try {
    const url = new URL(location.href)
    const tag = url.searchParams.get('ref')?.toLowerCase() ?? ''
    if (url.searchParams.has('ref')) {
      // Drop the tag from the address bar, so a copied link doesn't carry it on.
      url.searchParams.delete('ref')
      history.replaceState(history.state, '', url.pathname + url.search + url.hash)
    }
    if (/^[a-z0-9-]{1,20}$/.test(tag)) return `tag:${tag}`
    const ref = document.referrer ? new URL(document.referrer) : null
    if (!ref) return ''
    return ref.hostname === location.hostname ? 'self' : ref.origin
  } catch {
    return ''
  }
}

/** The first page of a tab is a visit, with the referring site and device size. */
export function trackPage(path: string) {
  const n = analyticsPath(path)
  pagesSeen++
  if (!firstView) return send({ k: 'page', n })
  firstView = false
  visitStart = performance.now()
  // New or returning, from what this browser already saved (progress, drafts,
  // a theme). Nothing new is stored to work this out.
  track('visitor', returning ? 'returning' : 'new')
  send({ k: 'visit', n, r: visitSource(), d: device() })
}

/**
 * Count an event. `detail` is a fixed id from the repo (like a lesson id),
 * never text a learner wrote or a challenge from a link.
 */
export function track(event: string, detail?: string) {
  send({ k: 'event', n: detail ? `${event}/${detail}` : event })
}

const pagesBucket = (n: number) => (n <= 1 ? '1' : n <= 3 ? '2-3' : n <= 10 ? '4-10' : '11-plus')
function timeBucket(ms: number): string {
  const s = ms / 1000
  return s < 10 ? 'under-10s' : s < 60 ? '10-60s' : s < 300 ? '1-5m' : s < 1800 ? '5-30m' : 'over-30m'
}

// The route's first part, so errors are grouped by area, never by full URL.
const area = () => location.pathname.split('/')[1] || 'home'

/**
 * Start listening. Call once, before any page renders: it checks whether
 * this browser has been here before, counts how long each visit was when the
 * tab closes, and counts (never describes) script errors.
 */
export function startAnalytics() {
  if (!enabled()) return
  try {
    returning = Object.keys(localStorage).some((k) => k.startsWith('top:'))
  } catch {
    /* storage blocked: count as new */
  }
  // "Online now": a bare ping once a minute while the tab is visible. A hidden
  // tab skips it, so background tabs aren't counted as online.
  const ping = () => {
    if (document.visibilityState === 'visible') send({ k: 'ping' })
  }
  ping()
  setInterval(ping, 60_000)
  // pagehide fires when the tab closes or navigates away. It can miss a phone
  // that kills a background tab, so these slightly undercount long visits.
  addEventListener(
    'pagehide',
    () => {
      if (!pagesSeen) return
      // One beacon, so a closing tab records both values or neither.
      track('visit-end', `${pagesBucket(pagesSeen)}/${timeBucket(performance.now() - visitStart)}`)
    },
    { once: true },
  )
  const countError = (fromOurPage: boolean) => {
    // A few per tab at most, so a loop of errors can't flood the counter.
    if (!fromOurPage || errorsSent >= 3) return
    errorsSent++
    track('page-error', area())
  }
  // Only errors from our own scripts. Browser extensions and other sites'
  // scripts show up as "Script error." or with another file's address.
  addEventListener('error', (e) => countError(Boolean(e.filename?.startsWith(location.origin)) && e.message !== 'Script error.'))
  addEventListener('unhandledrejection', () => countError(true))
}

/** The repo id inside a progress key, or '' for your own and shared challenges. */
export function repoId(progressKey: string): string {
  return /^(tour|challenges)\//.test(progressKey) ? progressKey.replace(/^(tour|challenges)\//, '') : ''
}
