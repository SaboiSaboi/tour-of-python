// Adds a Content-Security-Policy <meta> to every built page. GitHub Pages
// can't send security headers, so the policy has to live in the HTML. It
// allows our own scripts plus the exact inline scripts Nuxt writes (by hash),
// so injected markup can't run script, load remote images or post forms.
//
// Runs after `nuxt generate` (see package.json). Usage: node scripts/csp.mjs [dir]

import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const dir = process.argv[2] || join(import.meta.dirname, '..', '.output', 'public')

function originOf(url) {
  try {
    return url ? new URL(url).origin : ''
  } catch {
    return ''
  }
}

function htmlFiles(d) {
  return readdirSync(d).flatMap((name) => {
    const p = join(d, name)
    if (statSync(p).isDirectory()) return name === '_nuxt' || name === 'content' ? [] : htmlFiles(p)
    return name.endsWith('.html') ? [p] : []
  })
}

const PYODIDE = 'https://cdn.jsdelivr.net/pyodide/'

// Inline scripts the browser runs (JSON data blocks don't run, so CSP skips them).
const INLINE = /<script(?![^>]*\ssrc=)(?![^>]*type="application\/(?:ld\+)?json")[^>]*>([\s\S]*?)<\/script>/g

function policy(html) {
  const hashes = [...html.matchAll(INLINE)].map((m) => `'sha256-${createHash('sha256').update(m[1]).digest('base64')}'`)
  const connect = ["'self'", PYODIDE, 'https://api.anthropic.com', originOf(process.env.NUXT_PUBLIC_ANALYTICS_URL)].filter(Boolean)
  return [
    "default-src 'self'",
    `script-src 'self' ${[...new Set(hashes)].join(' ')}`,
    // CodeMirror and Vue set inline styles.
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data:",
    "font-src 'self'",
    `connect-src ${connect.join(' ')}`,
    // Pyodide comes from jsDelivr (see public/pyodide-worker.js), only that path.
    // A module worker's imports count as worker scripts, so it goes here.
    `worker-src 'self' ${PYODIDE}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'none'",
  ].join('; ')
}

let count = 0
for (const file of htmlFiles(dir)) {
  const html = readFileSync(file, 'utf8')
  if (html.includes('http-equiv="Content-Security-Policy"')) continue
  const meta = `<meta http-equiv="Content-Security-Policy" content="${policy(html)}">`
  // First thing in <head>, so it applies before any script.
  writeFileSync(file, html.replace(/<head([^>]*)>/, `<head$1>${meta}`))
  count++
}
console.log(`CSP added to ${count} pages`)
