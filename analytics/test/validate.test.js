import { test } from 'node:test'
import assert from 'node:assert/strict'
import { allowedOrigin, isBot, parseCount } from '../src/validate.js'
import { statsPage } from '../src/stats.js'

const ok = (body) => parseCount(JSON.stringify(body))

test('accepts the three kinds the site sends', () => {
  assert.deepEqual(ok({ k: 'visit', n: '/', r: 'https://News.Example.com', d: 'mobile' }), { kind: 'visit', name: '/', ref: 'https://news.example.com', device: 'mobile' })
  assert.deepEqual(ok({ k: 'page', n: '/mine/*' }), { kind: 'page', name: '/mine/*', ref: '', device: '' })
  assert.deepEqual(ok({ k: 'event', n: 'lesson-solved/01-welcome/01-hello' }), { kind: 'event', name: 'lesson-solved/01-welcome/01-hello', ref: '', device: '' })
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
    JSON.stringify({ k: 'event', n: 42 }),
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
  assert.match(html, /Page views<\/div><div class="value">5</)
  assert.match(html, /Python failed to load<\/div><div class="value">10\.0%</)
  assert.match(html, /<td>debugging\/off-by-one<\/td><td class="n">0<\/td><td class="n">4<\/td>/)
})
