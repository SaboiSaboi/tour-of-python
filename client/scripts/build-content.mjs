// Turns ../content and ../runner into JSON files under public/content,
// which the app fetches at runtime. Run with: npm run content
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
const contentDir = join(root, 'content')
const outDir = join(root, 'client', 'public', 'content')

const TRACKS = [
  { id: 'debugging', title: 'Debugging', blurb: 'The tests are right, but the code has bugs. Find them and fix them without changing anything else.' },
  { id: 'performance', title: 'Performance', blurb: 'The code gives the right answer, but too slowly. Find what makes it slow and fix it.' },
  { id: 'algorithms', title: 'Algorithms', blurb: 'Solve a classic interview problem from an empty function, then explain how fast your answer runs.' },
  { id: 'design', title: 'System design', blurb: 'Learn how to answer a design question, step by step, through a worked example.' },
]

const read = (p) => readFileSync(p, 'utf8')
const readJson = (p, fallback) => (existsSync(p) ? JSON.parse(read(p)) : fallback)
const dirs = (p) => readdirSync(p).filter((n) => statSync(join(p, n)).isDirectory()).sort()
const pyFiles = (p) => (existsSync(p) ? readdirSync(p).filter((n) => n.endsWith('.py')).sort() : [])
const titleOf = (md) => (md.match(/^#\s+(.+)$/m) || [, 'Untitled'])[1].trim()

function filesFrom(folder, names) {
  return Object.fromEntries(names.map((n) => [n, read(join(folder, n))]))
}

function write(rel, data) {
  const path = join(outDir, rel)
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, JSON.stringify(data))
}

rmSync(outDir, { recursive: true, force: true })
mkdirSync(outDir, { recursive: true })
cpSync(join(root, 'runner', 'runner.py'), join(outDir, 'runner', 'runner.py'))
cpSync(join(root, 'runner', 'checks.py'), join(outDir, 'runner', 'checks.py'))

// Tour: content/tour/<chapter>/<lesson>/{lesson.md, main.py, test_main.py?, solution/main.py?}
const tour = []
for (const chapter of dirs(join(contentDir, 'tour'))) {
  const chapterDir = join(contentDir, 'tour', chapter)
  const { title } = readJson(join(chapterDir, 'chapter.json'), { title: chapter })
  const lessons = []
  for (const lesson of dirs(chapterDir)) {
    const dir = join(chapterDir, lesson)
    const markdown = read(join(dir, 'lesson.md'))
    const all = pyFiles(dir)
    const tests = all.filter((n) => n.startsWith('test_'))
    const item = {
      id: `${chapter}/${lesson}`,
      title: titleOf(markdown),
      markdown,
      files: filesFrom(dir, all.filter((n) => !n.startsWith('test_'))),
      tests: filesFrom(dir, tests),
      test: tests[0] || null,
      solution: filesFrom(join(dir, 'solution'), pyFiles(join(dir, 'solution'))),
    }
    write(`tour/${chapter}/${lesson}.json`, item)
    lessons.push({ id: item.id, title: item.title, exercise: Boolean(item.test) })
  }
  tour.push({ id: chapter, title, lessons })
}

// Challenges: content/challenges/<track>/<slug>/{meta.json, TICKET.md, *.py, hints.json, solution/, reference.md}
const challenges = []
for (const track of TRACKS) {
  const trackDir = join(contentDir, 'challenges', track.id)
  const items = []
  for (const slug of existsSync(trackDir) ? dirs(trackDir) : []) {
    const dir = join(trackDir, slug)
    const meta = readJson(join(dir, 'meta.json'), {})
    const editable = meta.files || []
    const tests = meta.test ? [meta.test] : []
    const optional = (name) => (existsSync(join(dir, name)) ? read(join(dir, name)) : '')
    const item = {
      id: `${track.id}/${slug}`,
      track: track.id,
      meta,
      ticket: read(join(dir, 'TICKET.md')),
      files: filesFrom(dir, editable),
      tests: filesFrom(dir, tests),
      // Read-only helper files the code imports (any other .py that isn't a test).
      support: filesFrom(dir, pyFiles(dir).filter((n) => !editable.includes(n) && !tests.includes(n))),
      hints: readJson(join(dir, 'hints.json'), []),
      solution: filesFrom(join(dir, 'solution'), pyFiles(join(dir, 'solution'))),
      why: existsSync(join(dir, 'solution', 'WHY.md')) ? read(join(dir, 'solution', 'WHY.md')) : '',
      reference: optional('reference.md'),
    }
    write(`challenges/${track.id}/${slug}.json`, item)
    items.push({
      id: item.id,
      title: meta.title || slug,
      difficulty: meta.difficulty || 1,
      minutes: meta.minutes || null,
      concepts: meta.concepts || [],
    })
  }
  challenges.push({ ...track, items })
}

write('index.json', { tour, challenges })
const count = tour.reduce((n, c) => n + c.lessons.length, 0)
console.log(`content: ${count} tour lessons, ${challenges.reduce((n, t) => n + t.items.length, 0)} challenges`)
