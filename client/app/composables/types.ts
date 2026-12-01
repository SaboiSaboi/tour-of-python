export type Files = Record<string, string>

export interface LessonSummary { id: string; title: string; exercise: boolean }
export interface Chapter { id: string; title: string; lessons: LessonSummary[] }
export interface ChallengeSummary { id: string; title: string; difficulty: number; minutes: number | null; concepts: string[] }
export interface Track { id: string; title: string; blurb: string; items: ChallengeSummary[] }
export interface ContentIndex { tour: Chapter[]; challenges: Track[] }

export interface Lesson {
  id: string
  title: string
  markdown: string
  files: Files
  tests: Files
  test: string | null
  solution: Files
}

export interface WorksheetSection { id: string; title: string; prompt: string }

export interface Challenge {
  id: string
  track: string
  meta: {
    title: string
    difficulty?: number
    minutes?: number
    bugs?: number
    concepts?: string[]
    files?: string[]
    test?: string
    explain?: string
    worksheet?: WorksheetSection[]
    checklist?: string[]
  }
  ticket: string
  files: Files
  tests: Files
  support: Files
  hints: string[]
  solution: Files
  why: string
  reference: string
}

export interface TestResult { name: string; passed: boolean; output: string; error: string; hint: string; seconds: number }
export interface TestReport { loaded: boolean; error: string; hint: string; output?: string; tests: TestResult[]; passed: number; total: number }
export interface ScriptReport { ok: boolean; output: string; error: string; hint: string; seconds: number }

export type RunOutcome =
  | { kind: 'test'; report: TestReport }
  | { kind: 'script'; report: ScriptReport }
  | { kind: 'stopped'; message: string }
