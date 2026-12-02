// Runs every lesson and challenge in the browser, with the same Pyodide
// worker learners use. check_all.py proves the content on desktop Python;
// this proves it in Pyodide, where threads, input() and some modules don't
// exist and asyncio.run() uses the runner's blocking event loop.
//   node e2e/serve.mjs .output/public 8099 &
//   node e2e/content.mjs http://localhost:8099
import { chromium } from 'playwright-core'

const BASE = (process.argv[2] || 'http://localhost:3000').replace(/\/$/, '')
const browser = await chromium.launch({ channel: process.env.E2E_CHROME_CHANNEL || 'chrome', headless: true })
const page = await browser.newPage()
await page.goto(BASE + '/')

const results = await page.evaluate(async (process_env_verbose) => {
  const base = document.querySelector('base')?.getAttribute('href') || new URL('.', location.href).pathname
  const get = (p) =>
    fetch(`${base}content/${p}`).then((r) => {
      if (!r.ok || !(r.headers.get('content-type') || '').includes('json')) throw new Error(`missing content file ${p} (rebuild with npm run content)`)
      return r.json()
    })
  const index = await get('index.json')
  const worker = new Worker(`${base}pyodide-worker.js`, { type: 'module' })
  await new Promise((ok, fail) => (worker.onmessage = (e) => (e.data.type === 'ready' ? ok() : fail(e.data.error))))
  let id = 0
  const run = (kind, files, entry) =>
    new Promise((resolve) => {
      const mine = ++id
      const timer = setTimeout(() => resolve({ timeout: true }), 60000)
      worker.onmessage = (e) => {
        if (e.data.id !== mine) return
        clearTimeout(timer)
        resolve(e.data.error ? { workerError: e.data.error } : e.data.result)
      }
      worker.postMessage({ id: mine, kind, files, entry })
    })
  const allPass = (r) => r.loaded && r.total > 0 && r.passed === r.total
  const say = (r) => (r.timeout ? 'timed out' : r.workerError ? r.workerError : r.loaded === false ? `crashed: ${r.error.trim().split('\n').pop()}` : `${r.passed}/${r.total} passed`)

  const out = []
  const checkExercise = async (name, files, tests, solution, testFile) => {
    const starter = await run('test', { ...tests, ...files }, testFile)
    const solved = await run('test', { ...tests, ...files, ...solution }, testFile)
    const ok = !starter.timeout && !allPass(starter) && allPass(solved)
    const why = (r) => (r.tests || []).filter((t) => !t.passed).map((t) => `${t.name}: ${t.error.trim().split('\n').slice(-3).join(' ')}`).join(' | ')
    out.push({ name, ok, note: ok ? '' : `starter: ${say(starter)}; solution: ${say(solved)}. ${process_env_verbose ? why(solved) : ''}` })
  }

  for (const chapter of index.tour) {
    for (const l of chapter.lessons) {
      const name = `tour/${l.id}`
      let lesson
      try {
        lesson = await get(`tour/${l.id}.json`)
      } catch (err) {
        out.push({ name, ok: false, note: String(err) })
        continue
      }
      if (lesson.test) {
        await checkExercise(name, lesson.files, lesson.tests, lesson.solution, lesson.test)
      } else {
        const entry = 'main.py' in lesson.files ? 'main.py' : Object.keys(lesson.files)[0]
        const r = await run('script', lesson.files, entry)
        // A lesson may crash on purpose (to show a traceback): a note, not a failure.
        const ok = !r.timeout && !r.workerError
        out.push({ name, ok, note: r.timeout ? 'timed out' : r.workerError ? r.workerError : r.ok ? '' : `crashes: ${r.error.trim().split('\n').pop()}` })
      }
    }
  }
  for (const track of index.challenges) {
    if (track.id === 'design') continue
    for (const item of track.items) {
      const c = await get(`challenges/${item.id}.json`)
      await checkExercise(`challenges/${item.id}`, c.files, { ...c.tests, ...c.support }, c.solution, c.meta.test)
    }
  }
  return out
}, Boolean(process.env.VERBOSE))

let failed = 0
for (const r of results) {
  if (!r.ok) failed++
  if (!r.ok || r.note) console.log(`${r.ok ? 'note' : 'FAIL'}  ${r.name}  ${r.note}`)
}
console.log(`${results.length - failed} of ${results.length} ok in Pyodide`)
await browser.close()
if (failed) process.exit(1)
