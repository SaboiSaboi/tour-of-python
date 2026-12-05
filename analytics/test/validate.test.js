import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allowedOrigin, isBot, parseCount } from '../src/validate.js'
import { statsPage } from '../src/stats.js'
// The page's text without the markup that lets paths wrap at slashes.
const page = (...args) => statsPage(...args).replace(/<span class="nw">([^<]*)<\/span>/g, '$1').replace(/<wbr>/g, '')

const ok = (body) => parseCount(JSON.stringify(body))

test('accepts the three kinds the site sends', () => {
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'https://News.Example.com', d: 'mobile' }), { kind: 'visit', name: '/', ref: 'https://news.example.com', device: 'mobile' })
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'tag:hn', d: 'desktop' }), { kind: 'visit', name: '/', ref: 'tag:hn', device: 'desktop' })
  // A tag not on the list keeps the visit, counted as direct.
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'tag:made-up', d: 'mobile' }), { kind: 'visit', name: '/', ref: '', device: 'mobile' })
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'tag:<b>', d: 'mobile' }), { kind: 'visit', name: '/', ref: '', device: 'mobile' })
  assert.deepEqual(ok({ k: 'visit', n: '/tour', r: 'self', d: 'mobile' }), { kind: 'visit', name: '/tour', ref: 'self', device: 'mobile' })
  assert.deepEqual(ok({ k: 'page', n: '/mine/*' }), { kind: 'page', name: '/mine/*', ref: '', device: '' })
  assert.deepEqual(ok({ k: 'event', n: 'lesson-solved/01-welcome/01-hello' }), { kind: 'event', name: 'lesson-solved/01-welcome/01-hello', ref: '', device: '' })
  for (const n of ['python-ready/under-5s', 'hint-shown/debugging/off-by-one/2', 'visitor/returning', 'visit-pages/11-plus', 'visit-time/1-5m', 'visit-end/2-3/1-5m', 'visit-end/11-plus/over-30m', 'check-failed/02-basics/06-palindromes', 'page-error/tour', 'python-failed/network', 'python-retried/ready']) assert.ok(ok({ k: 'event', n }), n)
  for (const n of ['/', '/tour/01-welcome/01-hello', '/challenges/debugging/off-by-one', '/mine/*']) assert.ok(ok({ k: 'page', n }), n)
})

test('drops anything else', () => {
  for (const body of [
    'not json',
    '[]',
    'null',
    JSON.stringify({ k: 'click', n: '/' }),
    JSON.stringify({ k: 'page', n: 'no-slash' }),
    JSON.stringify({ k: 'page', n: '/a b' }),
    JSON.stringify({ k: 'page', n: '/<script>' }),
    JSON.stringify({ k: 'page', n: '/' + 'x'.repeat(200) }),
    JSON.stringify({ k: 'event', n: 'x', r: 'https://a.com' }),
    JSON.stringify({ k: 'page', n: '/', d: 'mobile' }),
    JSON.stringify({ k: 'visit', n: '/', r: 'https://a.com/path?q=secret' }),
    JSON.stringify({ k: 'visit', n: '/', d: 'fridge' }),
    JSON.stringify({ k: 'page', n: '/', r: 'self' }),
    JSON.stringify({ k: 'event', n: 42 }),
    JSON.stringify({ k: 'event', n: 'made-up-event' }),
    JSON.stringify({ k: 'event', n: 'lesson-solved/<b>' }),
    JSON.stringify({ k: 'event', n: 'lesson-solved/a/b/c/d/e' }),
    JSON.stringify({ k: 'page', n: '/Tour' }),
    JSON.stringify({ k: 'page', n: '/a/b/c/d' }),
    JSON.stringify({ k: 'page', n: '/../etc' }),
  ]) {
    assert.equal(parseCount(body), null, body)
  }
})

test('origins and bots', () => {
  assert.ok(allowedOrigin('https://tourofpython.dev', 'https://tourofpython.dev, https://www.tourofpython.dev'))
  assert.ok(!allowedOrigin('https://evil.example', 'https://tourofpython.dev'))
  assert.ok(!allowedOrigin('', 'https://tourofpython.dev'))
  assert.ok(isBot('Googlebot/2.1'))
  assert.ok(isBot(''))
  assert.ok(!isBot('Mozilla/5.0 (Macintosh) Chrome/140 Safari/537.36'))
})

test('stats page escapes what it shows', () => {
  const html = page([{ day: '2026-11-30', kind: 'page', name: '/<img src=x>', ref: '', device: '', n: 1 }], 30)
  assert.ok(!html.includes('<img'))
  assert.ok(html.includes('&lt;img'))
})

test('stats page adds up visits, pages and events', () => {
  const html = page(
    [
      { day: '2026-11-30', kind: 'visit', name: '/', ref: '', device: 'desktop', n: 3 },
      { day: '2026-11-30', kind: 'page', name: '/tour', ref: '', device: '', n: 2 },
      { day: '2026-11-30', kind: 'event', name: 'python-ready/under-5s', ref: '', device: '', n: 9 },
      { day: '2026-11-30', kind: 'event', name: 'python-failed', ref: '', device: '', n: 1 },
      { day: '2026-11-30', kind: 'event', name: 'hint-shown/debugging/off-by-one/2', ref: '', device: '', n: 4 },
    ],
    30,
  )
  assert.match(html, /Visits<\/div><div class="value">3</)
  assert.match(html, /Page views<\/div><div class="value">5</)
  assert.match(html, /Python failed to load<\/span><span class="hvalue">1 <span class="of">of 10<\/span>/)
  assert.match(html, /<td>debugging\/off-by-one<\/td><td class="n">0<\/td><td class="n">0<\/td><td class="n">–<\/td><td class="n">0<\/td><td class="n">4<\/td>/)
})

test('stats page shows engagement, returning visitors and failed checks', () => {
  const ev = (name, n) => ({ day: '2026-12-02', kind: 'event', name, ref: '', device: '', n })
  const html = page(
    [
      ev('visit-end/1/under-10s', 2), ev('visit-pages/1', 1), ev('visit-end/4-10/5-30m', 1),
      ev('visitor/new', 3), ev('visitor/returning', 1),
      ev('lesson-solved/02-basics/06-palindromes', 2), ev('check-failed/02-basics/06-palindromes', 5),
      ev('check-failed/debugging/off-by-one', 7), ev('page-error/tour', 2),
    ],
    30,
  )
  assert.match(html, /1 page<\/span>.*?<span class="bval">3<\/span><span class="bpct">75%</)
  assert.match(html, /Returning<\/div><div class="value">25%</)
  assert.match(html, /Page errors<\/span><span class="hvalue">2</)
  assert.match(html, /<td>02-basics\/06-palindromes<\/td><td class="n">0<\/td><td class="n">2<\/td><td class="n">–<\/td><td class="n">5<\/td><td class="n">0<\/td>/)
  assert.match(html, /<td>02-basics<\/td><td class="n">0<\/td><td class="n">2<\/td><td class="n">5<\/td><td class="n">0<\/td>/)
  assert.match(html, /<td>debugging\/off-by-one<\/td><td class="n">0<\/td><td class="n">0<\/td><td class="n">–<\/td><td class="n">7<\/td>/)
  assert.match(html, /Under 10 s<\/span>.*?<span class="bval">2</)
  assert.match(html, /5–30 min<\/span>.*?<span class="bval">1</)
  // Removed duplicates stay gone.
  assert.ok(!html.includes('Left after one page') && !html.includes('Lessons reached') && !html.includes('New or returning'))
})

test('daily chart covers every day in the range, with empty days at zero', () => {
  const html = page([{ day: '2026-12-01', kind: 'visit', name: '/', ref: '', device: 'desktop', n: 4 }], 7, '2026-12-02')
  // Two copies, wide and for phones, each with every day.
  assert.equal((html.match(/<g class="col">/g) || []).length, 14)
  assert.match(html, /<title>2026-12-01: 4 visits<\/title>/)
  assert.match(html, /<title>2026-11-26: 0 visits<\/title>/)
})

test('sources: tags, this site, and direct get readable names', () => {
  const v = (ref, n) => ({ day: '2026-12-02', kind: 'visit', name: '/', ref, device: 'desktop', n })
  const html = page([v('tag:hn', 5), v('self', 3), v('', 2), v('https://www.google.com', 1)], 7, '2026-12-02')
  assert.match(html, /hn \(tagged link\)<\/a><\/span>/)
  assert.match(html, /From this site \(reload or new tab\)<\/a><\/span>/)
  assert.match(html, /Direct or unknown<\/a><\/span>/)
})

test('python failures by reason and retries', () => {
  const ev = (name, n) => ({ day: '2026-12-02', kind: 'event', name, ref: '', device: '', n })
  const html = page([ev('python-failed', 1), ev('python-failed/network', 3), ev('python-retried/ready', 2), ev('python-retried/failed', 1), ev('python-ready/under-5s', 10)], 7, '2026-12-02')
  assert.match(html, /Python failed to load<\/span><span class="hvalue">4 <span class="of">of 14<\/span>/)
  assert.match(html, /Download blocked or dropped<\/span>.*?<span class="bval">3</)
  assert.match(html, /Unknown<\/span>.*?<span class="bval">1</)
  assert.match(html, /Worked<\/span>.*?<span class="bval">2</)
})

test('a ping is exactly {"k":"ping"}', () => {
  assert.deepEqual(ok({ k: 'ping' }), { kind: 'ping' })
  for (const body of [{ k: 'ping', n: '/' }, { k: 'ping', r: 'self' }, { k: 'ping', d: 'mobile' }, { k: 'ping', id: 'abc' }]) assert.equal(ok(body), null, JSON.stringify(body))
})

test('stats page shows online now only when given', () => {
  assert.match(page([], 7, '2026-12-02', 3), /Online now<\/div><div class="value">3</)
  assert.ok(!page([], 7, '2026-12-02').includes('Online now'))
})

test('views give lessons and challenges a solve rate, and a needs-work list', () => {
  const r = (kind, name, n) => ({ day: '2026-12-02', kind, name, ref: '', device: kind === 'visit' ? 'desktop' : '', n })
  const html = page([
    r('page', '/tour/02-basics/06-palindromes', 40), r('event', 'lesson-solved/02-basics/06-palindromes', 10), r('event', 'check-failed/02-basics/06-palindromes', 30),
    r('page', '/tour/02-basics/07-f-strings', 25), r('event', 'lesson-solved/02-basics/07-f-strings', 20), r('event', 'check-failed/02-basics/07-f-strings', 4),
    r('page', '/tour/03-flow/01-if', 3), // viewed, never solved: still listed
    r('page', '/challenges/debugging/off-by-one', 8), r('event', 'challenge-solved/debugging/off-by-one', 2),
  ], 7, '2026-12-02')
  assert.match(html, /<td>02-basics\/06-palindromes<\/td><td class="n">40<\/td><td class="n">10<\/td><td class="n">25%<\/td>/)
  assert.match(html, /<td>03-flow\/01-if<\/td><td class="n">3<\/td><td class="n">0<\/td><td class="n">0%<\/td>/)
  assert.match(html, /<td>debugging\/off-by-one<\/td><td class="n">8<\/td><td class="n">2<\/td><td class="n">25%<\/td>/)
  // Needs work: worst fails per solve first, under-20-view lessons left out.
  const needs = html.slice(html.indexOf('Lessons that need work'), html.indexOf('Tour by chapter'))
  assert.match(needs, /06-palindromes<\/td><td class="n">40<\/td><td class="n">25%<\/td><td class="n">3\.0<\/td>[\s\S]*07-f-strings/)
  assert.ok(!needs.includes('03-flow'))
})

test('visits compare with the days before, and today is marked as partial', () => {
  const v = { day: '2026-12-02', kind: 'visit', name: '/', ref: '', device: 'desktop', n: 12 }
  assert.match(page([v], 7, '2026-12-02', null, 10), /<span class="delta up" title="10 visits in the 7 days before"><svg[^]*?<\/svg>\+20%<\/span> <span class="vs">vs prior 7 days/)
  assert.match(page([v], 7, '2026-12-02', null, 0), /None in prior 7 days/)
  assert.ok(!page([v], 7, '2026-12-02').includes('prior 7 days'))
  assert.match(page([v], 7, '2026-12-02', null, 24), /<span class="delta down"[^]*?−50%/)
  const html = page([v], 7, '2026-12-02')
  assert.match(html, /12 visits so far today<\/title>/)
  assert.match(html, /class="mark today"/)
  assert.match(html, />Today<\/text>/)
})

test('health turns red only above its rate', () => {
  const r = (kind, name, n) => ({ day: '2026-12-02', kind, name, ref: '', device: kind === 'visit' ? 'desktop' : '', n })
  const calm = page([r('visit', '/', 1000), r('event', 'page-error/tour', 3)], 7, '2026-12-02')
  assert.match(calm, /title="Page errors: within normal range"[^]*?<span class="hvalue">3 <span class="of">of 1,000/)
  const bad = page([r('visit', '/', 100), r('event', 'page-error/tour', 3)], 7, '2026-12-02')
  assert.match(bad, /title="Page errors: above 1%"/)
})

test('events from removed features get no card', () => {
  const e = (name, n) => ({ day: '2026-12-02', kind: 'event', name, ref: '', device: '', n })
  const html = page([e('interview-prompt-copied', 5), e('share-copied', 1)], 7, '2026-12-02')
  assert.ok(!html.includes('Interview practice') && !html.includes('<h3>Features') && !html.includes('share-copied'))
})

test('paths wrap only after a slash', () => {
  const html = statsPage([{ day: '2026-12-02', kind: 'page', name: '/tour/02-basics/06-palindromes', ref: '', device: '', n: 1 }], 7, '2026-12-02')
  assert.match(html, /<span class="nw">tour<\/span>\/<wbr><span class="nw">02-basics<\/span>/)
})

test('theme: System by default, Light or Dark from the link, kept across ranges', () => {
  const sys = statsPage([], 30, '2026-12-02')
  assert.match(sys, /<html lang="en"><head>/)
  assert.match(sys, /aria-label="Theme"><a aria-current="page">System<\/a><a href="\?days=30&amp;theme=light">Light<\/a><a href="\?days=30&amp;theme=dark">Dark<\/a>/)
  assert.match(sys, /<a href="\?days=7">7 days<\/a>/)
  const dark = statsPage([], 30, '2026-12-02', null, null, 'dark')
  assert.match(dark, /<html lang="en" data-theme="dark">/)
  assert.match(dark, /<a href="\?days=7&amp;theme=dark">7 days<\/a>/)
  assert.match(dark, /<a href="\?days=30">System<\/a>/)
  // Light overrides a device set to dark.
  assert.match(dark, /prefers-color-scheme:dark\)\{:root:not\(\[data-theme="light"\]\)/)
  assert.ok(!statsPage([], 30, '2026-12-02', null, null, '"><script>').includes('<script>'))
})

test('recent sources: today, yesterday and last 7 days, sortable', () => {
  const v = (day, ref, n, device = 'desktop') => ({ day, kind: 'visit', name: '/', ref, device, n })
  const rows = [
    v('2026-12-05', 'tag:hn', 5), v('2026-12-04', 'tag:hn', 1),
    v('2026-12-05', '', 2), v('2026-12-04', 'https://google.com', 9),
    v('2026-11-20', 'https://old.example', 4),
  ]
  const html = page(rows, 30, '2026-12-05')
  const recent = html.slice(html.indexOf('Recent sources'), html.indexOf('Where visits come from'))
  // Sorted by today by default; an old source isn't in the last 7 days.
  assert.ok(recent.indexOf('hn (tagged link)') < recent.indexOf('Direct or unknown'))
  assert.ok(recent.indexOf('Direct or unknown') < recent.indexOf('google.com'))
  assert.ok(!recent.includes('old.example'))
  assert.match(recent, /aria-sort="descending"><a class="sort" href="\?days=30">Today ↓/)
  const byWeek = page(rows, 30, '2026-12-05', null, null, 'system', { sort: 'week' })
  const r2 = byWeek.slice(byWeek.indexOf('Recent sources'), byWeek.indexOf('Where visits come from'))
  assert.ok(r2.indexOf('google.com') < r2.indexOf('hn (tagged link)'))
  assert.match(byWeek, /<a href="\?days=7&amp;sort=week">7 days<\/a>/)
  // Rows older than the range are only used by the recent table.
  const week = page(rows, 1, '2026-12-05')
  assert.match(week, /<div class="value">7<\/div>/)
})

test('filters by source and device', () => {
  const v = (ref, device, name, n) => ({ day: '2026-12-05', kind: 'visit', name, ref, device, n })
  const rows = [
    v('tag:hn', 'mobile', '/tour', 3), v('tag:hn', 'desktop', '/', 2), v('', 'desktop', '/', 7),
    { day: '2026-12-05', kind: 'event', name: 'lesson-solved/01-welcome/01-hello', ref: '', device: '', n: 4 },
  ]
  const all = page(rows, 7, '2026-12-05')
  assert.match(all, /<div class="value">12<\/div>/)
  assert.match(all, /<option value="tag:hn">hn \(tagged link\)<\/option>/)
  assert.match(all, /<a class="flt" href="\?days=7&amp;source=tag%3Ahn"/)
  assert.ok(!all.includes('Clear filters'))

  const hn = page(rows, 7, '2026-12-05', 3, 1, 'system', { source: 'tag:hn' })
  assert.match(hn, /<div class="value">5<\/div>/)
  assert.match(hn, /<option value="tag:hn" selected>/)
  assert.match(hn, /Landing pages/)
  assert.ok(!hn.includes('Lessons solved') && !hn.includes('Online now'))
  assert.match(hn, /<a class="clear" href="\?days=7">Clear filters<\/a>/)

  const direct = page(rows, 7, '2026-12-05', null, null, 'system', { source: 'direct', device: 'desktop' })
  assert.match(direct, /<div class="value">7<\/div>/)
  // A bad device is ignored, and a source is escaped.
  assert.ok(!page(rows, 7, '2026-12-05', null, null, 'system', { device: 'phone' }).includes('Clear filters'))
  assert.ok(!page(rows, 7, '2026-12-05', null, null, 'system', { source: '"><b>x' }).includes('<b>x'))
})
