// The /stats page: plain HTML tables, no script.

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const fmt = (n) => n.toLocaleString('en-US')

function sum(rows, key) {
  const totals = new Map()
  for (const r of rows) totals.set(key(r), (totals.get(key(r)) || 0) + r.n)
  return totals
}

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

  const ready = total(ev('python-ready'))
  const failed = total(ev('python-failed'))
  const starts = ready + failed

  // Each challenge: solved, hints and solutions side by side.
  const challengeIds = new Map()
  const bump = (id, col, n) => {
    const row = challengeIds.get(id) || { solved: 0, hints: 0, solutions: 0 }
    row[col] += n
    challengeIds.set(id, row)
  }
  for (const e of ev('challenge-solved')) bump(e.detail, 'solved', e.n)
  for (const e of ev('hint-shown')) bump(e.detail.replace(/\/\d+$/, ''), 'hints', e.n)
  for (const e of ev('solution-shown')) if (e.detail.includes('/') && !/^\d/.test(e.detail)) bump(e.detail, 'solutions', e.n)
  const challengeRows = [...challengeIds]
    .sort((a, b) => b[1].solved - a[1].solved || a[0].localeCompare(b[0]))
    .map(([id, c]) => `<tr><td>${esc(id)}</td><td class="n">${fmt(c.solved)}</td><td class="n">${fmt(c.hints)}</td><td class="n">${fmt(c.solutions)}</td></tr>`)
    .join('')

  const special = new Set(['python-ready', 'python-failed', 'run-timeout', 'lesson-solved', 'challenge-solved', 'hint-shown', 'solution-shown'])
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
${table('Python load time', byName(sum(ev('python-ready'), (r) => r.detail)), { label: 'Time', note: `${fmt(failed)} failed to load.` })}
</div>
${table('Tour: lessons solved', byName(sum(ev('lesson-solved'), (r) => r.detail)), { label: 'Lesson', limit: 500, note: 'First solve in each browser, in tour order. A big drop after a lesson means people stop there.' })}
${table('Tour: solutions shown', byName(sum(ev('solution-shown').filter((e) => /^\d/.test(e.detail)), (r) => r.detail)), { label: 'Lesson', limit: 500 })}
<section><h2>Challenges</h2><p class="note">Many hints or solutions next to few solves means a challenge is too hard or unclear. "mine" and "shared" are learners' own challenges.</p>
<table><thead><tr><th>Challenge</th><th class="n">Solved</th><th class="n">Hints</th><th class="n">Solutions</th></tr></thead>
<tbody>${challengeRows || '<tr><td colspan="4" class="note">Nothing yet.</td></tr>'}</tbody></table></section>
${table('Features', byCount(sum(features, (r) => r.name)), { label: 'Event', limit: 200 })}
</main></body></html>`
}
