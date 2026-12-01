<script setup lang="ts">
import type { Challenge, Files, RunOutcome } from '~/composables/types'

// Plays one challenge. Used for repo challenges, your own, and shared links.
const props = defineProps<{ challenge: Challenge; progressKey: string; backTo?: string; backLabel?: string; startInInterview?: boolean }>()
const emit = defineEmits<{ passed: [] }>()

const challenge = props.challenge
const meta = challenge.meta
const isDesign = challenge.track === 'design'
const ticketHtml = renderMarkdown(challenge.ticket)
const whyHtml = challenge.why ? renderMarkdown(challenge.why) : ''

const { isDone, markDone } = useProgress()
const progressKey = props.progressKey

// Interview mode: clock running, hints and solution hidden.
const interview = ref(Boolean(props.startInInterview && meta.minutes))
const lastRun = ref<{ minutes: number; target: number } | null>(null)
const timer = ref<{ elapsedMinutes: () => number } | null>(null)
function toggleInterview() {
  if (interview.value) lastRun.value = { minutes: timer.value?.elapsedMinutes() ?? 0, target: meta.minutes || 0 }
  else {
    if (countId) track('interview-mode', countId)
    lastRun.value = null
    showSolution.value = false
    hintsShown.value = 0
  }
  interview.value = !interview.value
}

const hintsShown = ref(0)
const showSolution = ref(false)
// Lots of hint or solution views on one challenge means it's too hard or unclear.
const countId = repoId(progressKey)
if (countId) {
  watch(hintsShown, (n, old) => n > old && track('hint-shown', `${countId}/${n}`))
  watch(showSolution, (on) => on && track('solution-shown', countId))
}
const explanation = ref(loadDraft<string>(`${progressKey}:explain`, ''))
watch(explanation, (v) => saveDraft(`${progressKey}:explain`, v))
const solutionLocked = computed(() => interview.value || (Boolean(meta.explain) && explanation.value.trim().length < 30))

// After a full pass on a debugging challenge, say if more lines changed than there were bugs.
const editNote = ref('')
function onResult(outcome: RunOutcome, files: Files) {
  editNote.value = ''
  if (outcome.kind !== 'test' || !outcome.report.loaded || outcome.report.passed !== outcome.report.total) return
  markDone(progressKey)
  emit('passed')
  if (interview.value) toggleInterview()
  if (meta.bugs) {
    const changed = Object.keys(challenge.files).reduce((n, name) => n + changedLines(challenge.files[name] ?? '', files[name] ?? ''), 0)
    // Each one-line fix shows up as one line removed and one added.
    if (changed > meta.bugs * 2 + 2) {
      editNote.value = `All tests pass. You changed about ${Math.round(changed / 2)} lines for ${meta.bugs} bugs, so check each extra edit was needed. In an interview, every change should have a reason you can say out loud.`
    }
  }
}
</script>

<template>
  <div class="grid w-full grid-cols-[minmax(0,1fr)] gap-4 p-4 lg:h-full lg:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.1fr)]">
    <section class="min-w-0 lg:overflow-auto lg:pr-1">
      <div class="mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[12px] text-muted">
        <NuxtLink :to="backTo || '/challenges'" class="inline-flex items-center gap-1">
          <AppIcon name="arrow-left" :size="14" /> {{ backLabel || 'Challenges' }}
        </NuxtLink>
        <span class="capitalize">{{ challenge.track }}</span>
        <DifficultyDots v-if="meta.difficulty" :level="meta.difficulty" />
        <span v-if="isDone(progressKey)" class="inline-flex items-center gap-1 font-semibold text-good">
          <AppIcon name="check" :size="14" /> Done
        </span>
        <span class="ml-auto flex flex-wrap gap-1"><slot name="actions" /></span>
      </div>

      <slot name="banner" />

      <div v-if="meta.minutes" class="mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border border-line bg-panel px-3 py-2.5">
        <template v-if="interview">
          <InterviewTimer ref="timer" :minutes="meta.minutes" />
          <span class="text-[13px] text-muted">Interview mode: no hints, no solution. Think out loud.</span>
          <button class="btn" @click="toggleInterview">End</button>
        </template>
        <template v-else>
          <span v-if="lastRun" class="text-[13px]">
            Last run: <strong class="tabular">{{ lastRun.minutes }} min</strong> against a {{ lastRun.target }} min target.
          </span>
          <span v-else class="text-[13px] text-muted">Target {{ meta.minutes }} minutes.</span>
          <button class="btn btn-primary" @click="toggleInterview">Start interview mode</button>
        </template>
      </div>

      <article class="prose" v-html="ticketHtml" />

      <p v-if="editNote" class="callout mt-4">{{ editNote }}</p>

      <template v-if="!interview">
        <div v-if="challenge.hints.length" class="mt-6">
          <h2 class="mb-1.5 text-base font-semibold">Hints</h2>
          <ol class="mb-2 list-decimal pl-5">
            <li v-for="h in challenge.hints.slice(0, hintsShown)" :key="h" class="mb-1.5">{{ h }}</li>
          </ol>
          <button v-if="hintsShown < challenge.hints.length" class="btn" @click="hintsShown++">
            Show hint {{ hintsShown + 1 }} of {{ challenge.hints.length }}
          </button>
        </div>

        <div v-if="meta.explain" class="mt-6">
          <label for="explain" class="mb-1.5 block text-base font-semibold">Explain your approach</label>
          <p class="mb-1.5 text-[13px] text-muted">{{ meta.explain }}</p>
          <textarea id="explain" v-model="explanation" rows="4" class="field" />
        </div>

        <div v-if="!isDesign && Object.keys(challenge.solution).length" class="mt-6">
          <div class="flex flex-wrap items-center gap-2">
            <button class="btn" :disabled="solutionLocked && !showSolution" @click="showSolution = !showSolution">
              {{ showSolution ? 'Hide solution' : 'Show solution' }}
            </button>
            <span v-if="solutionLocked && !showSolution && meta.explain" class="text-[13px] text-muted">Write your explanation first.</span>
          </div>
          <article v-if="showSolution && whyHtml" class="prose mt-3 border-t border-line pt-2" v-html="whyHtml" />
        </div>
      </template>
    </section>

    <section class="min-h-0" :class="isDesign ? 'lg:overflow-auto' : 'h-[85vh] lg:h-auto'">
      <DesignWorksheet v-if="isDesign" :challenge="challenge" :interview="interview" @scored="markDone(progressKey)" />
      <Workbench
        v-else
        :id="progressKey"
        :starter="challenge.files"
        :readonly-files="{ ...challenge.tests, ...challenge.support }"
        :test-file="meta.test"
        :solution="challenge.solution"
        :show-solution="showSolution"
        @result="onResult"
      />
    </section>
  </div>
</template>
