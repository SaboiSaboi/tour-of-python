// End-to-end smoke test of every main flow, in a real browser with real
// Pyodide. Run against any served build:
//   npm run generate && node e2e/serve.mjs .output/public 8099 &
//   npm run e2e -- http://localhost:8099
// Uses the installed Chrome (playwright-core downloads no browser).
// Set E2E_CHROME_CHANNEL=msedge or chromium to use another one.
import { chromium } from 'playwright-core'
const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const b = await chromium.launch({ channel: process.env.E2E_CHROME_CHANNEL || 'chrome', headless: true })
const ctx = await b.newContext()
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

// 3. Theme toggle
await p.goto(BASE + '/about')
await p.getByRole('button', { name: /Change theme/ }).click()
const t1 = await p.evaluate(() => document.documentElement.dataset.theme)
await p.reload(); const t2 = await p.evaluate(() => document.documentElement.dataset.theme)
ok('theme toggles and persists', t1 === 'light' && t2 === 'light', `${t1} -> ${t2}`)

ok('no page errors', errors.length === 0, errors.slice(0, 3).join(' | '))
await b.close()
if (failures) process.exit(1)
