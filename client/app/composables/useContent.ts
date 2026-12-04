import DOMPurify from 'dompurify'
import { marked } from 'marked'
import type { Challenge, ContentIndex, Lesson } from './types'

const cache = new Map<string, Promise<unknown>>()

function fetchJson<T>(path: string): Promise<T> {
  const base = useRuntimeConfig().app.baseURL
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(`${base}content/${path}`).then((r) => {
        if (!r.ok) throw new Error(`Couldn't load ${path} (${r.status})`)
        return r.json()
      }),
    )
  }
  return cache.get(path) as Promise<T>
}

export const loadIndex = () => fetchJson<ContentIndex>('index.json')
export const loadLesson = (id: string) => fetchJson<Lesson>(`tour/${id}.json`)
export const loadChallenge = (id: string) => fetchJson<Challenge>(`challenges/${id}.json`)

// Lessons and tickets only need text, code, lists, tables and links. Anything
// else in untrusted Markdown is a way to fake the page (a form asking for an
// API key, a full-screen overlay) or to leak who opened it (a remote image).
const SANITIZE = {
  FORBID_TAGS: ['form', 'input', 'button', 'textarea', 'select', 'option', 'style', 'img', 'svg', 'math', 'iframe', 'video', 'audio', 'source', 'picture'],
  FORBID_ATTR: ['style', 'id', 'name', 'class'],
}

/** Markdown to safe HTML. Every render goes through DOMPurify, including our
 * own content, so a bad pull request can't put a script on the page. */
export function renderMarkdown(md: string): string {
  const html = DOMPurify.sanitize(marked.parse(md, { async: false }) as string, SANITIZE)
  // Site links in content are written from the root ("/challenges"). Prefix
  // the base path so they also work when a fork is served from a subpath,
  // like /tour-of-python/ on a github.io project page.
  const base = useRuntimeConfig().app.baseURL
  return base === '/' ? html : html.replace(/href="\/(?!\/)/g, `href="${base}`)
}
