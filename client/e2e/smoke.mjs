// End-to-end smoke test of every main flow, in a real browser with real
// Pyodide. Run against any served build:
//   npm run generate && node e2e/serve.mjs .output/public 8099 &
//   npm run e2e -- http://localhost:8099
// Uses the installed Chrome (playwright-core downloads no browser).
// Set E2E_CHROME_CHANNEL=msedge or chromium to use another one.
import { chromium } from 'playwright-core'
const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const b = await chromium.launch({ channel: process.env.E2E_CHROME_CHANNEL || 'chrome', headless: true })
const ctx = await b.newContext({ permissions: ['clipboard-read', 'clipboard-write'] })
const p = await ctx.newPage()
const errors = []
p.on('pageerror', e => errors.push(e.message))
p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
p.on('dialog', d => { errors.push('DIALOG ' + d.message()); d.dismiss() })
let failures = 0
const ok = (name, cond, extra = '') => (cond || failures++, console.log((cond ? 'PASS ' : 'FAIL ') + name + (extra ? '  ' + extra : '')))
const waitReady = () => p.waitForFunction(() => !document.body.innerText.includes('Loading Python'), null, { timeout: 90000 })

// 1. Tour lesson runs Python
await p.goto(BASE + '/tour/01-welcome/01-hello'); await waitReady()
await p.getByRole('button', { name: 'Run', exact: true }).click()
await p.waitForFunction(() => !document.body.innerText.includes('Running…'), null, { timeout: 30000 })
const out = await p.locator('[data-testid=output]').innerText()
ok('tour lesson runs', out.trim().length > 0 && !out.includes('Output appears here'), JSON.stringify(out.slice(0, 60)))

// 2. Repo challenge: starter fails its tests
await p.goto(BASE + '/challenges/algorithms/merge-bookings'); await waitReady()
await p.getByRole('button', { name: 'Run tests' }).click()
await p.getByText(/tests passed/).waitFor({ timeout: 60000 })
ok('challenge starter fails', /\d+ of \d+ tests passed/.test(await p.locator('[data-testid=output]').innerText()))

// 3. Builder: check, then save and play
await p.goto(BASE + '/create'); await waitReady()
await p.getByRole('button', { name: /Check challenge/ }).click()
await p.getByText(/Ready\. The starter fails|Not ready yet/).waitFor({ timeout: 60000 })
ok('builder example verifies', await p.getByText('Ready. The starter fails and the solution passes.').isVisible())
await p.getByRole('button', { name: /Share/ }).first().click()
const link = await p.evaluate(() => navigator.clipboard.readText())
ok('share link copied', link.includes('/play#c='), link.slice(0, 60) + '…  length ' + link.length)
await p.getByRole('button', { name: /Save and play/ }).click()
await p.waitForURL(/\/mine\//)
ok('saved to My challenges and playable', await p.getByRole('heading', { name: 'Most common word' }).isVisible())

// 4. Share link opens in a fresh browser (no localStorage)
const ctx2 = await b.newContext(); const p2 = await ctx2.newPage()
await p2.goto(link)
await p2.getByRole('heading', { name: 'Most common word' }).waitFor({ timeout: 15000 })
ok('share link opens elsewhere', await p2.getByText('Someone shared this challenge').isVisible())
await p2.goto(BASE + '/play#c=garbage'); await p2.waitForTimeout(500)
ok('broken link explains itself', await p2.getByText("Can't open this challenge").isVisible())

// 5. Untrusted Markdown is sanitized
const xss = await p.evaluate(() => {
  const c = { id: 'mine/x', track: 'algorithms', meta: { title: 'XSS', files: ['a.py'], test: 'test_a.py' }, ticket: '# Hi\n\n<img src=x onerror="window.__pwned=1"><script>window.__pwned=2</script>', files: { 'a.py': 'x=1' }, tests: { 'test_a.py': 'def test_a():\n    assert False' }, support: {}, hints: [], solution: { 'a.py': 'x=1' }, why: '', reference: '' }
  return JSON.stringify(c)
})
const { deflateSync, strToU8 } = await import('fflate')
const code = Buffer.from(deflateSync(strToU8(xss))).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
await p2.goto(BASE + '/play#c=' + code); await p2.waitForTimeout(1500)
const pwned = await p2.evaluate(() => window.__pwned ?? 0)
const imgOnerror = await p2.evaluate(() => [...document.querySelectorAll('article img')].some(i => i.hasAttribute('onerror')))
ok('shared Markdown sanitized', pwned === 0 && !imgOnerror)
const badName = Buffer.from(deflateSync(strToU8(xss.replace(/a\.py/g, '../../etc.py')))).toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
await p2.goto(BASE + '/play#c=' + badName); await p2.waitForTimeout(800)
ok('bad file names rejected', await p2.getByText("Can't open this challenge").isVisible())
await ctx2.close()

// 6. Theme toggle
await p.goto(BASE + '/about')
await p.getByRole('button', { name: /Change theme/ }).click()
const t1 = await p.evaluate(() => document.documentElement.dataset.theme)
await p.reload(); const t2 = await p.evaluate(() => document.documentElement.dataset.theme)
ok('theme toggles and persists', t1 === 'light' && t2 === 'light', `${t1} -> ${t2}`)

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '))
await b.close()
if (failures) process.exit(1)
