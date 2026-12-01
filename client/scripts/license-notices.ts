import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, sep } from 'node:path'
import type { Plugin } from 'vite'

// Writes public/licenses/third-party.txt (served at /licenses/third-party.txt):
// the name, version and license text of every npm package in the browser
// bundle. It reads the modules Rollup actually bundled, so the list follows the
// dependencies. Nitro copies public/ into the site after the client build.
export function licenseNotices(): Plugin {
  const out = join(import.meta.dirname, '..', 'public', 'licenses', 'third-party.txt')
  return {
    name: 'tour-license-notices',
    apply: 'build',
    generateBundle(options, bundle) {
      if (!options.dir?.endsWith(`${sep}client`)) return // the browser bundle only
      const dirs = new Set<string>()
      for (const file of Object.values(bundle)) {
        if (file.type !== 'chunk') continue
        for (const id of Object.keys(file.modules)) {
          const dir = packageDir(id)
          if (dir) dirs.add(dir)
        }
      }
      if (!dirs.size) return

      const entries = [...dirs]
        .map((dir) => {
          const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'))
          const licenseFile = readdirSync(dir).find((n) => /^(licen[cs]e|copying)/i.test(n))
          const text = licenseFile ? readFileSync(join(dir, licenseFile), 'utf8').trim() : `License: ${pkg.license ?? 'see package'}`
          return { name: pkg.name as string, version: pkg.version as string, license: pkg.license as string, text }
        })
        .sort((a, b) => a.name.localeCompare(b.name))

      const header = [
        'Third-party software in Tour of Python',
        '',
        'The site bundles the packages below. Each is listed with its license.',
        'The JetBrains Mono font is under the SIL Open Font License 1.1: see JetBrainsMono-OFL.txt.',
        'Many icons follow Lucide (ISC) and Feather (MIT): see Lucide-ISC.txt.',
        'Pyodide is loaded from its CDN and is not redistributed here.',
      ].join('\n')
      const body = entries.map((e) => `${'='.repeat(72)}\n${e.name} ${e.version} (${e.license})\n${'='.repeat(72)}\n\n${e.text}`)
      mkdirSync(dirname(out), { recursive: true })
      writeFileSync(out, `${header}\n\n${body.join('\n\n')}\n`)
    },
  }
}

// /x/node_modules/@scope/name/dist/a.js -> /x/node_modules/@scope/name
function packageDir(id: string): string | null {
  const path = id.replace(/^\0/, '').split('?')[0]!
  const marker = `${sep}node_modules${sep}`
  const at = path.lastIndexOf(marker)
  if (at < 0) return null
  const parts = path.slice(at + marker.length).split(sep)
  const name = parts[0]!.startsWith('@') ? parts.slice(0, 2) : parts.slice(0, 1)
  const dir = path.slice(0, at + marker.length) + name.join(sep)
  return existsSync(join(dir, 'package.json')) ? dir : null
}
