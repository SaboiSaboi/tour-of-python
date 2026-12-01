import { existsSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import { licenseNotices } from './scripts/license-notices'
import { seoHtml, writeSitemap } from './scripts/seo'

// Every lesson and challenge route, so static hosts (GitHub Pages, nginx)
// serve each one with a 200 instead of a 404 fallback.
function contentRoutes(): string[] {
  const root = join(import.meta.dirname, '..', 'content')
  const dirs = (p: string): string[] => (existsSync(p) ? readdirSync(p).filter((n) => statSync(join(p, n)).isDirectory()) : [])
  const tour = dirs(join(root, 'tour')).flatMap((c) => dirs(join(root, 'tour', c)).map((l) => `/tour/${c}/${l}`))
  const challenges = dirs(join(root, 'challenges')).flatMap((t) => dirs(join(root, 'challenges', t)).map((s) => `/challenges/${t}/${s}`))
  return [...tour, ...challenges]
}

// Canonical links, preview tags and the sitemap use this. Forks set SITE_URL.
const siteUrl = (process.env.SITE_URL || 'https://tourofpython.dev').replace(/\/$/, '')
const pageRoutes = ['/tour', '/challenges', '/interview', '/about', '/create', '/mine', '/play']

// The whole app runs in the browser (Python too, via Pyodide), so there is no
// server rendering. `npm run generate` produces a static site.
export default defineNuxtConfig({
  compatibilityDate: '2026-11-01',
  ssr: false,
  devtools: { enabled: false },
  css: ['~/assets/main.css'],
  vite: {
    plugins: [tailwindcss(), licenseNotices()],
  },
  nitro: {
    prerender: { routes: contentRoutes() },
  },
  hooks: {
    // Each prerendered page gets its own title, description and text, for
    // search engines and link previews (see scripts/seo.ts).
    'nitro:init'(nitro) {
      nitro.hooks.hook('prerender:generate', (route) => {
        if (typeof route.contents === 'string' && route.fileName?.endsWith('.html')) route.contents = seoHtml(route.contents, route.route, siteUrl)
      })
      nitro.hooks.hook('prerender:done', () => writeSitemap(nitro.options.output.publicDir, [...pageRoutes, ...contentRoutes()], siteUrl))
    },
  },
  runtimeConfig: {
    public: {
      // Override with NUXT_PUBLIC_REPO_URL when building a fork.
      repoUrl: 'https://github.com/SaboiSaboi/tour-of-python',
      // Usage counts collector (analytics/ in the repo), like
      // https://<worker>/e. Empty means off (local dev, forks). Set
      // NUXT_PUBLIC_ANALYTICS_URL at build time to turn it on.
      analyticsUrl: '',
    },
  },
  app: {
    head: {
      title: 'Tour of Python',
      htmlAttrs: { lang: 'en' },
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content:
            'Free, open-source Python interview practice that runs in your browser. Lessons, debugging, performance, algorithms and system design challenges.',
        },
      ],
      // In the static HTML (not added by JS), with the base path baked in, so
      // browsers never fall back to /favicon.ico at the host root.
      link: [{ rel: 'icon', type: 'image/svg+xml', href: `${process.env.NUXT_APP_BASE_URL || '/'}favicon.svg` }],
      script: [
        {
          // Apply the saved theme before the first paint, so dark mode doesn't flash.
          innerHTML:
            "try{var t=localStorage.getItem('top:theme');if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}",
          tagPosition: 'head',
        },
      ],
    },
  },
})
