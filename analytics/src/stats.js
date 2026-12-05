// The /stats page. Server-rendered HTML and SVG with no script (the page's CSP
// allows inline styles only), so hover details use native SVG <title> and
// title attributes. Colors follow the dataviz reference palette: one blue for
// single-series marks, the first three categorical slots for parts of a whole,
// status colors only for health, always with an icon and a word.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const fmt = (n) => n.toLocaleString('en-US')
const compact = (n) => (n >= 10_000 ? `${(n / 1000).toFixed(n >= 100_000 ? 0 : 1).replace(/\.0$/, '')}K` : fmt(n))

function sum(rows, key) {
  const totals = new Map()
  for (const r of rows) totals.set(key(r), (totals.get(key(r)) || 0) + r.n)
  return totals
}

// Range labels in their natural order, not alphabetical.
const ORDER = ['ready', 'failed', '1', '2-3', '4-10', '11-plus', 'under-5s', '5-15s', '15-30s', 'over-30s', 'under-10s', '10-60s', '1-5m', '5-30m', 'over-30m', 'new', 'returning']
const LABELS = {
  '1': '1 page', '2-3': '2–3 pages', '4-10': '4–10 pages', '11-plus': '11+ pages',
  'under-5s': 'Under 5 s', '5-15s': '5–15 s', '15-30s': '15–30 s', 'over-30s': 'Over 30 s',
  'under-10s': 'Under 10 s', '10-60s': '10–60 s', '1-5m': '1–5 min', '5-30m': '5–30 min', 'over-30m': 'Over 30 min',
  network: 'Download blocked or dropped', memory: 'Out of memory', unsupported: 'Browser too old', other: 'Other', ready: 'Worked', failed: 'Failed again',
  new: 'New', returning: 'Returning', desktop: 'Desktop', mobile: 'Mobile', tablet: 'Tablet', unknown: 'Unknown',
}
const label = (k) => LABELS[k] ?? k
// A path or id that may wrap, but only after a slash, never mid-word.
const breakable = (path) => String(path).split('/').map((part) => `<span class="nw">${esc(part)}</span>`).join('/<wbr>')
const byOrder = (m) => [...m].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]))
const byCount = (m) => [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
const byName = (m) => [...m].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'en', { numeric: true }))
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '–')

/** Splits "lesson-solved/01-welcome/01-hello" into ["lesson-solved", "01-welcome/01-hello"]. */
function split(name) {
  const i = name.indexOf('/')
  return i < 0 ? [name, ''] : [name.slice(0, i), name.slice(i + 1)]
}

const empty = '<p class="empty">Nothing yet.</p>'

function sourceName(ref) {
  if (!ref) return 'Direct or unknown'
  if (ref === 'self') return 'From this site (reload or new tab)'
  if (ref.startsWith('tag:')) return `${ref.slice(4)} (tagged link)`
  return ref.replace(/^https?:\/\//, '')
}

function section(title, note, body, cls = '') {
  return `<section class="card ${cls}"><h3>${esc(title)}</h3>${note ? `<p class="note">${esc(note)}</p>` : ''}${body}</section>`
}

// A collapsible group: native <details>, so it works with no script and from
// the keyboard. Open by default, so nothing is hidden on first load.
function group(title, body, open = true) {
  return `<details class="group"${open ? ' open' : ''}><summary><h2>${esc(title)}</h2></summary>${body}</details>`
}

// One cell of the key-figures strip. `sub` is HTML the caller has escaped.
function kpi(name, value, sub = '') {
  return `<div class="kpi"><div class="label">${esc(name)}</div><div class="value">${esc(value)}</div>${sub ? `<div class="sub">${sub}</div>` : ''}</div>`
}

// Health: a status color never alone, always with an icon and a word. It turns
// red only above `limit`, a share of `total`, so one error in thousands of
// visits isn't an alarm. The count shows either way.
function health(name, count, total, limit, okWord = 'None') {
  const bad = total ? count / total > limit : count > 0
  const icon = bad
    ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1z" fill="var(--critical)"/><path d="M8 6v3.5M8 11.5v.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="var(--good)"/><path d="m4.8 8.2 2.2 2.2 4.2-4.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const value = count ? `${fmt(count)}${total ? ` <span class="of">of ${fmt(total)}</span>` : ''}` : okWord
  const state = bad ? `above ${Math.round(limit * 100)}%` : 'within normal range'
  return `<div class="health" title="${esc(`${name}: ${state}`)}"><span class="icon">${icon}</span><span class="hname">${esc(name)}</span><span class="hvalue">${value}</span></div>`
}

// Ranked list: a tinted bar behind each label, then the value and its share.
// The label gets the row's full width, so long paths don't get cut off.
function bars(entries, { limit = 12, total: whole, mono = false, fmtName = mono ? breakable : (k) => esc(k), titleName = (k) => k } = {}) {
  if (!entries.length) return empty
  const shown = entries.slice(0, limit)
  const max = Math.max(1, ...shown.map((e) => e[1]))
  const all = whole ?? entries.reduce((n, e) => n + e[1], 0)
  const rows = shown
    .map(([k, n]) => {
      const w = Math.max(1.5, (n / max) * 100).toFixed(1)
      return `<li title="${esc(`${titleName(k)}: ${fmt(n)} (${pct(n, all)})`)}"><span class="bname${mono ? ' mono' : ''}"><span class="fill" style="width:${w}%"></span><span class="btext">${fmtName(k)}</span></span><span class="bval">${fmt(n)}</span><span class="bpct">${pct(n, all)}</span></li>`
    })
    .join('')
  const more = entries.length > limit ? `<p class="note more">and ${fmt(entries.length - limit)} more</p>` : ''
  return `<ul class="bars">${rows}</ul>${more}`
}

// Parts of a whole: a tall segmented bar with its share printed inside, and a
// legend in block order. Categorical slots 1–3 (validated as a set).
function segmented(entries) {
  const parts = entries.filter(([, n]) => n > 0)
  const all = parts.reduce((n, e) => n + e[1], 0)
  if (!all) return empty
  const blocks = parts
    .map(([k, n], i) => {
      return `<span class="seg s${Math.min(i, 3) + 1}" style="flex:${n}" title="${esc(`${label(k)}: ${fmt(n)} (${pct(n, all)})`)}"></span>`
    })
    .join('')
  const legend = parts
    .map(([k, n], i) => `<li><span class="key s${Math.min(i, 3) + 1}"></span>${esc(label(k))} <span class="lval">${fmt(n)} · ${pct(n, all)}</span></li>`)
    .join('')
  return `<div class="segbar" role="img" aria-label="${esc(parts.map(([k, n]) => `${label(k)} ${pct(n, all)}`).join(', '))}">${blocks}</div><ul class="legend">${legend}</ul>`
}

// Visits per day: columns from one baseline, clean ticks, hairline grid. Drawn
// at the width it shows at, so its labels stay readable: wide, or for phones.
function dailyChart(series, W = 1080, cls = '') {
  const H = 220
  const pad = { l: 36, r: 8, t: 14, b: 24 }
  const max = Math.max(...series.map((d) => d.n), 0)
  const step = max <= 5 ? 1 : max <= 10 ? 2 : max <= 25 ? 5 : max <= 50 ? 10 : 10 ** Math.floor(Math.log10(max / 2)) * (max / 10 ** Math.floor(Math.log10(max)) > 5 ? 5 : 2)
  const top = Math.max(step, Math.ceil(max / step) * step)
  const ticks = []
  for (let v = 0; v <= top; v += step) ticks.push(v)
  const iw = W - pad.l - pad.r
  const ih = H - pad.t - pad.b
  const slot = iw / series.length
  const bw = Math.min(24, Math.max(2, slot - 2))
  const y = (v) => pad.t + ih - (v / top) * ih
  const grid = ticks
    .map((v) => `<line x1="${pad.l}" x2="${W - pad.r}" y1="${y(v).toFixed(1)}" y2="${y(v).toFixed(1)}" class="${v ? 'grid' : 'base'}"/><text x="${pad.l - 8}" y="${(y(v) + 4).toFixed(1)}" class="tick" text-anchor="end">${compact(v)}</text>`)
    .join('')
  const peak = series.reduce((a, d) => (d.n > a.n ? d : a), series[0])
  const cols = series
    .map((d, i) => {
      const x = pad.l + i * slot + (slot - bw) / 2
      const h = (d.n / top) * ih
      const r = Math.min(4, bw / 2, h)
      const yTop = pad.t + ih - h
      // Rounded at the data end, square at the baseline.
      const path = h > 0
        ? `M${x.toFixed(1)},${(pad.t + ih).toFixed(1)}V${(yTop + r).toFixed(1)}Q${x.toFixed(1)},${yTop.toFixed(1)} ${(x + r).toFixed(1)},${yTop.toFixed(1)}H${(x + bw - r).toFixed(1)}Q${(x + bw).toFixed(1)},${yTop.toFixed(1)} ${(x + bw).toFixed(1)},${(yTop + r).toFixed(1)}V${(pad.t + ih).toFixed(1)}Z`
        : ''
      // The hit target is the whole slot, taller than the mark.
      const last = i === series.length - 1
      return `<g class="col"><title>${esc(d.day)}: ${fmt(d.n)} visit${d.n === 1 ? '' : 's'}${last ? ' so far today' : ''}</title><rect x="${(pad.l + i * slot).toFixed(1)}" y="${pad.t}" width="${slot.toFixed(1)}" height="${ih}" class="hit"/>${path ? `<path d="${path}" class="mark${last ? ' today' : ''}"/>` : ''}</g>`
    })
    .join('')
  // Label only the peak, and a few dates on the axis, ending at today.
  const px = pad.l + series.indexOf(peak) * slot + slot / 2
  const peakLabel = peak.n > 0 ? `<text x="${px.toFixed(1)}" y="${(y(peak.n) - 5).toFixed(1)}" class="peak" text-anchor="middle">${fmt(peak.n)}</text>` : ''
  const short = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const marks = [...new Set([0, 0.25, 0.5, 0.75].map((f) => Math.round(f * (series.length - 1))))].filter((i) => i < series.length - 1)
  const axis = marks
    .map((i) => `<text x="${(i ? pad.l + i * slot + slot / 2 : pad.l).toFixed(1)}" y="${H - 6}" class="tick"${i ? ' text-anchor="middle"' : ''}>${short(series[i].day)}</text>`)
    .join('') + `<text x="${W - pad.r}" y="${H - 6}" class="tick" text-anchor="end">Today</text>`
  return `<svg viewBox="0 0 ${W} ${H}" class="chart ${cls}" role="img" aria-label="Visits per day, ${esc(series[0].day)} to ${esc(series.at(-1).day)}, peak ${fmt(peak.n)}">${grid}${cols}${peakLabel}${axis}</svg>`
}

function grid(head, rows) {
  if (!rows.length) return empty
  return `<div class="tablewrap"><table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
const row = (cells) => `<tr>${cells.map((c, i) => (i ? `<td class="n">${typeof c === 'number' ? fmt(c) : esc(c)}</td>` : `<td>${breakable(c)}</td>`)).join('')}</tr>`

// Dark tokens, used both when the device prefers dark and when Dark is picked.
const DARK = `color-scheme:dark;
--page:#0d0d0d;--surface:#1a1a19;--ink:#f0efec;--ink-2:#c3c2b7;--muted:#898781;--grid:#2c2c2a;--base:#383835;--ring:rgba(255,255,255,.10);
--series:#3987e5;--track:#2c2c2a;--s1:#3987e5;--s2:#d95926;--s3:#199e70;--s4:#c98500;--good-ink:#2fbf2f;--critical-ink:#f07070`

export const THEMES = ['system', 'light', 'dark']
export const DEVICES = ['desktop', 'mobile', 'tablet', 'unknown']
export const SORTS = ['today', 'yesterday', 'week', 'source']
// Days the "Recent sources" table needs, whatever range is picked.
export const RECENT_DAYS = 7

/**
 * The page's filters and sort from the query string (URLSearchParams or a
 * plain object). Anything unexpected falls back to no filter.
 * source is a stored ref, or "direct" for an empty one.
 */
export function parseFilters(params = {}) {
  const get = (k) => (typeof params.get === 'function' ? params.get(k) : params[k]) ?? ''
  const source = String(get('source')).slice(0, 120)
  const device = DEVICES.includes(get('device')) ? get('device') : ''
  const sort = SORTS.includes(get('sort')) ? get('sort') : 'today'
  return { source, device, sort }
}
/** The stored ref and device a filter matches. */
export const refOf = (source) => (source === 'direct' ? '' : source)
export const deviceOf = (device) => (device === 'unknown' ? '' : device)

export function statsPage(rows, days, today = new Date().toISOString().slice(0, 10), online = null, previous = null, theme = 'system', filters = {}) {
  if (!THEMES.includes(theme)) theme = 'system'
  const { source, device, sort } = parseFilters(filters)
  const filtered = Boolean(source || device)
  const dayBack = (n) => new Date(Date.parse(`${today}T00:00:00Z`) - n * 86_400_000).toISOString().slice(0, 10)
  const matches = (r) => (!source || r.ref === refOf(source)) && (!device || r.device === deviceOf(device))
  // Rows may reach back further than the range, for the recent table.
  const recentVisits = rows.filter((r) => r.kind === 'visit' && r.day >= dayBack(RECENT_DAYS - 1) && matches(r))
  rows = rows.filter((r) => r.day >= dayBack(days - 1))
  // Every source in the range, for the filter menu, whatever is filtered.
  const sourceOptions = byCount(sum(rows.filter((r) => r.kind === 'visit'), (r) => r.ref)).map(([ref]) => ref || 'direct')
  if (source && !sourceOptions.includes(source)) sourceOptions.push(source)
  const visits = rows.filter((r) => r.kind === 'visit' && matches(r))
  const pages = rows.filter((r) => r.kind !== 'event') // a visit is also a page view
  const events = rows.filter((r) => r.kind === 'event').map((r) => ({ ...r, event: split(r.name)[0], detail: split(r.name)[1] }))
  const ev = (name) => events.filter((e) => e.event === name)
  const total = (list) => list.reduce((n, r) => n + r.n, 0)

  // visit-end/<pages>/<time>, plus the older separate events.
  const ends = ev('visit-end').map((e) => ({ ...e, pages: e.detail.split('/')[0], time: e.detail.split('/')[1] || '' }))
  const visitPages = sum([...ends, ...ev('visit-pages').map((e) => ({ ...e, pages: e.detail }))], (r) => r.pages)
  const visitTime = sum([...ends, ...ev('visit-time').map((e) => ({ ...e, time: e.detail }))], (r) => r.time)
  const visitors = sum(ev('visitor'), (r) => r.detail)
  const knownVisitors = total(ev('visitor'))

  // Views of each page, so solves can be read against how many tried.
  const views = sum(pages, (r) => r.name)

  // Each lesson: views, solved, failed checks and solutions shown, by chapter.
  // A lesson with views but no events still shows, so a drop to zero is seen.
  const lessons = new Map()
  const lessonBump = (id, col, n) => {
    const r = lessons.get(id) || { views: 0, solved: 0, failed: 0, solutions: 0 }
    r[col] += n
    lessons.set(id, r)
  }
  const isLesson = (id) => /^\d/.test(id)
  for (const e of ev('lesson-solved')) lessonBump(e.detail, 'solved', e.n)
  for (const e of ev('check-failed')) if (isLesson(e.detail)) lessonBump(e.detail, 'failed', e.n)
  for (const e of ev('solution-shown')) if (isLesson(e.detail)) lessonBump(e.detail, 'solutions', e.n)
  for (const [path, n] of views) if (/^\/tour\/\d[^/]*\/[^/]+$/.test(path)) lessonBump(path.slice(6), 'views', n)
  const lessonIds = [...lessons.keys()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const chapters = new Map()
  for (const id of lessonIds) {
    const ch = id.split('/')[0]
    const c = chapters.get(ch) || { views: 0, solved: 0, failed: 0, solutions: 0, lessons: 0 }
    const l = lessons.get(id)
    c.views += l.views
    c.solved += l.solved
    c.failed += l.failed
    c.solutions += l.solutions
    c.lessons++
    chapters.set(ch, c)
  }

  // Each challenge: solved, failed checks, hints and solutions side by side.
  const challengeIds = new Map()
  const bump = (id, col, n) => {
    const r = challengeIds.get(id) || { views: 0, solved: 0, failed: 0, hints: 0, solutions: 0 }
    r[col] += n
    challengeIds.set(id, r)
  }
  for (const e of ev('challenge-solved')) bump(e.detail, 'solved', e.n)
  for (const e of ev('check-failed')) if (!isLesson(e.detail)) bump(e.detail, 'failed', e.n)
  for (const e of ev('hint-shown')) bump(e.detail.replace(/\/\d+$/, ''), 'hints', e.n)
  for (const e of ev('solution-shown')) if (e.detail.includes('/') && !isLesson(e.detail)) bump(e.detail, 'solutions', e.n)
  for (const [path, n] of views) if (/^\/challenges\/[^/]+\/[^/]+$/.test(path)) bump(path.slice(12), 'views', n)
  // Solved against views: views repeat across visits, so this is a rough guide.
  const rate = (solved, seen) => (seen ? pct(Math.min(solved, seen), seen) : '–')
  const challengeRows = [...challengeIds]
    .sort((a, b) => b[1].views - a[1].views || b[1].solved - a[1].solved || a[0].localeCompare(b[0]))
    .map(([id, c]) => row([id, c.views, c.solved, rate(c.solved, c.views), c.failed, c.hints, c.solutions]))

  // Lessons that need work: the most failed checks per solve, among lessons
  // enough people tried for the number to mean something.
  const needsWork = lessonIds
    .map((id) => [id, lessons.get(id)])
    .filter(([, l]) => l.views >= 20 && l.failed > 0)
    .map(([id, l]) => [id, l, l.failed / Math.max(1, l.solved)])
    .sort((a, b) => b[2] - a[2] || b[1].views - a[1].views)
    .slice(0, 6)
    .map(([id, l, perSolve]) => row([id, l.views, rate(l.solved, l.views), perSolve.toFixed(1)]))

  const ready = total(ev('python-ready'))
  const failed = total(ev('python-failed'))

  // Every day in the range, including days with no visits.
  const perDay = sum(visits, (r) => r.day)
  const series = []
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.parse(`${today}T00:00:00Z`) - i * 86_400_000).toISOString().slice(0, 10)
    series.push({ day, n: perDay.get(day) || 0 })
  }
  const totalVisits = total(visits)
  // Change from the same number of days before: an arrow, a sign and a word,
  // never color alone.
  let change = ''
  if (previous !== null) {
    const diff = previous ? Math.round(((totalVisits - previous) / previous) * 100) : null
    if (diff === null) change = `<span class="vs">None in prior ${days} days</span>`
    else {
      const dir = diff > 0 ? 'up' : diff < 0 ? 'down' : 'flat'
      const arrow = dir === 'flat' ? '' : `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="${dir === 'up' ? 'M5 1.5 9 7.5H1z' : 'M5 8.5 1 2.5h8z'}"/></svg>`
      change = `<span class="delta ${dir}" title="${fmt(previous)} visits in the ${days} days before">${arrow}${diff > 0 ? '+' : diff < 0 ? '−' : '±'}${Math.abs(diff)}%</span> <span class="vs">vs prior ${days} days</span>`
    }
  }
  const dailyTable = series
    .slice()
    .reverse()
    .filter((d) => d.n)
    .map((d) => row([d.day, d.n]))

  // Both choices live in the link, so changing one keeps the other. No script
  // and no cookie: a bookmark keeps the theme. System is the default.
  // Filters and sort live there too, so every link keeps them.
  const state = { days, theme, source, device, sort }
  const link = (change = {}) => {
    const s = { ...state, ...change }
    const q = [`days=${s.days}`]
    if (s.theme !== 'system') q.push(`theme=${s.theme}`)
    if (s.source) q.push(`source=${encodeURIComponent(s.source)}`)
    if (s.device) q.push(`device=${s.device}`)
    if (s.sort !== 'today') q.push(`sort=${s.sort}`)
    return esc(`?${q.join('&')}`)
  }
  const themes = THEMES
    .map((t) => {
      const name = t[0].toUpperCase() + t.slice(1)
      return t === theme ? `<a aria-current="page">${name}</a>` : `<a href="${link({ theme: t })}">${name}</a>`
    })
    .join('')
  const range = [7, 30, 90, 365]
    .map((d) => (d === days ? `<a aria-current="page">${d} days</a>` : `<a href="${link({ days: d })}">${d} days</a>`))
    .join('')
  const sourceLink = (ref) => `<a class="flt" href="${link({ source: ref || 'direct' })}" title="Show only visits from here">${esc(sourceName(ref))}</a>`

  // A plain GET form: no script needed, and the page's CSP allows it.
  const option = (value, text, current) => `<option value="${esc(value)}"${value === current ? ' selected' : ''}>${esc(text)}</option>`
  const hidden = (name, value) => `<input type="hidden" name="${name}" value="${esc(value)}">`
  const filterForm = `<form class="filters" method="get" aria-label="Filters">${hidden('days', days)}${theme === 'system' ? '' : hidden('theme', theme)}${sort === 'today' ? '' : hidden('sort', sort)}
<label>Source <select name="source">${option('', 'All sources', source)}${sourceOptions.map((s) => option(s, sourceName(refOf(s)), source)).join('')}</select></label>
<label>Device <select name="device">${option('', 'All devices', device)}${DEVICES.map((d) => option(d, label(d), device)).join('')}</select></label>
<button type="submit">Apply</button>
${filtered ? `<a class="clear" href="${link({ source: '', device: '' })}">Clear filters</a>` : ''}</form>`
  const filterNote = filtered
    ? `<p class="filtered">Showing visits from <strong>${esc(source ? sourceName(refOf(source)) : 'all sources')}</strong> on <strong>${esc(device ? label(device) : 'all devices')}</strong>. Page views, events and online now aren't tied to a source or device, so they're hidden while filtering.</p>`
    : ''

  // Recent sources: today, yesterday and the last 7 days, sortable by column.
  const yesterday = dayBack(1)
  const recent = new Map()
  for (const r of recentVisits) {
    const s = recent.get(r.ref) || { today: 0, yesterday: 0, week: 0 }
    if (r.day === today) s.today += r.n
    if (r.day === yesterday) s.yesterday += r.n
    s.week += r.n
    recent.set(r.ref, s)
  }
  const byNameOf = (a, b) => sourceName(a[0]).localeCompare(sourceName(b[0]))
  const order = {
    today: (a, b) => b[1].today - a[1].today || b[1].yesterday - a[1].yesterday || b[1].week - a[1].week,
    yesterday: (a, b) => b[1].yesterday - a[1].yesterday || b[1].today - a[1].today || b[1].week - a[1].week,
    week: (a, b) => b[1].week - a[1].week || b[1].today - a[1].today,
    source: () => 0,
  }
  const recentSorted = [...recent].sort((a, b) => order[sort](a, b) || byNameOf(a, b))
  const sortHead = (key, text, numeric = true) => {
    const on = sort === key
    const arrow = on ? (numeric ? ' ↓' : ' ↑') : ''
    return `<th${numeric ? ' class="n"' : ''}${on ? ` aria-sort="${numeric ? 'descending' : 'ascending'}"` : ''}><a class="sort" href="${link({ sort: key })}">${esc(text)}${arrow}</a></th>`
  }
  const recentTable = recentSorted.length
    ? `<div class="tablewrap"><table><thead><tr>${sortHead('source', 'Source', false)}${sortHead('today', 'Today')}${sortHead('yesterday', 'Yesterday')}${sortHead('week', `Last ${RECENT_DAYS} days`)}</tr></thead><tbody>${recentSorted
      .map(([ref, s]) => `<tr><td class="src">${sourceLink(ref)}</td><td class="n">${fmt(s.today)}</td><td class="n">${fmt(s.yesterday)}</td><td class="n">${fmt(s.week)}</td></tr>`)
      .join('')}</tbody></table></div>`
    : empty

  return `<!doctype html><html lang="en"${theme === 'system' ? '' : ` data-theme="${theme}"`}><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Usage stats</title><style>
:root{color-scheme:light;
--page:#f9f9f7;--surface:#fcfcfb;--ink:#0b0b0b;--ink-2:#52514e;--muted:#6f6e69;--grid:#e1e0d9;--base:#c3c2b7;--ring:rgba(11,11,11,.10);
--series:#2a78d6;--track:#e1e0d9;--s1:#2a78d6;--s2:#eb6834;--s3:#1baf7a;--s4:#eda100;--good:#0ca30c;--critical:#d03b3b;--good-ink:#006300;--critical-ink:#b42323}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${DARK}}}
:root[data-theme="dark"]{${DARK}}
*{box-sizing:border-box}
body{margin:0;background:var(--page);color:var(--ink);font:14px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;-webkit-font-smoothing:antialiased}
main{max-width:1120px;margin:0 auto;padding:28px 16px 72px}
header{display:flex;flex-wrap:wrap;align-items:flex-end;justify-content:space-between;gap:12px 24px;margin-bottom:20px}
h1{font-size:20px;font-weight:600;margin:0;letter-spacing:-.01em}
.lede{color:var(--ink-2);margin:2px 0 0;font-size:13px}
.range{display:inline-flex;padding:3px;border-radius:9px;background:var(--surface);box-shadow:inset 0 0 0 1px var(--ring)}
.range a{padding:5px 11px;border-radius:6px;color:var(--ink-2);text-decoration:none;font-size:13px;white-space:nowrap}
.range a:hover{color:var(--ink)}
.range a[aria-current]{background:var(--page);color:var(--ink);font-weight:600;box-shadow:0 0 0 1px var(--ring)}
.range a:focus-visible{outline:2px solid var(--series);outline-offset:1px}
.controls{display:flex;flex-wrap:wrap;gap:8px}
h2{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:36px 0 10px}
h3{font-size:14px;font-weight:600;margin:0 0 2px}
.group{margin:0}.group>summary{list-style:none;cursor:pointer;display:flex;align-items:center;gap:8px;margin:36px 0 10px;border-radius:6px;width:max-content;max-width:100%}
.group>summary h2{margin:0}.group>summary::-webkit-details-marker,.fold>summary::-webkit-details-marker{display:none}
.group>summary::before,.fold>summary::before{content:"";width:6px;height:6px;border-right:1.5px solid var(--muted);border-bottom:1.5px solid var(--muted);transform:rotate(-45deg);transition:transform .15s ease-out;flex:none;margin:0 2px}
.group[open]>summary::before,.fold[open]>summary::before{transform:rotate(45deg) translate(-1px,-1px)}
.group>summary:hover h2,.group>summary:hover::before{color:var(--ink-2);border-color:var(--ink-2)}
summary:focus-visible{outline:2px solid var(--series);outline-offset:3px}
.fold{margin-top:12px}.fold>summary{list-style:none;cursor:pointer;display:flex;align-items:baseline;gap:8px;border-radius:6px}
.fold>summary::before{align-self:center}.fold>summary h3{margin:0}.fold .count{color:var(--ink-2);font-size:12.5px}
.fold[open]>summary{margin-bottom:6px}
@media (prefers-reduced-motion:reduce){.group>summary::before,.fold>summary::before{transition:none}}
.note{color:var(--ink-2);font-size:12.5px;margin:0 0 12px}
.card{background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:16px 18px;min-width:0}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:12px}
.audience{grid-template-columns:repeat(2,minmax(0,1fr));align-items:start}
.audience .src{grid-column:1}.audience .dev{grid-column:1}.audience .pages{grid-column:2;grid-row:1 / span 2}
.overview{padding:0;overflow:hidden}
.kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:1px;background:var(--grid);border-bottom:1px solid var(--grid)}
.kpi{background:var(--surface);padding:14px 18px 16px}
.kpi .label{color:var(--ink-2);font-size:12.5px}
.kpi .value{font-size:26px;font-weight:600;letter-spacing:-.015em;line-height:1.2;margin-top:4px;font-variant-numeric:tabular-nums}
.kpi .sub{font-size:12px;margin-top:4px;color:var(--muted);font-variant-numeric:tabular-nums}
.kpi:first-child .value{font-size:32px}
.delta{display:inline-flex;align-items:center;gap:3px;font-weight:600}.delta svg{width:9px;height:9px;fill:currentColor}
.delta.up{color:var(--good-ink)}.delta.down{color:var(--critical-ink)}.delta.flat{color:var(--ink-2)}
.chartpane{padding:16px 18px}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.stack{margin-top:12px}
.chart.narrow{display:none}@media (max-width:640px){.chart.wide{display:none}.chart.narrow{display:block}}
.chart{width:100%;height:auto;display:block;margin-top:8px}
.chart .grid{stroke:var(--grid);stroke-width:1}.chart .base{stroke:var(--base);stroke-width:1}
.chart .tick{fill:var(--muted);font-size:11px;font-variant-numeric:tabular-nums}
.chart .peak{fill:var(--ink-2);font-size:11px;font-weight:600}
.chart .mark{fill:var(--series)}.chart .mark.today{fill-opacity:.45}.chart .hit{fill:transparent}.chart .col:hover .mark{opacity:.8}.chart .col:hover .hit{fill:var(--grid);fill-opacity:.45}
.table-toggle{margin-top:10px}.table-toggle>summary{cursor:pointer;color:var(--ink-2);font-size:12.5px;width:max-content;border-radius:4px}
.healthrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.health{display:flex;align-items:center;gap:10px;background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:12px 14px}
.health .icon svg{width:16px;height:16px;display:block}
.health .hname{color:var(--ink-2);font-size:13px;flex:1}
.health .hvalue{font-weight:600}.health .of{color:var(--muted);font-weight:400;font-size:12px}
.bars{list-style:none;margin:4px 0 0;padding:0;display:grid;gap:3px}
.bars li{display:grid;grid-template-columns:minmax(0,1fr) auto 3.2em;align-items:center;gap:12px;font-size:13px}
.bname{position:relative;display:block;padding:5px 8px;border-radius:5px;min-width:0}
.bname .fill{position:absolute;inset:0 auto 0 0;border-radius:5px;background:color-mix(in srgb,var(--series) 16%,transparent)}
.btext{position:relative;display:block;overflow:hidden;text-overflow:ellipsis}
.bars li:hover .fill{background:color-mix(in srgb,var(--series) 26%,transparent)}
.bname .btext{white-space:nowrap}.bname.mono .btext{white-space:normal}.nw{white-space:nowrap}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px}
.bval{font-variant-numeric:tabular-nums;text-align:right;font-weight:600}
.bpct{font-variant-numeric:tabular-nums;text-align:right;color:var(--muted);font-size:12px}
.more{margin:8px 0 0}
.segbar{display:flex;gap:2px;height:14px;margin-top:8px}
.seg{border-radius:4px;min-width:4px}
.s1{background:var(--s1)}.s2{background:var(--s2)}.s3{background:var(--s3)}.s4{background:var(--s4)}
.legend{list-style:none;margin:10px 0 0;padding:0;display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px}
.legend li{display:flex;align-items:center;gap:6px}.key{width:10px;height:10px;border-radius:3px;display:inline-block}
.lval{color:var(--muted);font-variant-numeric:tabular-nums}
.tablewrap{overflow-x:auto;margin:0 -4px}
table{width:100%;border-collapse:collapse;font-size:13px}
th,td{text-align:left;padding:7px 4px;border-bottom:1px solid var(--grid)}
th{color:var(--muted);font-weight:500;font-size:12px;white-space:nowrap}
table{min-width:420px}
td:first-child{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;white-space:nowrap}
.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;width:1%;padding-left:14px}
tbody tr:last-child td{border-bottom:0}
.empty{color:var(--muted);font-size:13px;margin:6px 0 0}
.filters{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;margin:0 0 14px;font-size:13px;color:var(--ink-2)}
.filters label{display:flex;align-items:center;gap:6px}
.filters select,.filters button{font:inherit;color:var(--ink);background:var(--surface);border:0;border-radius:7px;padding:5px 9px;box-shadow:inset 0 0 0 1px var(--ring);max-width:260px}
.filters button{cursor:pointer;font-weight:600}.filters button:hover{background:var(--page)}
.filters select:focus-visible,.filters button:focus-visible,.filters a:focus-visible,a.flt:focus-visible,a.sort:focus-visible{outline:2px solid var(--series);outline-offset:1px}
.filters .clear{color:var(--ink-2)}
.filtered{margin:0 0 14px;padding:10px 14px;border-radius:10px;background:color-mix(in srgb,var(--series) 10%,transparent);font-size:13px;color:var(--ink-2)}
.filtered strong{color:var(--ink)}
a.flt{color:inherit;text-decoration:none}a.flt:hover{text-decoration:underline}
a.sort{color:inherit;text-decoration:none}a.sort:hover{color:var(--ink)}th[aria-sort]{color:var(--ink)}
.recent{margin-bottom:12px}td.src{font-family:inherit;font-size:13px}
footer{margin-top:40px;color:var(--muted);font-size:12px}
@media (max-width:640px){table{min-width:0}td:first-child{white-space:normal}th{white-space:normal}.n{padding-left:8px}.audience{grid-template-columns:1fr}.audience .pages{grid-column:1;grid-row:auto}.kpis{grid-template-columns:repeat(2,minmax(0,1fr))}.kpi{padding:12px 14px}.kpi:first-child .value{font-size:28px}.bars li{gap:8px}}
</style></head><body><main>
<header><div><h1>Tour of Python usage</h1><p class="lede">Daily totals, UTC. No visitor is identifiable.</p></div><div class="controls"><nav class="range" aria-label="Range">${range}</nav><nav class="range" aria-label="Theme">${themes}</nav></div></header>
${filterForm}
${filterNote}

<section class="card overview"><h2 class="sr">Overview, last ${days} days</h2>
<div class="kpis">
${kpi('Visits', fmt(totalVisits), change)}
${filtered ? '' : `${kpi('Page views', fmt(total(pages)), totalVisits ? `<span class="vs">${(total(pages) / totalVisits).toFixed(1)} per visit</span>` : '')}
${online === null ? '' : kpi('Online now', fmt(online), '<span class="vs">open tabs, last minute</span>')}
${kpi('Returning', pct(visitors.get('returning') || 0, knownVisitors), knownVisitors ? '<span class="vs">had saved progress</span>' : '')}
${kpi('Lessons solved', fmt(total(ev('lesson-solved'))))}
${kpi('Challenges solved', fmt(total(ev('challenge-solved'))))}`}
</div>
<div class="chartpane"><h3>Visits per day</h3>${totalVisits ? `${dailyChart(series, 1080, 'wide')}${dailyChart(series, 400, 'narrow')}` : empty}
${dailyTable.length ? `<details class="table-toggle"><summary>Show as table</summary>${grid(['Day', 'Visits'], dailyTable)}</details>` : ''}</div>
</section>

${filtered ? '' : group('Health', `<p class="note">Red above 2% of loads for Python, or 1% of visits for timeouts and page errors.</p><div class="healthrow">
${health('Python failed to load', failed, ready + failed, 0.02)}
${health('Run timeouts', total(ev('run-timeout')), totalVisits, 0.01)}
${health('Page errors', total(ev('page-error')), totalVisits, 0.01)}
</div>`)}

${group('Audience', `<div class="stack recent">${section('Recent sources', `Where visits came from today, yesterday and over the last ${RECENT_DAYS} days, whatever range is picked above. Click a column to sort by it, or a source to filter by it.`, recentTable)}</div>
<div class="cols audience">
${section('Where visits come from', 'Direct means no source was sent: a typed address, a bookmark, or an app. Add ?ref= to links you share (like ?ref=hn) to see them by name. Click one to filter by it.', bars(byCount(sum(visits, (r) => r.ref)), { fmtName: sourceLink, titleName: sourceName }), 'src')}
${filtered
    ? section('Landing pages', 'The first page of each visit.', bars(byCount(sum(visits, (r) => r.name)), { mono: true }), 'pages')
    : section('Top pages', '', bars(byCount(sum(pages, (r) => r.name)), { mono: true }), 'pages')}
<section class="card dev"><h3>Devices</h3>${segmented(byCount(sum(visits, (r) => r.device || 'unknown')))}</section>
</div>`)}

${filtered ? '' : group('Engagement', `<div class="cols">
${section('Pages per visit', 'Counted when the tab closes, so phones that drop background tabs are slightly undercounted.', bars(byOrder(visitPages), { fmtName: (k) => esc(label(k)) }))}
${section('Time per visit', '', bars(byOrder(visitTime), { fmtName: (k) => esc(label(k)) }))}
</div>`)}

${filtered ? '' : group('Learning', `<div class="cols">
${section('Lessons that need work', 'Most failed checks per solve, among lessons with at least 20 views.', grid(['Lesson', 'Views', 'Solved', 'Fails per solve'], needsWork))}
${section('Tour by chapter', 'Average per lesson, so long and short chapters compare fairly. A big drop between chapters means people stop there.', grid(['Chapter', 'Views', 'Solved', 'Failed checks', 'Solutions'], [...chapters].map(([ch, c]) => row([ch, Math.round(c.views / c.lessons), Math.round(c.solved / c.lessons), Math.round(c.failed / c.lessons), Math.round(c.solutions / c.lessons)]))))}
</div>
<div class="stack">${section('Challenges', 'Solved is a share of views. Views repeat across visits, so read it as a rough guide. Many failed checks, hints or solutions next to few solves means a challenge is too hard or unclear.', grid(['Challenge', 'Views', 'Solved', 'Solved %', 'Failed checks', 'Hints', 'Solutions'], challengeRows))}</div>
<details class="card fold"><summary><h3>Tour by lesson</h3><span class="count">${fmt(lessonIds.length)} lesson${lessonIds.length === 1 ? '' : 's'}</span></summary><p class="note">Solved is the first solve in each browser, shown as a share of views. Many failed checks or solutions next to few solves means a lesson needs work.</p>${grid(['Lesson', 'Views', 'Solved', 'Solved %', 'Failed checks', 'Solutions'], lessonIds.map((id) => { const l = lessons.get(id); return row([id, l.views, l.solved, rate(l.solved, l.views), l.failed, l.solutions]) }))}</details>`)}

${filtered ? '' : group('Performance', `<div class="cols">
${section('Python load time', '', bars(byOrder(sum(ev('python-ready'), (r) => r.detail)), { fmtName: (k) => esc(label(k)) }))}
${failed ? section('Why Python failed', 'From the error, roughly; the error text is not sent. Failures before this was added show as Unknown.', bars(byCount(sum(ev('python-failed'), (r) => r.detail || 'unknown')), { fmtName: (k) => esc(k === 'unknown' ? 'Unknown' : label(k)) })) : ''}
${ev('python-retried').length ? section('Try again after a failure', 'What happened when someone pressed Try again.', bars(byOrder(sum(ev('python-retried'), (r) => r.detail)), { fmtName: (k) => esc(label(k)) })) : ''}
${ev('page-error').length ? section('Page errors by area', 'Script errors on our pages. No error text is sent.', bars(byCount(sum(ev('page-error'), (r) => r.detail)), { mono: true })) : ''}
</div>`)}

<footer>Counts are kept about 13 months. Ranges, not exact values, for visit length.</footer>
</main></body></html>`
}
