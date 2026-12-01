import type { Files, RunOutcome, ScriptReport, TestReport } from './types'

const TIME_LIMIT_MS = 30_000

type Pending = { resolve: (o: RunOutcome) => void; kind: 'test' | 'script'; timer: ReturnType<typeof setTimeout> }

let worker: Worker | null = null
let nextId = 1
const pending = new Map<number, Pending>()
const status = ref<'loading' | 'ready' | 'running' | 'failed'>('loading')
const loadError = ref('')
// Only the first start of a visit is counted; restarts after Stop reuse the cache.
let firstStart = true
let startedAt = 0

function loadBucket(ms: number): string {
  const s = ms / 1000
  return s < 5 ? 'under-5s' : s < 15 ? '5-15s' : s < 30 ? '15-30s' : 'over-30s'
}

function countStart(ok: boolean) {
  if (!firstStart) return
  firstStart = false
  if (ok) track('python-ready', loadBucket(performance.now() - startedAt))
  else track('python-failed')
}

function start() {
  status.value = 'loading'
  startedAt = performance.now()
  const base = useRuntimeConfig().app.baseURL
  worker = new Worker(`${base}pyodide-worker.js`, { type: 'module' })
  worker.onmessage = (event) => {
    const msg = event.data
    if (msg.type === 'ready') {
      status.value = 'ready'
      countStart(true)
    } else if (msg.type === 'failed') {
      status.value = 'failed'
      countStart(false)
      loadError.value = msg.error
    } else if (msg.type === 'result') {
      const job = pending.get(msg.id)
      if (!job) return
      clearTimeout(job.timer)
      pending.delete(msg.id)
      status.value = 'ready'
      if (msg.error) job.resolve({ kind: 'stopped', message: msg.error })
      else if (job.kind === 'test') job.resolve({ kind: 'test', report: msg.result as TestReport })
      else job.resolve({ kind: 'script', report: msg.result as ScriptReport })
    }
  }
  worker.onerror = (event) => {
    status.value = 'failed'
    countStart(false)
    loadError.value = event.message || 'The Python worker failed to start.'
  }
}

/** Kill whatever is running and start a fresh Python. Running jobs resolve as stopped. */
function stop(message = 'Stopped.') {
  worker?.terminate()
  for (const job of pending.values()) {
    clearTimeout(job.timer)
    job.resolve({ kind: 'stopped', message })
  }
  pending.clear()
  start()
}

function run(kind: 'test' | 'script', files: Files, entry: string): Promise<RunOutcome> {
  if (!worker) start()
  status.value = 'running'
  const id = nextId++
  return new Promise((resolve) => {
    const timer = setTimeout(
      () => {
        track('run-timeout')
        stop(`Stopped after ${TIME_LIMIT_MS / 1000} seconds. Look for a loop that never ends, or code that is far too slow.`)
      },
      TIME_LIMIT_MS,
    )
    pending.set(id, { resolve, kind, timer })
    worker!.postMessage({ id, kind, files: { ...files }, entry })
  })
}

export function usePython() {
  if (import.meta.client && !worker) start()
  return { status, loadError, run, stop }
}
