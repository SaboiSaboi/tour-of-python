<script setup lang="ts">
import type { RunOutcome } from '~/composables/types'
import { BUILDABLE_TRACKS, ChallengeSchema, verifyChallenge, type Verification } from '~/composables/challengeKit'
import { EXAMPLE_DRAFT, challengeToDraft, draftToChallenge, testFileFor, type BuilderDraft } from '~/composables/builder'

const route = useRoute()
const editSlug = typeof route.query.edit === 'string' ? route.query.edit : ''
const { get, save } = useMyChallenges()
const { status, run } = usePython()

const DRAFT_KEY = 'builder'
const editing = editSlug ? get(editSlug) : undefined
const draft = ref<BuilderDraft>(
  editing ? challengeToDraft(editing.challenge) : { ...EXAMPLE_DRAFT, ...loadDraft<Partial<BuilderDraft>>(DRAFT_KEY, {}) },
)
if (!editing) watch(draft, (d) => saveDraft(DRAFT_KEY, d), { deep: true })

const challenge = computed(() => draftToChallenge(draft.value))
const problems = computed(() => {
  const parsed = ChallengeSchema.safeParse(challenge.value)
  const list = parsed.success ? [] : parsed.error.issues.map((i) => `${i.path.join('.') || 'challenge'}: ${i.message}`)
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(draft.value.module)) list.unshift('Module name: use letters, digits and _ only, like words')
  if (!draft.value.tests.includes(`import`)) list.push('Tests: import the function you test, for example from words import most_common_word')
  return list
})

// Verification goes stale as soon as anything changes.
const verification = ref<Verification | null>(null)
const checking = ref(false)
watch(draft, () => (verification.value = null), { deep: true })

async function check() {
  if (problems.value.length || checking.value) return
  checking.value = true
  try {
    verification.value = await verifyChallenge(challenge.value, run)
    shownResult.value = verification.value.solution.ok ? 'starter' : 'solution'
  } finally {
    checking.value = false
  }
}

const shownResult = ref<'starter' | 'solution'>('starter')
const shownOutcome = computed<RunOutcome | null>(() => (verification.value ? verification.value[shownResult.value].outcome : null))

const savedSlug = ref(editSlug)
function keep(andPlay = false) {
  if (problems.value.length) return
  if (!savedSlug.value) track('challenge-built', challenge.value.track)
  savedSlug.value = save(challenge.value, editing?.origin ?? 'built', Boolean(verification.value?.ok), savedSlug.value || undefined)
  if (andPlay) navigateTo(`/mine/${savedSlug.value}`)
}

function startOver() {
  draft.value = { ...EXAMPLE_DRAFT }
  savedSlug.value = ''
}

type CodeTab = 'starter' | 'solution' | 'tests'
const codeTab = ref<CodeTab>('starter')
const codeTabs = computed(() => [
  { key: 'starter' as const, label: `${draft.value.module}.py`, note: 'What the learner starts with' },
  { key: 'solution' as const, label: `solution`, note: 'Your fixed or finished version' },
  { key: 'tests' as const, label: testFileFor(draft.value.module), note: 'Read-only for the learner' },
])
const trackHelp: Record<string, string> = {
  debugging: 'Plant a few bugs in working code. Tests must be correct. Set how many bugs you planted.',
  performance: 'Code that gives the right answer too slowly. Add a speed test with grows_like and a worst-case input.',
  algorithms: 'A problem and an empty function. Ask the learner to explain their approach before the solution unlocks.',
}

useHead({ title: 'Build a challenge · Tour of Python' })
</script>

<template>
  <div class="grid w-full grid-cols-[minmax(0,1fr)] gap-6 p-4 lg:h-full lg:grid-cols-[minmax(340px,0.85fr)_minmax(0,1.15fr)]">
    <section class="min-w-0 lg:overflow-auto lg:pr-1">
      <div class="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h1 class="text-2xl font-bold tracking-tight">{{ editing ? 'Edit challenge' : 'Build a challenge' }}</h1>
          <p class="mt-1 max-w-[60ch] text-sm text-muted">
            Write it here and check it in your browser. A good challenge has a starter that fails and a solution that passes. Then
            play it, share it as a link, or download it and open a pull request.
          </p>
        </div>
        <button v-if="!editing" class="btn btn-quiet" @click="startOver"><AppIcon name="reset" :size="14" /> Start from the example</button>
      </div>

      <fieldset class="mt-5">
        <legend class="label">Track</legend>
        <div class="flex flex-wrap gap-1" role="radiogroup">
          <label
            v-for="t in BUILDABLE_TRACKS"
            :key="t"
            class="cursor-pointer rounded-md border px-3 py-1.5 text-sm capitalize has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
            :class="draft.track === t ? 'border-accent bg-accent-soft' : 'border-line text-muted hover:text-ink'"
          >
            <input v-model="draft.track" type="radio" name="track" :value="t" class="sr-only" />{{ t }}
          </label>
        </div>
        <p class="mt-1.5 text-[13px] text-muted">{{ trackHelp[draft.track] }}</p>
      </fieldset>

      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <div class="sm:col-span-2">
          <label for="b-title" class="label">Title</label>
          <input id="b-title" v-model="draft.title" class="field" maxlength="200" />
        </div>
        <div>
          <label for="b-module" class="label">Module name</label>
          <input id="b-module" v-model="draft.module" class="field font-mono" spellcheck="false" />
          <p class="mt-1 text-xs text-muted">Files: {{ draft.module }}.py and {{ testFileFor(draft.module) }}</p>
        </div>
        <div>
          <label for="b-concepts" class="label">Concepts</label>
          <input id="b-concepts" v-model="draft.concepts" class="field" placeholder="sorting, edge cases" />
          <p class="mt-1 text-xs text-muted">Comma separated</p>
        </div>
        <div class="grid grid-cols-3 gap-3 sm:col-span-2">
          <div>
            <label for="b-diff" class="label">Difficulty</label>
            <select id="b-diff" v-model.number="draft.difficulty" class="field">
              <option :value="1">1 Easy</option>
              <option :value="2">2 Medium</option>
              <option :value="3">3 Hard</option>
            </select>
          </div>
          <div>
            <label for="b-min" class="label">Minutes</label>
            <input id="b-min" v-model.number="draft.minutes" type="number" min="1" max="240" class="field tabular" />
          </div>
          <div v-if="draft.track === 'debugging'">
            <label for="b-bugs" class="label">Bugs planted</label>
            <input id="b-bugs" v-model.number="draft.bugs" type="number" min="1" max="50" class="field tabular" />
          </div>
        </div>
      </div>

      <div class="mt-4">
        <label for="b-ticket" class="label">Ticket</label>
        <p class="mb-1 text-xs text-muted">What the learner reads. Markdown. Plain, short sentences.</p>
        <textarea id="b-ticket" v-model="draft.ticket" rows="10" class="field font-mono text-[13px]" spellcheck="true" />
      </div>
      <div class="mt-4">
        <label for="b-hints" class="label">Hints</label>
        <p class="mb-1 text-xs text-muted">One per line. Shown one at a time, from gentle to specific.</p>
        <textarea id="b-hints" v-model="draft.hints" rows="3" class="field" />
      </div>
      <div class="mt-4">
        <label for="b-why" class="label">Why the solution works</label>
        <p class="mb-1 text-xs text-muted">Shown with the solution. For debugging, say what each bug was.</p>
        <textarea id="b-why" v-model="draft.why" rows="4" class="field font-mono text-[13px]" />
      </div>
      <div class="mt-4 pb-6">
        <label for="b-explain" class="label">Explain prompt <span class="font-normal text-muted">(optional)</span></label>
        <p class="mb-1 text-xs text-muted">If set, the learner must explain their approach before the solution unlocks.</p>
        <input id="b-explain" v-model="draft.explain" class="field" />
      </div>
    </section>

    <section class="flex min-h-0 flex-col gap-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap gap-1" role="tablist" aria-label="Code">
          <button
            v-for="t in codeTabs"
            :key="t.key"
            role="tab"
            :aria-selected="codeTab === t.key"
            :title="t.note"
            class="cursor-pointer rounded-md border px-2.5 py-1 font-mono text-[13px]"
            :class="codeTab === t.key ? 'border-accent bg-accent-soft text-ink' : 'border-line text-muted hover:text-ink'"
            @click="codeTab = t.key"
          >
            {{ t.label }}
          </button>
        </div>
        <span class="text-[13px] text-muted">{{ codeTabs.find((t) => t.key === codeTab)?.note }}</span>
      </div>
      <div class="h-[55vh] min-h-0 overflow-hidden rounded-lg border border-line lg:h-auto lg:flex-[1.3]">
        <CodeEditor v-model="draft[codeTab]" :label="codeTabs.find((t) => t.key === codeTab)?.label" @run="check" />
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button class="btn btn-primary" :disabled="checking || status === 'loading' || problems.length > 0" @click="check">
          <AppIcon name="check" :size="14" /> {{ checking ? 'Checking…' : 'Check challenge' }}
        </button>
        <button class="btn" :disabled="problems.length > 0" @click="keep(true)"><AppIcon name="play" :size="14" /> Save and play</button>
        <button class="btn btn-quiet" :disabled="problems.length > 0" @click="keep()">{{ savedSlug ? 'Saved. Save again' : 'Save' }}</button>
        <span class="ml-auto flex gap-1"><ShareActions v-if="!problems.length" :challenge="challenge" /></span>
      </div>

      <div v-if="problems.length" class="callout-bad">
        <p class="font-semibold">Fix these first</p>
        <ul class="mt-1 list-disc pl-5">
          <li v-for="p in problems" :key="p">{{ p }}</li>
        </ul>
      </div>
      <div v-else-if="status === 'loading'" class="text-[13px] text-muted">Loading Python… (about 10 MB the first time)</div>
      <PythonLoadError v-else-if="status === 'failed'" class="!m-0" />

      <template v-if="verification">
        <div :class="verification.ok ? 'callout-good' : 'callout-bad'">
          <p class="font-semibold">
            {{ verification.ok ? 'Ready. The starter fails and the solution passes.' : 'Not ready yet.' }}
          </p>
          <div class="mt-1 grid gap-1 sm:grid-cols-2">
            <button
              class="flex cursor-pointer items-start gap-1.5 rounded-md border px-2 py-1 text-left"
              :class="shownResult === 'starter' ? 'border-ink/30' : 'border-transparent'"
              @click="shownResult = 'starter'"
            >
              <AppIcon :name="verification.starter.ok ? 'check' : 'x'" :size="14" class="mt-0.5" />
              <span>Starter should fail: {{ verification.starter.summary }}</span>
            </button>
            <button
              class="flex cursor-pointer items-start gap-1.5 rounded-md border px-2 py-1 text-left"
              :class="shownResult === 'solution' ? 'border-ink/30' : 'border-transparent'"
              @click="shownResult = 'solution'"
            >
              <AppIcon :name="verification.solution.ok ? 'check' : 'x'" :size="14" class="mt-0.5" />
              <span>Solution should pass: {{ verification.solution.summary }}</span>
            </button>
          </div>
        </div>
        <div class="h-64 min-h-0 overflow-hidden rounded-lg border border-line bg-panel lg:h-auto lg:flex-1">
          <OutputPanel :outcome="shownOutcome" :running="false" />
        </div>
      </template>
      <p v-else-if="!problems.length" class="text-[13px] text-muted">
        Tests can use <code class="font-mono">eq</code>, <code class="font-mono">close</code>, <code class="font-mono">raises</code> and
        <code class="font-mono">grows_like</code> from <code class="font-mono">checks</code>. Ctrl/Cmd + Enter in the editor checks the challenge.
      </p>
    </section>
  </div>
</template>
