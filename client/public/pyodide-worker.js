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
  // asyncio.run() gets an event loop that sleeps while it waits, so it works
  // the same in every browser. Pyodide's own loop needs WebAssembly stack
  // switching, which Safari and many phones lack, and which fails with
  // SuspendError in Safari versions that have it.
  runner.use_blocking_event_loop()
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

self.onmessage = async (event) => {
  const { id, kind, files, entry } = event.data
  try {
    const py = await ready
    writeFiles(py, files)
    // Fetch any packages the code imports that Pyodide ships (numpy, pandas...)
    // from the same CDN. Names it doesn't know are skipped, so the import
    // itself reports ModuleNotFoundError as usual.
    const code = Object.entries(files)
      .filter(([name]) => name.endsWith('.py'))
      .map(([, text]) => text)
      .join('\n')
    await py.loadPackagesFromImports(code, { messageCallback: () => {} })
    const fn = kind === 'test' ? runner.run_tests : runner.run_script
    const json = fn(WORK, entry)
    postMessage({ type: 'result', id, result: JSON.parse(json) })
  } catch (err) {
    postMessage({ type: 'result', id, error: String(err) })
  }
}
