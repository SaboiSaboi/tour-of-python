<script setup lang="ts">
import type { Challenge } from '~/composables/types'

const props = defineProps<{ challenge: Challenge; interview: boolean }>()
const emit = defineEmits<{ scored: [] }>()

const MIN_CHARS = 20 // about a sentence: enough to have committed to an answer

const draftId = `challenges/${props.challenge.id}`
const saved = loadDraft<{ answers: Record<string, string>; ticks: number[]; revealed?: boolean }>(draftId, { answers: {}, ticks: [] })
const answers = ref<Record<string, string>>(saved.answers)
const ticks = ref<number[]>(saved.ticks)
const revealed = ref(Boolean(saved.revealed))
watch([answers, ticks, revealed], () => saveDraft(draftId, { answers: answers.value, ticks: ticks.value, revealed: revealed.value }), { deep: true })

const sections = props.challenge.meta.worksheet || []
const checklist = props.challenge.meta.checklist || []
const length = (id: string) => (answers.value[id] || '').trim().length
const filled = computed(() => sections.filter((s) => length(s.id) > MIN_CHARS).length)

// The reference is written with one "## " heading per worksheet section, in
// the same order. Split it so each part shows under the matching answer. If
// the headings don't line up, show it whole instead.
const parts = props.challenge.reference.split(/^## .*$/m)
// The text before the first section, without its "# Reference design" title.
const intro = renderMarkdown((parts[0] ?? '').replace(/^# .*$/m, ''))
const perSection = parts.length - 1 === sections.length ? parts.slice(1).map((md) => renderMarkdown(md)) : null
const whole = perSection ? '' : renderMarkdown(props.challenge.reference)

function toggle(i: number) {
  ticks.value = ticks.value.includes(i) ? ticks.value.filter((x) => x !== i) : [...ticks.value, i]
  if (ticks.value.length) emit('scored')
}
</script>

<template>
  <div class="grid gap-5 pb-8">
    <div v-if="revealed && perSection" class="rounded-lg border border-line bg-sunken px-3.5 py-2.5 text-[13px]">
      <p class="font-semibold">Reference design, shown under each of your answers</p>
      <div class="prose text-muted" v-html="intro" />
    </div>
    <div v-for="(s, i) in sections" :key="s.id">
      <label :for="`ws-${s.id}`" class="label">{{ s.title }}</label>
      <p class="mb-1.5 text-sm text-muted">{{ s.prompt }}</p>
      <textarea :id="`ws-${s.id}`" v-model="answers[s.id]" rows="5" class="field resize-y" />
      <p v-if="!revealed && length(s.id) > 0 && length(s.id) <= MIN_CHARS" class="mt-1 text-[13px] text-muted">
        Add a bit more, a sentence or so, for this section to count.
      </p>
      <div v-if="revealed && perSection" class="mt-2 rounded-lg border border-line bg-panel px-3.5 py-2.5">
        <p class="font-mono text-[11px] font-semibold tracking-wide text-muted">REFERENCE</p>
        <article class="prose text-[13.5px]" v-html="perSection[i]" />
      </div>
    </div>

    <div v-if="!revealed">
      <button class="btn btn-primary" :disabled="interview || filled < sections.length" @click="revealed = true">
        Compare with the reference design
      </button>
      <p class="mt-1.5 text-[13px] text-muted">
        <template v-if="interview">Finish interview mode first.</template>
        <template v-else>{{ filled }} of {{ sections.length }} sections filled in. Write a sentence or more in each to unlock the reference.</template>
      </p>
    </div>

    <template v-else>
      <article v-if="whole" class="prose rounded-xl border border-line bg-panel p-4" v-html="whole" />
      <section class="rounded-xl border border-line bg-panel p-4">
        <h3 class="mt-0 font-semibold">Score yourself</h3>
        <p class="text-[13px] text-muted">Tick only what you actually covered.</p>
        <label v-for="(item, i) in checklist" :key="i" class="flex items-baseline gap-2 py-1">
          <input type="checkbox" class="accent-accent" :checked="ticks.includes(i)" @change="toggle(i)" />
          {{ item }}
        </label>
        <p class="tabular mt-2 font-semibold">{{ ticks.length }} of {{ checklist.length }}</p>
      </section>
    </template>
  </div>
</template>
