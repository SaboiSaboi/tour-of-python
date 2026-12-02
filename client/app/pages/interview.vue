<script setup lang="ts">
import type { Challenge } from '~/composables/types'
import { verifyChallenge } from '~/composables/challengeKit'
import {
  INTERVIEW_MODELS,
  InterviewError,
  buildPastePrompt,
  generateWithClaude,
  parsePastedInterview,
  roundToChallenge,
  type Interview,
  type InterviewModel,
} from '~/composables/interview'

const { run, status: pyStatus } = usePython()
const { save } = useMyChallenges()

// Inputs, kept as a draft so a reload doesn't lose a pasted job description.
const saved = loadDraft('interview:input', { jobDescription: '', aboutMe: '', rounds: 3, model: 'claude-opus-5-5' as InterviewModel })
const jobDescription = ref(saved.jobDescription)
const aboutMe = ref(saved.aboutMe)
const roundCount = ref(saved.rounds)
const model = ref<InterviewModel>(saved.model)
watch([jobDescription, aboutMe, roundCount, model], () =>
  saveDraft('interview:input', { jobDescription: jobDescription.value, aboutMe: aboutMe.value, rounds: roundCount.value, model: model.value }),
)
const request = computed(() => ({ jobDescription: jobDescription.value, aboutMe: aboutMe.value, rounds: roundCount.value }))
const jdReady = computed(() => jobDescription.value.trim().length >= 80)

// Default path: any AI chat, copy and paste. No account, no key.
const pastePrompt = computed(() => buildPastePrompt(request.value))
const pasted = ref('')
const promptCopied = ref(false)
const error = ref('')
async function copyPrompt() {
  try {
    await navigator.clipboard.writeText(pastePrompt.value)
    promptCopied.value = true
    track('interview-prompt-copied')
    setTimeout(() => (promptCopied.value = false), 2000)
  } catch {
    error.value = 'Copy failed. Open "Show the prompt", select it, and copy it by hand.'
  }
}
async function usePasted() {
  error.value = ''
  try {
    await accept(parsePastedInterview(pasted.value))
    track('interview-generated', 'paste')
    pasted.value = ''
  } catch (err) {
    error.value = err instanceof Error ? err.message : String(err)
  }
}

// Optional shortcut: the learner's own Anthropic key. In memory, and in
// localStorage only if they ask.
const KEY_STORE = 'top:interview:key'
const apiKey = ref('')
const rememberKey = ref(false)
try {
  apiKey.value = localStorage.getItem(KEY_STORE) || ''
  rememberKey.value = Boolean(apiKey.value)
} catch {
  /* storage blocked */
}
watch([apiKey, rememberKey], () => {
  try {
    if (rememberKey.value && apiKey.value) localStorage.setItem(KEY_STORE, apiKey.value)
    else localStorage.removeItem(KEY_STORE)
  } catch {
    /* ignore */
  }
})
const busy = ref(false)
const chars = ref(0)
let abort: AbortController | null = null
async function useKey() {
  if (!jdReady.value || !apiKey.value.trim() || busy.value) return
  busy.value = true
  error.value = ''
  chars.value = 0
  abort = new AbortController()
  try {
    await accept(
      await generateWithClaude({
        apiKey: apiKey.value.trim(),
        model: model.value,
        request: request.value,
        signal: abort.signal,
        onProgress: (n) => (chars.value = n),
      }),
    )
    track('interview-generated', 'own-key')
  } catch (err) {
    error.value = err instanceof InterviewError ? err.message : `Something went wrong: ${String(err)}`
  } finally {
    busy.value = false
    abort = null
  }
}

// Results: every round is checked in this browser before it's offered.
type RoundState = { title: string; track: string; why: string; status: 'checking' | 'ready' | 'failed'; note: string; challenge?: Challenge }
const last = loadDraft<{ focus: string; rounds: RoundState[] }>('interview:last', { focus: '', rounds: [] })
const focus = ref(last.focus)
const rounds = ref<RoundState[]>(
  last.rounds.map((r) => (r.status === 'checking' ? { ...r, status: 'failed', note: 'The check was interrupted. Open it in the builder to check it.' } : r)),
)
watch([focus, rounds], () => saveDraft('interview:last', { focus: focus.value, rounds: rounds.value }), { deep: true })

async function accept(result: Interview) {
  focus.value = result.focus
  rounds.value = result.rounds.map((r) => ({ title: r.title, track: r.track, why: r.why_this_round, status: 'checking', note: 'Waiting to be checked…' }))
  for (const [i, r] of result.rounds.entries()) {
    const { challenge, problem } = roundToChallenge(r)
    const base = rounds.value[i]!
    if (!challenge) {
      rounds.value[i] = { ...base, status: 'failed', note: problem ?? 'Invalid round.' }
      continue
    }
    rounds.value[i] = { ...base, note: 'Checking: the starter should fail and the solution should pass…', challenge }
    const v = await verifyChallenge(challenge, run)
    rounds.value[i] = v.ok
      ? { ...base, status: 'ready', note: 'Checked: the starter fails and the solution passes.', challenge }
      : {
          ...base,
          status: 'failed',
          note: !v.solution.ok ? `The solution failed its own tests (${v.solution.summary}).` : `The starter already passes (${v.starter.summary}).`,
          challenge,
        }
  }
}

const readyRounds = computed(() => rounds.value.filter((r) => r.status === 'ready' && r.challenge))
const checking = computed(() => rounds.value.some((r) => r.status === 'checking'))

/** Save the ready rounds and open round 1 with the interview clock running. */
function start() {
  const slugs = readyRounds.value.map((r) => save(r.challenge!, 'interview', true))
  if (!slugs.length) return
  track('interview-started', String(slugs.length))
  const [first, ...rest] = slugs
  navigateTo({ path: `/mine/${first}`, query: { round: '1', of: String(slugs.length), next: rest.join(','), interview: '1' } })
}

function fix(i: number) {
  const r = rounds.value[i]
  if (!r?.challenge) return
  navigateTo(`/create?edit=${save(r.challenge, 'interview', false)}`)
}

function clearAll() {
  focus.value = ''
  rounds.value = []
}

useHead({ title: 'Practice interview · Tour of Python' })
</script>

<template>
  <div class="page grid gap-12 lg:grid-cols-[minmax(0,1fr)_17rem]">
    <div class="min-w-0 max-w-3xl">
    <h1 class="text-3xl font-bold tracking-tight">Practice interview</h1>
    <p class="mt-2 max-w-[64ch] text-muted">
      Paste the job you're applying for. An AI writes the coding rounds that job's interviewers would likely set, in that job's
      world. Each round is checked in your browser, then you take them one after another against the clock. You don't need an
      account or an API key: any AI chat works.
    </p>

    <section class="mt-8">
      <h2 class="text-lg font-semibold">1. The job</h2>
      <label for="jd" class="label mt-3">Job description</label>
      <textarea id="jd" v-model="jobDescription" rows="9" class="field" placeholder="Paste the whole posting: responsibilities, requirements, the tech stack." />
      <p class="mt-1 text-xs text-muted">
        <template v-if="!jdReady">Paste at least a few lines so the rounds can be specific.</template>
        <template v-else>Stays in this browser, except for the copy you give your AI.</template>
      </p>
      <div class="mt-4 grid gap-4 sm:grid-cols-[1fr_10rem]">
        <div>
          <label for="about" class="label">About you <span class="font-normal text-muted">(optional)</span></label>
          <input id="about" v-model="aboutMe" class="field" placeholder="For example: two years of Django, rusty on algorithms" />
        </div>
        <div>
          <label for="rounds" class="label">Rounds</label>
          <select id="rounds" v-model.number="roundCount" class="field">
            <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
          </select>
        </div>
      </div>
    </section>

    <section class="mt-10">
      <h2 class="text-lg font-semibold">2. Ask your AI</h2>
      <ol class="mt-3 grid gap-4">
        <li class="grid gap-2">
          <p class="text-sm">
            <strong>Copy the prompt</strong> and paste it into any AI chat: ChatGPT, Claude, Gemini, a local model. Free plans work.
            Stronger models write better rounds.
          </p>
          <div class="flex flex-wrap items-start gap-2">
            <button class="btn btn-primary" :disabled="!jdReady" @click="copyPrompt">
              <AppIcon :name="promptCopied ? 'check' : 'copy'" :size="14" /> {{ promptCopied ? 'Prompt copied' : 'Copy the prompt' }}
            </button>
            <details class="min-w-0 flex-1 text-sm">
              <summary class="cursor-pointer py-1.5 text-muted">Show the prompt</summary>
              <pre class="mt-2 max-h-72 overflow-auto rounded-lg border border-line bg-sunken p-3 font-mono text-xs whitespace-pre-wrap">{{ pastePrompt }}</pre>
            </details>
          </div>
        </li>
        <li class="grid gap-2">
          <label for="pasted" class="text-sm"><strong>Paste the whole reply</strong> here.</label>
          <textarea id="pasted" v-model="pasted" rows="6" class="field font-mono text-[13px]" placeholder="{ &quot;focus&quot;: ... }" />
          <div>
            <button class="btn btn-primary" :disabled="!pasted.trim()" @click="usePasted">Check the rounds</button>
          </div>
        </li>
      </ol>

      <details class="mt-6 rounded-xl border border-line bg-panel px-4 py-3">
        <summary class="cursor-pointer text-sm font-semibold">Or use an Anthropic API key <span class="font-normal text-muted">(optional, skips the copy and paste)</span></summary>
        <div class="mt-4 grid gap-4">
          <div class="grid gap-4 sm:grid-cols-[1fr_16rem]">
            <div>
              <label for="key" class="label">API key</label>
              <input id="key" v-model="apiKey" type="password" autocomplete="off" spellcheck="false" class="field font-mono" placeholder="sk-ant-..." />
              <label class="mt-1.5 flex items-center gap-2 text-[13px] text-muted">
                <input v-model="rememberKey" type="checkbox" class="accent-accent" /> Remember it on this device
              </label>
            </div>
            <div>
              <label for="model" class="label">Model</label>
              <select id="model" v-model="model" class="field">
                <option v-for="m in INTERVIEW_MODELS" :key="m.id" :value="m.id">{{ m.label }}: {{ m.note }}</option>
              </select>
            </div>
          </div>
          <p class="flex items-start gap-2 text-[13px] text-muted">
            <AppIcon name="key" :size="14" class="mt-0.5" />
            <span>
              The key goes straight from this browser to api.anthropic.com. There is no Tour of Python server to send it to. Usage is
              billed to your Anthropic account. Use a key with a spend limit, and don't save it on a shared computer.
            </span>
          </p>
          <div class="flex flex-wrap items-center gap-2">
            <button class="btn" :disabled="busy || !jdReady || !apiKey.trim()" @click="useKey">
              <AppIcon name="play" :size="14" /> {{ busy ? 'Writing…' : 'Write my interview' }}
            </button>
            <button v-if="busy" class="btn" @click="abort?.abort()"><AppIcon name="stop" :size="14" /> Stop</button>
            <span v-if="busy" class="tabular text-[13px] text-muted" aria-live="polite">
              {{ chars ? `Writing… ${chars.toLocaleString()} characters so far` : 'Reading the job… this can take a minute or two.' }}
            </span>
          </div>
        </div>
      </details>

      <p v-if="error" class="callout-bad mt-4" role="alert">{{ error }}</p>
    </section>

    <section v-if="rounds.length" class="mt-12 border-t border-line pt-8" data-testid="rounds">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-2xl font-bold tracking-tight">Your interview</h2>
        <button class="btn btn-quiet" @click="clearAll"><AppIcon name="x" :size="14" /> Clear</button>
      </div>
      <p v-if="focus" class="mt-2 max-w-[68ch]">{{ focus }}</p>
      <p v-if="pyStatus === 'loading'" class="mt-1 text-[13px] text-muted">Loading Python to check the rounds… (about 10 MB the first time)</p>
      <PythonLoadError v-else-if="pyStatus === 'failed'" class="!mx-0" />

      <ol class="mt-4 grid gap-2">
        <li v-for="(r, i) in rounds" :key="i" class="rounded-xl border border-line bg-panel px-4 py-3">
          <div class="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span class="tabular text-[13px] text-muted">Round {{ i + 1 }}</span>
            <span class="font-semibold">{{ r.title }}</span>
            <span class="text-[13px] text-muted capitalize">{{ r.track }}</span>
            <span v-if="r.challenge?.meta.minutes" class="tabular text-[13px] text-muted">{{ r.challenge.meta.minutes }} min</span>
            <span
              class="ml-auto inline-flex items-center gap-1 text-[13px] font-semibold"
              :class="{ 'text-good': r.status === 'ready', 'text-bad': r.status === 'failed', 'text-muted': r.status === 'checking' }"
            >
              <AppIcon v-if="r.status !== 'checking'" :name="r.status === 'ready' ? 'check' : 'alert'" :size="13" />
              {{ r.status === 'ready' ? 'Ready' : r.status === 'failed' ? 'Failed its check' : 'Checking' }}
            </span>
          </div>
          <p class="mt-1 text-sm text-muted">{{ r.why }}</p>
          <p v-if="r.status !== 'ready'" class="mt-1 text-[13px] text-muted">{{ r.note }}</p>
          <button v-if="r.status === 'failed' && r.challenge" class="btn mt-2" @click="fix(i)">
            <AppIcon name="edit" :size="14" /> Fix it in the builder
          </button>
        </li>
      </ol>

      <div class="mt-6 flex flex-wrap items-center gap-3">
        <button class="btn btn-primary px-4 py-2 text-base" :disabled="checking || !readyRounds.length" @click="start">
          <AppIcon name="play" /> Start the interview
        </button>
        <span class="text-sm text-muted">
          <template v-if="checking">Checking the rounds first…</template>
          <template v-else-if="readyRounds.length">
            {{ readyRounds.length }} round{{ readyRounds.length === 1 ? '' : 's' }}, about
            {{ readyRounds.reduce((n, r) => n + (r.challenge?.meta.minutes ?? 0), 0) }} minutes. The clock starts on round 1.
          </template>
          <template v-else>No round passed its check. Ask your AI again, or fix one in the builder.</template>
        </span>
      </div>
      <p class="mt-4 text-[13px] text-muted">
        AI can be wrong. A round that passes its check runs correctly, but nobody has reviewed it. Rounds are saved to My challenges, so
        you can retake them, share them, or send a good one to the repo.
      </p>
    </section>
    </div>

    <aside class="hidden lg:block">
      <div class="sticky top-6 grid gap-6 text-sm">
        <section>
          <h2 class="font-mono text-[11px] font-semibold tracking-wide text-muted">HOW IT WORKS</h2>
          <ol class="mt-3 grid gap-3">
            <li v-for="(step, i) in [
              'Paste the job description.',
              'Copy the prompt into any AI chat, and paste its reply back.',
              'Each round is run here: the starter must fail and the solution must pass.',
              'Take the rounds in order. The clock runs, hints and solutions stay hidden.',
            ]" :key="i" class="flex gap-3">
              <span class="tabular font-mono text-xs text-muted">{{ String(i + 1).padStart(2, '0') }}</span>
              <span>{{ step }}</span>
            </li>
          </ol>
        </section>
        <section class="border-t border-line pt-5">
          <h2 class="font-mono text-[11px] font-semibold tracking-wide text-muted">WHERE YOUR DATA GOES</h2>
          <p class="mt-3 text-muted">
            The job description stays in this browser. Only the prompt you copy goes to the AI you choose. Code runs in your
            browser, not on a server.
          </p>
        </section>
      </div>
    </aside>
  </div>
  <SiteFooter />
</template>
