import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { Marked } from 'marked'

// The app is a client-side SPA (ssr: false), so every prerendered page starts as
// the same empty shell. Search engines and link previews (Slack, LinkedIn, X)
// often don't run JavaScript, so this fills each page at build time with its
// own title, description, canonical URL, preview tags and readable text, and
// writes sitemap.xml and robots.txt. Vue replaces the text when the app mounts.

const SITE_NAME = 'Tour of Python'
const contentDir = join(import.meta.dirname, '..', 'public', 'content')

type Page = { title: string; description: string; body?: string; noindex?: boolean }

const STATIC: Record<string, Page> = {
  '/': {
    title: 'Tour of Python: free Python interview practice in your browser',
    description:
      'A Go-tour-style brush-up for Python interviews. Short lessons you run in the browser, plus debugging, performance, algorithms and system design challenges. Free and open source, no account.',
  },
  '/tour': {
    title: `The tour · ${SITE_NAME}`,
    description: 'Short pages, one Python idea each, from values and types to async code and interview patterns. Run and change the code on every page.',
  },
  '/challenges': {
    title: `Challenges · ${SITE_NAME}`,
    description: 'Interview-style Python problems in debugging, performance and algorithms, each with a target time and an interview mode, plus a step-by-step system design walkthrough.',
  },
  '/interview': {
    title: `Practice interview · ${SITE_NAME}`,
    description: 'Paste a job description and get practice interview rounds for that job, checked in your browser. Works with any AI chat. No key needed.',
  },
  '/about': {
    title: `About · ${SITE_NAME}`,
    description: 'Why Tour of Python exists, what is in it, and how it runs Python in your browser. Free and open source.',
  },
  '/create': { title: `Build a challenge · ${SITE_NAME}`, description: 'Write your own Python challenge with tests, and share it as a link.' },
  '/mine': { title: `My challenges · ${SITE_NAME}`, description: 'Challenges you built or saved in this browser.', noindex: true },
  '/play': { title: `Shared challenge · ${SITE_NAME}`, description: 'A Python challenge someone shared with you.', noindex: true },
}

// Repo content is reviewed, but this HTML ships without DOMPurify, so raw HTML
// in Markdown is escaped and only plain links are kept.
const md = new Marked({
  renderer: {
    html: ({ text }) => escapeHtml(text),
    link({ href, tokens }) {
      const label = this.parser.parseInline(tokens)
      return /^(https?:\/\/|\/(?!\/)|#)/.test(href) ? `<a href="${escapeHtml(href)}">${label}</a>` : label
    },
  },
})

function readJson<T>(path: string): T {
  return JSON.parse(readFileSync(join(contentDir, path), 'utf8'))
}

function pageFor(route: string): Page | null {
  const path = route.replace(/(\/index\.html|\/)$/, '') || '/'
  if (STATIC[path]) return { ...STATIC[path], body: STATIC[path].noindex ? undefined : staticBody(path, STATIC[path]) }
  let m = path.match(/^\/tour\/([^/]+\/[^/]+)$/)
  if (m) {
    const lesson = readJson<{ title: string; markdown: string }>(`tour/${m[1]}.json`)
    return { title: `${lesson.title} · ${SITE_NAME}`, description: summary(lesson.markdown), body: md.parse(lesson.markdown) as string }
  }
  m = path.match(/^\/challenges\/([^/]+\/[^/]+)$/)
  if (m) {
    const c = readJson<{ meta: { title: string }; ticket: string }>(`challenges/${m[1]}.json`)
    return { title: `${c.meta.title} · ${SITE_NAME}`, description: summary(c.ticket), body: md.parse(c.ticket) as string }
  }
  return null
}

type Index = {
  tour: { title: string; lessons: { id: string; title: string }[] }[]
  challenges: { title: string; blurb: string; items: { id: string; title: string }[] }[]
}

/** A heading, the description and, for the contents pages, links to every page. */
function staticBody(path: string, page: Page): string {
  const index = readJson<Index>('index.json')
  const link = (href: string, text: string) => `<li><a href="${href}/">${escapeHtml(text)}</a></li>`
  const tour = index.tour.map((c) => `<h2>${escapeHtml(c.title)}</h2><ul>${c.lessons.map((l) => link(`/tour/${l.id}`, l.title)).join('')}</ul>`).join('')
  const challenges = index.challenges
    .map((t) => `<h2>${escapeHtml(t.title)}</h2><p>${escapeHtml(t.blurb)}</p><ul>${t.items.map((i) => link(`/challenges/${i.id}`, i.title)).join('')}</ul>`)
    .join('')
  const intro = `<h1>${escapeHtml(path === '/' ? SITE_NAME : page.title.replace(` · ${SITE_NAME}`, ''))}</h1><p>${escapeHtml(page.description)}</p>`
  const nav = `<ul>${link('/tour', 'The tour')}${link('/challenges', 'Challenges')}${link('/interview', 'Practice interview')}${link('/about', 'About')}</ul>`
  if (path === '/tour') return intro + tour
  if (path === '/challenges') return intro + challenges
  return intro + (path === '/' ? nav : '')
}

/** The first real paragraph of a Markdown page, as plain text, about 155 characters. */
function summary(markdown: string): string {
  const para =
    markdown
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .find((p) => p && !/^(#|```|[-*] |\d+\. |\||>|Target time)/.test(p)) ?? ''
  const text = para
    .replace(/`([^`]*)`/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  return text.length <= 155 ? text : `${text.slice(0, 152).replace(/\s+\S*$/, '')}…`
}

function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Rewrites one prerendered HTML page. */
export function seoHtml(html: string, route: string, siteUrl: string): string {
  const page = pageFor(route)
  if (!page) return html
  const url = `${siteUrl}${route === '/' ? '/' : route.replace(/\/?$/, '/')}`
  const t = escapeHtml(page.title)
  const d = escapeHtml(page.description)
  const head = [
    `<meta name="description" content="${d}">`,
    page.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`,
    `<meta property="og:site_name" content="${SITE_NAME}">`,
    '<meta property="og:type" content="website">',
    `<meta property="og:title" content="${t}">`,
    `<meta property="og:description" content="${d}">`,
    `<meta property="og:url" content="${url}">`,
    '<meta name="twitter:card" content="summary">',
  ].join('')
  let out = html
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/<meta name="description"[^>]*>/, '')
    .replace('</head>', `${head}</head>`)
  if (page.body) {
    // With JavaScript on, the app replaces this text on mount; hide it until
    // then so it doesn't flash unstyled. Without JavaScript it stays readable.
    const hide = '<script>document.documentElement.dataset.js=""</script><style>[data-js] #__nuxt>main{display:none}</style>'
    out = out
      .replace('</head>', `${hide}</head>`)
      .replace('<div id="__nuxt"></div>', `<div id="__nuxt"><main><article>${page.body}</article></main></div>`)
  }
  return out
}

/** Writes sitemap.xml and robots.txt into the built site. */
export function writeSitemap(publicDir: string, routes: string[], siteUrl: string) {
  const urls = ['/', ...routes]
    .filter((r, i, all) => all.indexOf(r) === i)
    .filter((r) => !pageFor(r)?.noindex)
    .map((r) => `  <url><loc>${siteUrl}${r === '/' ? '/' : r.replace(/\/?$/, '/')}</loc></url>`)
  writeFileSync(
    join(publicDir, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
  )
  writeFileSync(join(publicDir, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`)
}
