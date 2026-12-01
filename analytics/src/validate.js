// Checks one count sent by the site. Anything that doesn't match exactly is
// dropped, so the table can only ever hold paths, fixed event names, a site
// name and a device size.

const KINDS = new Set(['visit', 'page', 'event'])
const DEVICES = new Set(['', 'mobile', 'tablet', 'desktop'])
const NAME = /^[A-Za-z0-9_\-/*.:]{1,120}$/
const ORIGIN = /^https?:\/\/[a-z0-9.-]{1,100}(:\d{1,5})?$/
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
  const { k, n, r = '', d = '' } = data
  if (!KINDS.has(k) || typeof n !== 'string' || !NAME.test(n)) return null
  if (k !== 'event' && !n.startsWith('/')) return null
  if (typeof r !== 'string' || typeof d !== 'string' || !DEVICES.has(d)) return null
  const ref = r.toLowerCase()
  if (ref && !ORIGIN.test(ref)) return null
  // Only a visit (the first page of a tab) carries where it came from and the device.
  if (k !== 'visit' && (ref || d)) return null
  return { kind: k, name: n, ref, device: d }
}

export function allowedOrigin(origin, allowed) {
  return Boolean(origin) && allowed.split(',').map((s) => s.trim()).includes(origin)
}
