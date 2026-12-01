// A tiny static server that behaves like GitHub Pages: a file, else
// <path>/index.html, else 404.html with status 404. Used by the e2e test.
//   node e2e/serve.mjs <dir> [port]
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const root = process.argv[2] || '.output/public'
const port = Number(process.argv[3] || 8099)
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.py': 'text/plain', '.txt': 'text/plain' }

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  for (const candidate of [path, join(path, 'index.html')]) {
    const file = join(root, candidate)
    try {
      if ((await stat(file)).isFile()) {
        res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' })
        return res.end(await readFile(file))
      }
    } catch {
      /* try the next candidate */
    }
  }
  res.writeHead(404, { 'content-type': 'text/html' })
  res.end(await readFile(join(root, '404.html')).catch(() => 'Not found'))
}).listen(port, () => console.log(`serving ${root} on http://localhost:${port}`))
