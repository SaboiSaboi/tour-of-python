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

/** Markdown to safe HTML. Shared links and AI output are untrusted, so every
 * render goes through DOMPurify, including our own content. */
export function renderMarkdown(md: string): string {
  const html = DOMPurify.sanitize(marked.parse(md, { async: false }) as string)
  // Site links in content are written from the root ("/challenges"). Prefix
  // the base path so they also work when a fork is served from a subpath,
  // like /tour-of-python/ on a github.io project page.
  const base = useRuntimeConfig().app.baseURL
  return base === '/' ? html : html.replace(/href="\/(?!\/)/g, `href="${base}`)
}
