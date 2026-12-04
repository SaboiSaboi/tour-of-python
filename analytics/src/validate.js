// Checks one count sent by the site. Anything that doesn't match exactly is
// dropped, so the table can only ever hold paths, fixed event names, a site
// name and a device size.

const KINDS = new Set(['visit', 'page', 'event'])
const DEVICES = new Set(['', 'mobile', 'tablet', 'desktop'])
// Page paths look like the site's routes: lowercase words split by slashes.
const PATH = /^\/(?:[a-z0-9][a-z0-9-]{0,59}(?:\/[a-z0-9][a-z0-9-]{0,59}){0,2}(?:\/\*)?)?$/
// Events are a fixed list. The detail is a repo id, a bucket or a number.
const EVENTS = new Set([
  'python-ready', 'python-failed', 'python-retried', 'run-timeout',
  'lesson-solved', 'challenge-solved', 'hint-shown', 'solution-shown', 'interview-mode',
  'interview-prompt-copied', 'interview-generated', 'interview-started',
  'share-copied', 'share-opened', 'share-broken', 'zip-downloaded', 'challenge-built',
  'visitor', 'visit-end', 'check-failed', 'page-error',
  // Sent separately before visit-end; still accepted from tabs opened earlier.
  'visit-pages', 'visit-time',
])
const DETAIL = /^[a-z0-9][a-z0-9-]{0,59}(?:\/[a-z0-9][a-z0-9-]{0,59}){0,3}$/

function validName(kind, name) {
  if (typeof name !== 'string' || name.length > 160) return false
  if (kind !== 'event') return PATH.test(name)
  const i = name.indexOf('/')
  const event = i < 0 ? name : name.slice(0, i)
  return EVENTS.has(event) && (i < 0 || DETAIL.test(name.slice(i + 1)))
}
const ORIGIN = /^https?:\/\/[a-z0-9.-]{1,100}(:\d{1,5})?$/
// Link tags (?ref=hn on a shared link). Add one here before using it in a post.
export const TAGS = new Set([
  'hn', 'reddit', 'lobsters', 'x', 'bluesky', 'mastodon', 'linkedin', 'devto',
  'producthunt', 'github', 'youtube', 'discord', 'slack', 'email', 'newsletter',
])
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|curl|wget|python-requests|httpclient/i

export const MAX_BODY = 1024

export function isBot(userAgent) {
  return !userAgent || BOT.test(userAgent)
}

/** The row to count, or null if the body isn't a valid count. */
export function parseCount(body) {
  let data
  try {
    data = JSON.parse(body)
  } catch {
    return null
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return null
  // A visible tab's "still here" ping: exactly {"k":"ping"}, nothing else.
  if (data.k === 'ping') return Object.keys(data).length === 1 ? { kind: 'ping' } : null
  const { k, n, r = '', d = '' } = data
  if (!KINDS.has(k) || !validName(k, n)) return null
  if (typeof r !== 'string' || typeof d !== 'string' || !DEVICES.has(d)) return null
  let ref = r.toLowerCase()
  // A tag that isn't on the list still counts the visit, as direct.
  if (ref.startsWith('tag:') && !TAGS.has(ref.slice(4))) ref = ''
  // A site's origin, "self" (from this site), or a known link tag.
  if (ref && ref !== 'self' && !ORIGIN.test(ref) && !ref.startsWith('tag:')) return null
  // Only a visit (the first page of a tab) carries where it came from and the device.
  if (k !== 'visit' && (ref || d)) return null
  return { kind: k, name: n, ref, device: d }
}

export function allowedOrigin(origin, allowed) {
  return Boolean(origin) && allowed.split(',').map((s) => s.trim()).includes(origin)
}
