// The /stats page: plain HTML tables, no script.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const fmt = (n) => n.toLocaleString('en-US')

function sum(rows, key) {
  const totals = new Map()
  for (const r of rows) totals.set(key(r), (totals.get(key(r)) || 0) + r.n)
  return totals
}

// Range labels in their natural order, not alphabetical.
const ORDER = ['1', '2-3', '4-10', '11-plus', 'under-5s', '5-15s', '15-30s', 'over-30s', 'under-10s', '10-60s', '1-5m', '5-30m', 'over-30m', 'new', 'returning']
const byOrder = (m) => [...m].sort((a, b) => ORDER.indexOf(a[0]) - ORDER.indexOf(b[0]))
const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : '–')

const byCount = (m) => [...m].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))
const byName = (m) => [...m].sort((a, b) => String(a[0]).localeCompare(String(b[0]), 'en', { numeric: true }))

function table(title, entries, { label = 'Name', limit = 50, note = '' } = {}) {
  const shown = entries.slice(0, limit)
  const max = Math.max(1, ...shown.map((e) => e[1]))
  const rows = shown
    .map(([name, n]) => `<tr><td>${esc(name)}</td><td class="n">${fmt(n)}</td><td class="bar"><span style="width:${((n / max) * 100).toFixed(1)}%"></span></td></tr>`)
    .join('')
  return `<section><h2>${esc(title)}</h2>${note ? `<p class="note">${esc(note)}</p>` : ''}
<table><thead><tr><th>${esc(label)}</th><th class="n">Count</th><th></th></tr></thead>
<tbody>${rows || '<tr><td colspan="3" class="note">Nothing yet.</td></tr>'}</tbody></table></section>`
}

function tile(label, value) {
  return `<div class="tile"><div class="label">${esc(label)}</div><div class="value">${esc(value)}</div></div>`
}

/** Splits "lesson-solved/01-welcome/01-hello" into ["lesson-solved", "01-welcome/01-hello"]. */
function split(name) {
  const i = name.indexOf('/')
  return i < 0 ? [name, ''] : [name.slice(0, i), name.slice(i + 1)]
}

export function statsPage(rows, days) {
  const visits = rows.filter((r) => r.kind === 'visit')
  const pages = rows.filter((r) => r.kind !== 'event') // a visit is also a page view
  const events = rows.filter((r) => r.kind === 'event').map((r) => ({ ...r, event: split(r.name)[0], detail: split(r.name)[1] }))
  const ev = (name) => events.filter((e) => e.event === name)
  const total = (list) => list.reduce((n, r) => n + r.n, 0)

  // visit-end/<pages>/<time>, plus the older separate events.
  const ends = ev('visit-end').map((e) => ({ ...e, pages: e.detail.split('/')[0], time: e.detail.split('/')[1] || '' }))
  const visitPages = sum([...ends, ...ev('visit-pages').map((e) => ({ ...e, pages: e.detail }))], (r) => r.pages)
  const visitTime = sum([...ends, ...ev('visit-time').map((e) => ({ ...e, time: e.detail }))], (r) => r.time)
  const endedVisits = total([...visitPages].map(([, n]) => ({ n })))
  const visitors = sum(ev('visitor'), (r) => r.detail)
  const knownVisitors = total(ev('visitor'))

  // Each lesson: solved, failed checks and solutions shown, grouped by chapter.
  const lessons = new Map()
  const lessonBump = (id, col, n) => {
    const row = lessons.get(id) || { solved: 0, failed: 0, solutions: 0 }
    row[col] += n
    lessons.set(id, row)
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
  const row = (cells) => `<tr>${cells.map((c, i) => (i ? `<td class="n">${fmt(c)}</td>` : `<td>${esc(c)}</td>`)).join('')}</tr>`
  const grid = (title, note, head, rows) => `<section><h2>${esc(title)}</h2>${note ? `<p class="note">${esc(note)}</p>` : ''}
<table><thead><tr>${head.map((h, i) => `<th${i ? ' class="n"' : ''}>${esc(h)}</th>`).join('')}</tr></thead>
<tbody>${rows.join('') || `<tr><td colspan="${head.length}" class="note">Nothing yet.</td></tr>`}</tbody></table></section>`

  const ready = total(ev('python-ready'))
  const failed = total(ev('python-failed'))
  const starts = ready + failed

  // Each challenge: solved, hints and solutions side by side.
  const challengeIds = new Map()
  const bump = (id, col, n) => {
    const row = challengeIds.get(id) || { solved: 0, failed: 0, hints: 0, solutions: 0 }
    row[col] += n
    challengeIds.set(id, row)
  }
  for (const e of ev('challenge-solved')) bump(e.detail, 'solved', e.n)
  for (const e of ev('check-failed')) if (!isLesson(e.detail)) bump(e.detail, 'failed', e.n)
  for (const e of ev('hint-shown')) bump(e.detail.replace(/\/\d+$/, ''), 'hints', e.n)
  for (const e of ev('solution-shown')) if (e.detail.includes('/') && !/^\d/.test(e.detail)) bump(e.detail, 'solutions', e.n)
  const challengeRows = [...challengeIds]
    .sort((a, b) => b[1].solved - a[1].solved || a[0].localeCompare(b[0]))
    .map(([id, c]) => row([id, c.solved, c.failed, c.hints, c.solutions]))

  const special = new Set(['python-ready', 'python-failed', 'run-timeout', 'lesson-solved', 'challenge-solved', 'hint-shown', 'solution-shown', 'visitor', 'visit-end', 'visit-pages', 'visit-time', 'check-failed', 'page-error'])
  const features = events.filter((e) => !special.has(e.event))

  const range = [7, 30, 90, 365].map((d) => (d === days ? `<strong>${d} days</strong>` : `<a href="?days=${d}">${d} days</a>`)).join(' · ')

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Stats · Tour of Python</title><style>
:root{--bg:#fff;--ink:#16181d;--muted:#5d6370;--line:#e3e5ea;--accent:#2f6fde}
@media (prefers-color-scheme:dark){:root{--bg:#121418;--ink:#e8eaee;--muted:#9097a3;--line:#2a2e36;--accent:#6b9cf0}}
body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.5 system-ui,sans-serif}
main{max-width:960px;margin:0 auto;padding:24px 16px 64px}
h1{font-size:22px;margin:0 0 4px}h2{font-size:15px;margin:32px 0 8px}
a{color:var(--accent)}.note{color:var(--muted);margin:0 0 8px}
.tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin-top:20px}
.tile{border:1px solid var(--line);border-radius:8px;padding:10px 12px}.label{color:var(--muted);font-size:12px}.value{font-size:20px;font-weight:600;font-variant-numeric:tabular-nums}
table{width:100%;border-collapse:collapse}th,td{text-align:left;padding:4px 8px 4px 0;border-bottom:1px solid var(--line);vertical-align:middle}
th{color:var(--muted);font-weight:500;font-size:12px}td:first-child{word-break:break-all;font-family:ui-monospace,monospace;font-size:12.5px}
.n{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap;width:1%}.bar{width:30%}.bar span{display:block;height:8px;border-radius:4px;background:var(--accent)}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr));gap:0 32px}
</style></head><body><main>
<h1>Tour of Python usage</h1><p class="note">${range}. Daily counts, UTC. No visitor is identifiable.</p>
<div class="tiles">
${tile('Visits', fmt(total(visits)))}
${tile('Page views', fmt(total(pages)))}
${tile('Left after one page', pct(visitPages.get('1') || 0, endedVisits))}
${tile('Returning visitors', pct(visitors.get('returning') || 0, knownVisitors))}
${tile('Page errors', fmt(total(ev('page-error'))))}
${tile('Python failed to load', starts ? `${((failed / starts) * 100).toFixed(1)}%` : '–')}
${tile('Run timeouts', fmt(total(ev('run-timeout'))))}
${tile('Lessons solved', fmt(total(ev('lesson-solved'))))}
${tile('Challenges solved', fmt(total(ev('challenge-solved'))))}
</div>
${table('Visits per day', byName(sum(visits, (r) => r.day)).reverse(), { label: 'Day', limit: 400 })}
<div class="grid">
${table('Top pages', byCount(sum(pages, (r) => r.name)), { label: 'Page' })}
${table('Where visits come from', byCount(sum(visits, (r) => r.ref || 'Direct or unknown')), { label: 'Site' })}
${table('Devices', byCount(sum(visits, (r) => r.device || 'unknown')), { label: 'Device' })}
${table('Python load time', byOrder(sum(ev('python-ready'), (r) => r.detail)), { label: 'Time', note: `${fmt(failed)} failed to load.` })}
${table('Pages per visit', byOrder(visitPages), { label: 'Pages', note: 'Counted when the tab closes, so phones that drop background tabs are slightly undercounted.' })}
${table('Time per visit', byOrder(visitTime), { label: 'Time' })}
${table('New or returning', byOrder(visitors), { label: 'Visitor', note: 'Returning means this browser already had progress, drafts or a theme saved.' })}
${table('Page errors by area', byCount(sum(ev('page-error'), (r) => r.detail)), { label: 'Area', note: 'Script errors on our pages. No error text is sent.' })}
</div>
${grid('Tour by chapter', 'A big drop between chapters means people stop there.', ['Chapter', 'Lessons reached', 'Solved', 'Failed checks', 'Solutions shown'], [...chapters].map(([ch, c]) => row([ch, c.lessons, c.solved, c.failed, c.solutions])))}
${grid('Tour by lesson', 'Solved is the first solve in each browser. Many failed checks or solutions shown next to few solves means a lesson needs work.', ['Lesson', 'Solved', 'Failed checks', 'Solutions shown'], lessonIds.map((id) => { const l = lessons.get(id); return row([id, l.solved, l.failed, l.solutions]) }))}
<section><h2>Challenges</h2><p class="note">Many hints or solutions next to few solves means a challenge is too hard or unclear. "mine" and "shared" are learners' own challenges.</p>
<table><thead><tr><th>Challenge</th><th class="n">Solved</th><th class="n">Failed checks</th><th class="n">Hints</th><th class="n">Solutions</th></tr></thead>
<tbody>${challengeRows.join('') || '<tr><td colspan="5" class="note">Nothing yet.</td></tr>'}</tbody></table></section>
${table('Features', byCount(sum(features, (r) => r.name)), { label: 'Event', limit: 200 })}
</main></body></html>`
}
