// Counts page views and a few events with GoatCounter (https://www.goatcounter.com):
// no cookies, no storage, nothing tied to one person. Only counts are sent:
// never code, answers, AI replies, keys, or anything from a share link.
//
// Off unless the build sets NUXT_PUBLIC_GOATCOUNTER (the site code, as in
// https://<code>.goatcounter.com). Local dev, forks and automated browsers
// send nothing, and neither do browsers that ask not to be tracked.

let enabledCache: boolean | null = null
let firstView = true

function endpoint(): string {
  const code = String(useRuntimeConfig().public.goatcounter || '').trim()
  return /^[a-z0-9-]+$/i.test(code) ? `https://${code}.goatcounter.com/count` : ''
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

function send(params: Record<string, string>) {
  if (!enabled()) return
  const query = new URLSearchParams({ ...params, rnd: Math.random().toString(36).slice(2) })
  // An image request: no script from a third party runs on the page.
  new Image().src = `${endpoint()}?${query}`
}

/** Page paths without query or hash. Your own challenges' slugs are collapsed. */
export function analyticsPath(path: string): string {
  return path.replace(/\/+$/, '').replace(/^\/mine\/[^/]+$/, '/mine/*') || '/'
}

export function trackPage(path: string, title: string) {
  const p = analyticsPath(path)
  // Shared and saved challenges put their own title in the tab, so leave it out.
  const t = p === '/play' || p === '/mine/*' ? p : title
  const params: Record<string, string> = { p, t, s: `${screen.width},${screen.height},${devicePixelRatio || 1}` }
  // Where the visit came from, sent once per visit, as a site name only.
  if (firstView && document.referrer) {
    try {
      const ref = new URL(document.referrer)
      if (ref.hostname !== location.hostname) params.r = ref.origin
    } catch {
      /* unreadable referrer */
    }
  }
  firstView = false
  send(params)
}

/**
 * Count an event. `detail` is a fixed id from the repo (like a lesson id),
 * never text a learner wrote or a challenge from a link.
 */
export function track(event: string, detail?: string) {
  send({ p: detail ? `${event}/${detail}` : event, e: 'true' })
}

/** The repo id inside a progress key, or '' for your own and shared challenges. */
export function repoId(progressKey: string): string {
  return /^(tour|challenges)\//.test(progressKey) ? progressKey.replace(/^(tour|challenges)\//, '') : ''
}
