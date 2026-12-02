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

function tile(name, value, sub = '') {
  return `<div class="tile"><div class="label">${esc(name)}</div><div class="value">${esc(value)}</div>${sub ? `<div class="sub">${esc(sub)}</div>` : ''}</div>`
}

// Health: a status color never alone, always with an icon and a word.
function health(name, count, total, okWord = 'None') {
  const bad = count > 0
  const icon = bad
    ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5 15 14H1z" fill="var(--critical)"/><path d="M8 6v3.5M8 11.5v.5" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>'
    : '<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7" fill="var(--good)"/><path d="m4.8 8.2 2.2 2.2 4.2-4.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  const value = bad ? `${fmt(count)}${total ? ` <span class="of">of ${fmt(total)}</span>` : ''}` : okWord
  return `<div class="health"><span class="icon">${icon}</span><span class="hname">${esc(name)}</span><span class="hvalue">${value}</span></div>`
}

// Ranked list: label, thin bar, value, share. Single series, so no legend.
function bars(entries, { limit = 12, total: whole, fmtName = (k) => esc(k), mono = false } = {}) {
  if (!entries.length) return empty
  const shown = entries.slice(0, limit)
  const max = Math.max(1, ...shown.map((e) => e[1]))
  const all = whole ?? entries.reduce((n, e) => n + e[1], 0)
  const rows = shown
    .map(([k, n]) => {
      const w = Math.max(1.5, (n / max) * 100).toFixed(1)
      return `<li title="${esc(`${k}: ${fmt(n)} (${pct(n, all)})`)}"><span class="bname${mono ? ' mono' : ''}">${fmtName(k)}</span><span class="track"><span class="fill" style="width:${w}%"></span></span><span class="bval">${fmt(n)}</span><span class="bpct">${pct(n, all)}</span></li>`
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
      const share = n / all
      const text = share >= 0.12 ? `<span>${pct(n, all)}</span>` : ''
      return `<span class="seg s${Math.min(i, 3) + 1}" style="flex:${n}" title="${esc(`${label(k)}: ${fmt(n)} (${pct(n, all)})`)}">${text}</span>`
    })
    .join('')
  const legend = parts
    .map(([k, n], i) => `<li><span class="key s${Math.min(i, 3) + 1}"></span>${esc(label(k))} <span class="lval">${fmt(n)} · ${pct(n, all)}</span></li>`)
    .join('')
  return `<div class="segbar" role="img" aria-label="${esc(parts.map(([k, n]) => `${label(k)} ${pct(n, all)}`).join(', '))}">${blocks}</div><ul class="legend">${legend}</ul>`
}

// Visits per day: columns from one baseline, clean ticks, hairline grid.
function dailyChart(series) {
  const W = 880
  const H = 200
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
      return `<g class="col"><title>${esc(d.day)}: ${fmt(d.n)} visit${d.n === 1 ? '' : 's'}</title><rect x="${(pad.l + i * slot).toFixed(1)}" y="${pad.t}" width="${slot.toFixed(1)}" height="${ih}" class="hit"/>${path ? `<path d="${path}" class="mark"/>` : ''}</g>`
    })
    .join('')
  // Label only the peak, and the first and last dates on the axis.
  const px = pad.l + series.indexOf(peak) * slot + slot / 2
  const peakLabel = peak.n > 0 ? `<text x="${px.toFixed(1)}" y="${(y(peak.n) - 5).toFixed(1)}" class="peak" text-anchor="middle">${fmt(peak.n)}</text>` : ''
  const short = (day) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })
  const axis = `<text x="${pad.l}" y="${H - 6}" class="tick">${short(series[0].day)}</text><text x="${W - pad.r}" y="${H - 6}" class="tick" text-anchor="end">${short(series.at(-1).day)}</text>`
  return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Visits per day, ${esc(series[0].day)} to ${esc(series.at(-1).day)}, peak ${fmt(peak.n)}">${grid}${cols}${peakLabel}${axis}</svg>`
}

function grid(head, rows) {
  if (!rows.length) return empty
  return `<div class="tablewrap"><table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`
}
const row = (cells) => `<tr>${cells.map((c, i) => (i ? `<td class="n">${fmt(c)}</td>` : `<td>${esc(c)}</td>`)).join('')}</tr>`

export function statsPage(rows, days, today = new Date().toISOString().slice(0, 10), online = null) {
  const visits = rows.filter((r) => r.kind === 'visit')
  const pages = rows.filter((r) => r.kind !== 'event') // a visit is also a page view
  const events = rows.filter((r) => r.kind === 'event').map((r) => ({ ...r, event: split(r.name)[0], detail: split(r.name)[1] }))
  const ev = (name) => events.filter((e) => e.event === name)
  const total = (list) => list.reduce((n, r) => n + r.n, 0)

  // visit-end/<pages>/<time>, plus the older separate events.
  const ends = ev('visit-end').map((e) => ({ ...e, pages: e.detail.split('/')[0], time: e.detail.split('/')[1] || '' }))
  const visitPages = sum([...ends, ...ev('visit-pages').map((e) => ({ ...e, pages: e.detail }))], (r) => r.pages)
  const visitTime = sum([...ends, ...ev('visit-time').map((e) => ({ ...e, time: e.detail }))], (r) => r.time)
  const endedVisits = [...visitPages.values()].reduce((a, b) => a + b, 0)
  const visitors = sum(ev('visitor'), (r) => r.detail)
  const knownVisitors = total(ev('visitor'))

  // Each lesson: solved, failed checks and solutions shown, grouped by chapter.
  const lessons = new Map()
  const lessonBump = (id, col, n) => {
    const r = lessons.get(id) || { solved: 0, failed: 0, solutions: 0 }
    r[col] += n
    lessons.set(id, r)
  }
  const isLesson = (id) => /^\d/.test(id)
  for (const e of ev('lesson-solved')) lessonBump(e.detail, 'solved', e.n)
  for (const e of ev('check-failed')) if (isLesson(e.detail)) lessonBump(e.detail, 'failed', e.n)
  for (const e of ev('solution-shown')) if (isLesson(e.detail)) lessonBump(e.detail, 'solutions', e.n)
  const lessonIds = [...lessons.keys()].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
  const chapters = new Map()
  for (const id of lessonIds) {
    const ch = id.split('/')[0]
    const c = chapters.get(ch) || { solved: 0, failed: 0, solutions: 0, lessons: 0 }
    const l = lessons.get(id)
    c.solved += l.solved
    c.failed += l.failed
    c.solutions += l.solutions
    c.lessons++
    chapters.set(ch, c)
  }

  // Each challenge: solved, failed checks, hints and solutions side by side.
  const challengeIds = new Map()
  const bump = (id, col, n) => {
    const r = challengeIds.get(id) || { solved: 0, failed: 0, hints: 0, solutions: 0 }
    r[col] += n
    challengeIds.set(id, r)
  }
  for (const e of ev('challenge-solved')) bump(e.detail, 'solved', e.n)
  for (const e of ev('check-failed')) if (!isLesson(e.detail)) bump(e.detail, 'failed', e.n)
  for (const e of ev('hint-shown')) bump(e.detail.replace(/\/\d+$/, ''), 'hints', e.n)
  for (const e of ev('solution-shown')) if (e.detail.includes('/') && !isLesson(e.detail)) bump(e.detail, 'solutions', e.n)
  const challengeRows = [...challengeIds]
    .sort((a, b) => b[1].solved - a[1].solved || a[0].localeCompare(b[0]))
    .map(([id, c]) => row([id, c.solved, c.failed, c.hints, c.solutions]))

  const ready = total(ev('python-ready'))
  const failed = total(ev('python-failed'))
  const special = new Set(['python-ready', 'python-failed', 'python-retried', 'run-timeout', 'lesson-solved', 'challenge-solved', 'hint-shown', 'solution-shown', 'visitor', 'visit-end', 'visit-pages', 'visit-time', 'check-failed', 'page-error'])
  const features = events.filter((e) => !special.has(e.event))

  // Every day in the range, including days with no visits.
  const perDay = sum(visits, (r) => r.day)
  const series = []
  for (let i = days - 1; i >= 0; i--) {
    const day = new Date(Date.parse(`${today}T00:00:00Z`) - i * 86_400_000).toISOString().slice(0, 10)
    series.push({ day, n: perDay.get(day) || 0 })
  }
  const totalVisits = total(visits)
  const topSource = byCount(sum(visits.filter((r) => r.ref && r.ref !== 'self'), (r) => sourceName(r.ref)))[0]
  const dailyTable = series
    .slice()
    .reverse()
    .filter((d) => d.n)
    .map((d) => row([d.day, d.n]))

  const range = [7, 30, 90, 365]
    .map((d) => (d === days ? `<a aria-current="page">${d} days</a>` : `<a href="?days=${d}">${d} days</a>`))
    .join('')

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Usage stats</title><style>
:root{color-scheme:light;
--page:#f9f9f7;--surface:#fcfcfb;--ink:#0b0b0b;--ink-2:#52514e;--muted:#898781;--grid:#e1e0d9;--base:#c3c2b7;--ring:rgba(11,11,11,.10);
--series:#2a78d6;--track:#e1e0d9;--s1:#2a78d6;--s2:#eb6834;--s3:#1baf7a;--s4:#eda100;--good:#0ca30c;--critical:#d03b3b;--good-ink:#006300}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;
--page:#0d0d0d;--surface:#1a1a19;--ink:#f0efec;--ink-2:#c3c2b7;--muted:#898781;--grid:#2c2c2a;--base:#383835;--ring:rgba(255,255,255,.10);
--series:#3987e5;--track:#2c2c2a;--s1:#3987e5;--s2:#d95926;--s3:#199e70;--s4:#c98500;--good-ink:#0ca30c}}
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
h2{font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);margin:36px 0 10px}
h3{font-size:14px;font-weight:600;margin:0 0 2px}
.note{color:var(--ink-2);font-size:12.5px;margin:0 0 12px}
.card{background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:16px 18px;min-width:0}
.cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:12px}
.hero{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:12px}
.herofig .label{color:var(--ink-2);font-size:13px}
.herofig .value{font-size:56px;line-height:1.05;font-weight:600;letter-spacing:-.02em;margin:6px 0 4px}
.herofig .sub{color:var(--ink-2);font-size:13px}
.herofig{display:flex;flex-direction:column;justify-content:space-between;gap:20px}
.topsrc{border-top:1px solid var(--grid);padding-top:14px}.topsrc .srcname{font-weight:600;margin-top:2px;overflow-wrap:anywhere}.topsrc .sub{color:var(--ink-2);font-size:12.5px}
h3.gap{margin-top:22px}
.chartwrap{overflow-x:auto}.chartwrap .chart{min-width:520px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-top:12px}
.tile{background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:12px 14px}
.tile .label{color:var(--ink-2);font-size:12.5px}
.tile .value{font-size:24px;font-weight:600;letter-spacing:-.01em;margin-top:2px}
.tile .sub{color:var(--muted);font-size:12px}
.chart{width:100%;height:auto;display:block;margin-top:8px}
.chart .grid{stroke:var(--grid);stroke-width:1}.chart .base{stroke:var(--base);stroke-width:1}
.chart .tick{fill:var(--muted);font-size:11px;font-variant-numeric:tabular-nums}
.chart .peak{fill:var(--ink-2);font-size:11px;font-weight:600}
.chart .mark{fill:var(--series)}.chart .hit{fill:transparent}.chart .col:hover .mark{opacity:.8}.chart .col:hover .hit{fill:var(--grid);fill-opacity:.45}
details{margin-top:10px}summary{cursor:pointer;color:var(--ink-2);font-size:12.5px}
.healthrow{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:12px}
.health{display:flex;align-items:center;gap:10px;background:var(--surface);border-radius:12px;box-shadow:0 0 0 1px var(--ring);padding:12px 14px}
.health .icon svg{width:16px;height:16px;display:block}
.health .hname{color:var(--ink-2);font-size:13px;flex:1}
.health .hvalue{font-weight:600}.health .of{color:var(--muted);font-weight:400;font-size:12px}
.bars{list-style:none;margin:0;padding:0;display:grid;gap:7px}
.bars li{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(60px,1fr) auto 3.2em;align-items:center;gap:10px;font-size:13px}
.bname{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px}
.track{height:8px;border-radius:4px;background:var(--track);overflow:hidden}
.fill{display:block;height:100%;border-radius:4px;background:var(--series)}
.bval{font-variant-numeric:tabular-nums;text-align:right;font-weight:600}
.bpct{font-variant-numeric:tabular-nums;text-align:right;color:var(--muted);font-size:12px}
.more{margin:8px 0 0}
.segbar{display:flex;gap:2px;height:28px;margin-top:6px}
.seg{border-radius:4px;display:flex;align-items:center;padding:0 8px;min-width:4px;font-size:12px;font-weight:600;color:#fff}
.s1{background:var(--s1)}.s2{background:var(--s2)}.s3{background:var(--s3)}.s4{background:var(--s4);color:#0b0b0b}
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
footer{margin-top:40px;color:var(--muted);font-size:12px}
@media (max-width:640px){.hero{grid-template-columns:1fr}.herofig .value{font-size:48px}.bars li{grid-template-columns:minmax(0,1fr) 70px auto 2.8em}}
</style></head><body><main>
<header><div><h1>Tour of Python usage</h1><p class="lede">Daily totals, UTC. No visitor is identifiable.</p></div><nav class="range" aria-label="Range">${range}</nav></header>

<div class="hero">
<section class="card herofig">${tile('Visits', fmt(totalVisits), `${fmt(total(pages))} page views · last ${days} days`).replace('class="tile"', 'class="fig"')}
${topSource ? `<div class="topsrc"><div class="label">Top source</div><div class="srcname">${esc(topSource[0])}</div><div class="sub">${fmt(topSource[1])} visit${topSource[1] === 1 ? '' : 's'} · ${pct(topSource[1], totalVisits)} of all</div></div>` : ''}</section>
<section class="card"><h3>Visits per day</h3>${totalVisits ? `<div class="chartwrap">${dailyChart(series)}</div>` : empty}
${dailyTable.length ? `<details><summary>Show as table</summary>${grid(['Day', 'Visits'], dailyTable)}</details>` : ''}</section>
</div>
<div class="tiles">
${online === null ? '' : tile('Online now', fmt(online), 'open tabs, last minute')}
${tile('Left after one page', pct(visitPages.get('1') || 0, endedVisits), endedVisits ? `of ${fmt(endedVisits)} ended visits` : '')}
${tile('Returning visitors', pct(visitors.get('returning') || 0, knownVisitors), knownVisitors ? `of ${fmt(knownVisitors)} visits` : '')}
${tile('Lessons solved', fmt(total(ev('lesson-solved'))))}
${tile('Challenges solved', fmt(total(ev('challenge-solved'))))}
${tile('Failed checks', fmt(total(ev('check-failed'))))}
</div>

<h2>Health</h2>
<div class="healthrow">
${health('Python failed to load', failed, ready + failed)}
${health('Run timeouts', total(ev('run-timeout')), 0)}
${health('Page errors', total(ev('page-error')), 0)}
</div>

<h2>Audience</h2>
<div class="cols">
${section('Top pages', '', bars(byCount(sum(pages, (r) => r.name)), { mono: true }))}
${section('Where visits come from', 'Direct means no source was sent: a typed address, a bookmark, or an app. Add ?ref= to links you share (like ?ref=hn) to see them by name.', bars(byCount(sum(visits, (r) => sourceName(r.ref))), { fmtName: (k) => esc(k) }))}
<section class="card"><h3>Devices</h3>${segmented(byCount(sum(visits, (r) => r.device || 'unknown')))}
<h3 class="gap">New or returning</h3><p class="note">Returning means this browser already had progress, drafts or a theme saved.</p>${segmented(byOrder(visitors))}</section>
</div>

<h2>Engagement</h2>
<div class="cols">
${section('Pages per visit', 'Counted when the tab closes, so phones that drop background tabs are slightly undercounted.', bars(byOrder(visitPages), { fmtName: (k) => esc(label(k)) }))}
${section('Time per visit', '', bars(byOrder(visitTime), { fmtName: (k) => esc(label(k)) }))}
</div>

<h2>Learning</h2>
<div class="cols">
${section('Tour by chapter', 'A big drop between chapters means people stop there.', grid(['Chapter', 'Lessons reached', 'Solved', 'Failed checks', 'Solutions shown'], [...chapters].map(([ch, c]) => row([ch, c.lessons, c.solved, c.failed, c.solutions]))))}
${section('Challenges', 'Many failed checks, hints or solutions next to few solves means a challenge is too hard or unclear. "mine" and "shared" are learners\' own challenges.', grid(['Challenge', 'Solved', 'Failed checks', 'Hints', 'Solutions'], challengeRows))}
</div>
<div style="margin-top:12px">${section('Tour by lesson', 'Solved is the first solve in each browser. Many failed checks or solutions shown next to few solves means a lesson needs work.', grid(['Lesson', 'Solved', 'Failed checks', 'Solutions shown'], lessonIds.map((id) => { const l = lessons.get(id); return row([id, l.solved, l.failed, l.solutions]) })))}</div>

<h2>Performance and features</h2>
<div class="cols">
${section('Python load time', `${fmt(failed)} failed to load.`, bars(byOrder(sum(ev('python-ready'), (r) => r.detail)), { fmtName: (k) => esc(label(k)) }))}
${section('Why Python failed', 'From the error, roughly; the error text is not sent. Failures before this was added show as Unknown.', bars(byCount(sum(ev('python-failed'), (r) => r.detail || 'unknown')), { fmtName: (k) => esc(k === 'unknown' ? 'Unknown' : label(k)) }))}
${section('Try again after a failure', 'What happened when someone pressed Try again.', bars(byOrder(sum(ev('python-retried'), (r) => r.detail)), { fmtName: (k) => esc(label(k)) }))}
${section('Page errors by area', 'Script errors on our pages. No error text is sent.', bars(byCount(sum(ev('page-error'), (r) => r.detail)), { mono: true }))}
${section('Features', '', bars(byCount(sum(features, (r) => r.name)), { limit: 30, mono: true }))}
</div>

<footer>Counts are kept about 13 months. Ranges, not exact values, for visit length.</footer>
</main></body></html>`
}
