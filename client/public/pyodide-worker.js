// Runs Python in a background thread so a slow or endless loop can't freeze the page.
// The page can always stop it by terminating this worker and starting a new one.
import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.7/full/pyodide.mjs'

const LIB = '/home/pyodide/lib'
const WORK = '/home/pyodide/work'
let runner

const ready = (async () => {
  const py = await loadPyodide()
  const fetchText = (name) => fetch(new URL(`content/runner/${name}`, self.location.href)).then((r) => r.text())
  const [runnerSrc, checksSrc] = await Promise.all([fetchText('runner.py'), fetchText('checks.py')])
  py.FS.mkdirTree(LIB)
  py.FS.mkdirTree(WORK)
  py.FS.writeFile(`${LIB}/runner.py`, runnerSrc)
  py.FS.writeFile(`${LIB}/checks.py`, checksSrc)
  py.runPython(`import sys; sys.path.insert(0, "${LIB}")`)
  runner = py.pyimport('runner')
  return py
})()

ready.then(
  () => postMessage({ type: 'ready' }),
  (err) => postMessage({ type: 'failed', error: String(err) }),
)

function writeFiles(py, files) {
  // Clear the folder so a file removed by the page doesn't linger from last run.
  for (const name of py.FS.readdir(WORK)) {
    if (name === '.' || name === '..') continue
    const path = `${WORK}/${name}`
    if (py.FS.isDir(py.FS.stat(path).mode)) continue
    py.FS.unlink(path)
  }
  for (const [name, text] of Object.entries(files)) py.FS.writeFile(`${WORK}/${name}`, text)
}

// callPromising lets Python code block on the browser's event loop, so
// asyncio.run() works. It exists in every browser but throws where WebAssembly
// stack switching is missing (Safari, most phones). It throws before running
// any Python, so a plain call afterwards is safe. There everything except
// asyncio.run() still works. Remember the answer so it's only tried once.
let stackSwitching = true

async function call(fn, entry) {
  if (stackSwitching && typeof fn.callPromising === 'function') {
    try {
      return await fn.callPromising(WORK, entry)
    } catch (err) {
      if (!/stack switching/i.test(String(err))) throw err
      stackSwitching = false
    }
  }
  return fn(WORK, entry)
}

self.onmessage =async (event) => {
  const { id, kind, files, entry } = event.data
  try {
    const py = await ready
    writeFiles(py, files)
    const fn = kind === 'test' ? runner.run_tests : runner.run_script
    const json = await call(fn, entry)
    postMessage({ type: 'result', id, result: JSON.parse(json) })
  } catch (err) {
    postMessage({ type: 'result', id, error: String(err) })
  }
}
