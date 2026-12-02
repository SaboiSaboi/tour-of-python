import type { Files, RunOutcome, ScriptReport, TestReport } from './types'

const TIME_LIMIT_MS = 30_000

type Pending = { resolve: (o: RunOutcome) => void; kind: 'test' | 'script'; timer: ReturnType<typeof setTimeout> }

let worker: Worker | null = null
let nextId = 1
const pending = new Map<number, Pending>()
const status = ref<'loading' | 'ready' | 'running' | 'failed'>('loading')
const loadError = ref('')
export type FailReason = 'network' | 'memory' | 'unsupported' | 'other'
const failReason = ref<FailReason | ''>('')
// Only the first start of a visit is counted; restarts after Stop reuse the cache.
let firstStart = true
let retrying = false
let startedAt = 0

/** A rough cause from the error, for the message and the counts. The text itself is never sent. */
function classify(error: string): FailReason {
  if (typeof WebAssembly === 'undefined') return 'unsupported'
  if (/memory|allocat|RangeError|out of bounds/i.test(error)) return 'memory'
  // A blocked or dropped download of Pyodide from jsDelivr. A module worker
  // whose import fails reports no message at all, so that counts here too.
  if (!navigator.onLine || /fetch|network|load failed|importing|import|failed to start|NetworkError|ERR_/i.test(error)) return 'network'
  return 'other'
}

function loadBucket(ms: number): string {
  const s = ms / 1000
  return s < 5 ? 'under-5s' : s < 15 ? '5-15s' : s < 30 ? '15-30s' : 'over-30s'
}

function countStart(ok: boolean) {
  if (!ok) failReason.value = classify(loadError.value)
  if (retrying) {
    retrying = false
    track('python-retried', ok ? 'ready' : 'failed')
    return
  }
  if (!firstStart) return
  firstStart = false
  if (ok) track('python-ready', loadBucket(performance.now() - startedAt))
  else track('python-failed', failReason.value)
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
      loadError.value = msg.error
      countStart(false)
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
    if (status.value === 'failed') return
    status.value = 'failed'
    loadError.value = event.message || 'The Python worker failed to start.'
    countStart(false)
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

/** After a failed load: start Python again (a dropped connection often works the second time). */
function retry() {
  if (status.value !== 'failed') return
  retrying = true
  failReason.value = ''
  loadError.value = ''
  stop()
}

export function usePython() {
  if (import.meta.client && !worker) start()
  return { status, loadError, failReason, run, stop, retry }
}
