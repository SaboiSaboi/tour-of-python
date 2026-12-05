// Receives usage counts from tourofpython.dev and shows them on /stats.
// POST /e      one count (see validate.js), from navigator.sendBeacon
// GET  /stats  the numbers, behind a password (STATS_PASSWORD secret)
// Pings from open tabs feed "Online now": one total per minute, kept 10 minutes.

import { MAX_BODY, allowedOrigin, isBot, parseCount } from './validate.js'
import { RECENT_DAYS, THEMES, deviceOf, parseFilters, refOf, statsPage } from './stats.js'

const UPSERT = `INSERT INTO counts (day, kind, name, ref, device, n) VALUES (?, ?, ?, ?, ?, 1)
  ON CONFLICT (day, kind, name, ref, device) DO UPDATE SET n = n + 1`
const PING = 'INSERT INTO live (minute, n) VALUES (?, 1) ON CONFLICT (minute) DO UPDATE SET n = n + 1'
const minuteNow = () => Math.floor(Date.now() / 60_000)

// Per-IP limits, using Cloudflare's rate limiting binding. The IP is only the
// limiter's key; it is never stored.
async function overLimit(limiter, key) {
  if (!limiter) return false
  const { success } = await limiter.limit({ key })
  return !success
}

const clientIp = (request) => request.headers.get('CF-Connecting-IP') || 'unknown'

async function collect(request, env) {
  const origin = request.headers.get('Origin') || ''
  if (!allowedOrigin(origin, env.ALLOWED_ORIGINS || '')) return new Response(null, { status: 403 })
  const cors = { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' }
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { ...cors, 'Access-Control-Allow-Methods': 'POST', 'Access-Control-Max-Age': '86400' } })
  }
  // Always 204, so a dropped count looks the same as a saved one.
  const done = new Response(null, { status: 204, headers: cors })
  if (isBot(request.headers.get('User-Agent'))) return done
  if (await overLimit(env.COUNT_LIMIT, clientIp(request))) return done
  const body = await request.text()
  if (body.length > MAX_BODY) return done
  const row = parseCount(body)
  if (!row) return done
  if (row.kind === 'ping') {
    await env.DB.prepare(PING).bind(minuteNow()).run()
    return done
  }
  const day = new Date().toISOString().slice(0, 10)
  await env.DB.prepare(UPSERT).bind(day, row.kind, row.name, row.ref, row.device).run()
  return done
}

async function sha256(text) {
  return crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
}

// HTTP Basic auth: any user name, the password is the STATS_PASSWORD secret.
async function authorized(request, env) {
  if (!env.STATS_PASSWORD) return false
  const header = request.headers.get('Authorization') || ''
  if (!header.startsWith('Basic ')) return false
  let password = ''
  try {
    password = atob(header.slice(6)).split(':').slice(1).join(':')
  } catch {
    return false
  }
  const [a, b] = await Promise.all([sha256(password), sha256(env.STATS_PASSWORD)])
  return crypto.subtle.timingSafeEqual(a, b)
}

async function stats(request, env) {
  // Slow down password guessing: a few tries a minute per IP.
  if (await overLimit(env.STATS_LIMIT, clientIp(request))) return new Response('Too many tries. Wait a minute.', { status: 429 })
  if (!(await authorized(request, env))) {
    return new Response('Password required.', { status: 401, headers: { 'WWW-Authenticate': 'Basic realm="Tour of Python stats"' } })
  }
  const params = new URL(request.url).searchParams
  const days = Math.min(400, Math.max(1, Number(params.get('days')) || 30))
  const theme = THEMES.includes(params.get('theme')) ? params.get('theme') : 'system'
  const dayOf = (back) => new Date(Date.now() - back * 86_400_000).toISOString().slice(0, 10)
  const since = dayOf(days - 1)
  // The same number of days just before, for "vs the days before". Skipped when
  // that reaches past the ~13 months kept, where it would read as a drop.
  const before = days * 2 <= 400 ? dayOf(days * 2 - 1) : null
  // The prior-days total follows the filters, so the change compares like with like.
  const filters = parseFilters(params)
  let prevSql = "SELECT COALESCE(SUM(n), 0) AS n FROM counts WHERE kind = 'visit' AND day >= ? AND day < ?"
  const prevArgs = [before ?? since, since]
  if (filters.source) {
    prevSql += ' AND ref = ?'
    prevArgs.push(refOf(filters.source))
  }
  if (filters.device) {
    prevSql += ' AND device = ?'
    prevArgs.push(deviceOf(filters.device))
  }
  // At least the last week, for the "Recent sources" table.
  const from = [since, dayOf(RECENT_DAYS - 1)].sort()[0]
  // Each visible tab pings once a minute, so the last full minute's total is
  // about the number of tabs open now. The current minute is still filling.
  const [{ results }, live, prev] = await env.DB.batch([
    env.DB.prepare('SELECT day, kind, name, ref, device, n FROM counts WHERE day >= ?').bind(from),
    env.DB.prepare('SELECT n FROM live WHERE minute = ?').bind(minuteNow() - 1),
    env.DB.prepare(prevSql).bind(...prevArgs),
  ])
  const online = live.results[0]?.n ?? 0
  const previous = before ? prev.results[0]?.n ?? 0 : null
  return new Response(statsPage(results, days, undefined, online, previous, theme, filters), {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'",
      'X-Robots-Tag': 'noindex',
    },
  })
}

export default {
  async fetch(request, env) {
    const { pathname } = new URL(request.url)
    if (pathname === '/e' && (request.method === 'POST' || request.method === 'OPTIONS')) return collect(request, env)
    if (pathname === '/stats' && request.method === 'GET') return stats(request, env)
    return new Response('Not found', { status: 404 })
  },

  // Every 5 minutes: drop per-minute totals older than 10 minutes.
  // Once a day: keep about 13 months of counts.
  async scheduled(event, env) {
    if (event.cron === '*/5 * * * *') {
      await env.DB.prepare('DELETE FROM live WHERE minute < ?').bind(minuteNow() - 10).run()
      return
    }
    await env.DB.prepare("DELETE FROM counts WHERE day < date('now', '-400 days')").run()
  },
}
