import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allowedOrigin, isBot, parseCount } from '../src/validate.js'
import { statsPage } from '../src/stats.js'

const ok = (body) => parseCount(JSON.stringify(body))

test('accepts the three kinds the site sends', () => {
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'https://News.Example.com', d: 'mobile' }), { kind: 'visit', name: '/', ref: 'https://news.example.com', device: 'mobile' })
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'tag:hn', d: 'desktop' }), { kind: 'visit', name: '/', ref: 'tag:hn', device: 'desktop' })
  assert.deepEqual(ok({ k: 'visit', n: '/tour', r: 'self', d: 'mobile' }), { kind: 'visit', name: '/tour', ref: 'self', device: 'mobile' })
  assert.deepEqual(ok({ k: 'page', n: '/mine/*' }), { kind: 'page', name: '/mine/*', ref: '', device: '' })
  assert.deepEqual(ok({ k: 'event', n: 'lesson-solved/01-welcome/01-hello' }), { kind: 'event', name: 'lesson-solved/01-welcome/01-hello', ref: '', device: '' })
  for (const n of ['python-ready/under-5s', 'hint-shown/debugging/off-by-one/2', 'interview-started/3', 'share-copied', 'visitor/returning', 'visit-pages/11-plus', 'visit-time/1-5m', 'visit-end/2-3/1-5m', 'visit-end/11-plus/over-30m', 'check-failed/02-basics/06-palindromes', 'page-error/tour', 'python-failed/network', 'python-retried/ready']) assert.ok(ok({ k: 'event', n }), n)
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
    JSON.stringify({ k: 'visit', n: '/', r: 'tag:made-up' }),
    JSON.stringify({ k: 'visit', n: '/', r: 'tag:<b>' }),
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
  const html = statsPage([{ day: '2026-11-30', kind: 'event', name: 'x/<img src=x>', ref: '', device: '', n: 1 }], 30)
  assert.ok(!html.includes('<img'))
  assert.ok(html.includes('&lt;img'))
})

test('stats page adds up visits, pages and events', () => {
  const html = statsPage(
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
  assert.match(html, /5 page views/)
  assert.match(html, /Python failed to load<\/span><span class="hvalue">1 <span class="of">of 10<\/span>/)
  assert.match(html, /<td>debugging\/off-by-one<\/td><td class="n">0<\/td><td class="n">0<\/td><td class="n">4<\/td>/)
})

test('stats page shows engagement, returning visitors and failed checks', () => {
  const ev = (name, n) => ({ day: '2026-12-02', kind: 'event', name, ref: '', device: '', n })
  const html = statsPage(
    [
      ev('visit-end/1/under-10s', 2), ev('visit-pages/1', 1), ev('visit-end/4-10/5-30m', 1),
      ev('visitor/new', 3), ev('visitor/returning', 1),
      ev('lesson-solved/02-basics/06-palindromes', 2), ev('check-failed/02-basics/06-palindromes', 5),
      ev('check-failed/debugging/off-by-one', 7), ev('page-error/tour', 2),
    ],
    30,
  )
  assert.match(html, /Left after one page<\/div><div class="value">75%</)
  assert.match(html, /Returning visitors<\/div><div class="value">25%</)
  assert.match(html, /Page errors<\/span><span class="hvalue">2</)
  assert.match(html, /<td>02-basics\/06-palindromes<\/td><td class="n">2<\/td><td class="n">5<\/td><td class="n">0<\/td>/)
  assert.match(html, /<td>02-basics<\/td><td class="n">1<\/td><td class="n">2<\/td><td class="n">5<\/td>/)
  assert.match(html, /<td>debugging\/off-by-one<\/td><td class="n">0<\/td><td class="n">7<\/td>/)
  assert.match(html, /Under 10 s<\/span>.*?<span class="bval">2</)
  assert.match(html, /5–30 min<\/span>.*?<span class="bval">1</)
  // New events don't also show up under Features.
  assert.ok(!/<h3>Features[\s\S]*visit-(pages|end)/.test(html))
})

test('daily chart covers every day in the range, with empty days at zero', () => {
  const html = statsPage([{ day: '2026-12-01', kind: 'visit', name: '/', ref: '', device: 'desktop', n: 4 }], 7, '2026-12-02')
  assert.equal((html.match(/<g class="col">/g) || []).length, 7)
  assert.match(html, /<title>2026-12-01: 4 visits<\/title>/)
  assert.match(html, /<title>2026-11-26: 0 visits<\/title>/)
})

test('sources: tags, this site, and direct get readable names', () => {
  const v = (ref, n) => ({ day: '2026-12-02', kind: 'visit', name: '/', ref, device: 'desktop', n })
  const html = statsPage([v('tag:hn', 5), v('self', 3), v('', 2), v('https://www.google.com', 1)], 7, '2026-12-02')
  assert.match(html, /hn \(tagged link\)<\/span>/)
  assert.match(html, /From this site \(reload or new tab\)<\/span>/)
  assert.match(html, /Direct or unknown<\/span>/)
  assert.match(html, /Top source<\/div><div class="srcname">hn \(tagged link\)</)
})

test('python failures by reason and retries', () => {
  const ev = (name, n) => ({ day: '2026-12-02', kind: 'event', name, ref: '', device: '', n })
  const html = statsPage([ev('python-failed', 1), ev('python-failed/network', 3), ev('python-retried/ready', 2), ev('python-retried/failed', 1), ev('python-ready/under-5s', 10)], 7, '2026-12-02')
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
  assert.match(statsPage([], 7, '2026-12-02', 3), /Online now<\/div><div class="value">3</)
  assert.ok(!statsPage([], 7, '2026-12-02').includes('Online now'))
})
