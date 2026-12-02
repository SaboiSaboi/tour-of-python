<script setup lang="ts">
import type { Challenge } from '~/composables/types'

// A system design round, walked through step by step. Nothing to type: each
// step asks the question an interviewer is really asking, and opens to show
// how a strong answer handles it. Done once every step has been opened.
const props = defineProps<{ challenge: Challenge }>()
const emit = defineEmits<{ done: [] }>()

const steps = props.challenge.meta.worksheet || []
const listenFor = props.challenge.meta.checklist || []

// reference.md has one "## " heading per step, in the same order. If the
// headings don't line up, the reference is shown whole after the steps.
const parts = props.challenge.reference.split(/^## .*$/m)
const intro = renderMarkdown((parts[0] ?? '').replace(/^# .*$/m, ''))
const answers = parts.length - 1 === steps.length ? parts.slice(1).map((md) => renderMarkdown(md)) : null
const whole = answers ? '' : renderMarkdown(props.challenge.reference)

const draftId = `challenges/${props.challenge.id}:opened`
const opened = ref<string[]>(loadDraft<string[]>(draftId, []))
watch(opened, (v) => {
  saveDraft(draftId, v)
  if (steps.length && steps.every((s) => v.includes(s.id))) emit('done')
})
const isOpen = (id: string) => opened.value.includes(id)
const toggle = (id: string) => (opened.value = isOpen(id) ? opened.value.filter((x) => x !== id) : [...opened.value, id])
const openAll = () => (opened.value = steps.map((s) => s.id))
</script>

<template>
  <div class="grid gap-3 pb-8">
    <div class="flex flex-wrap items-baseline justify-between gap-2">
      <h2 class="text-base font-semibold">The {{ steps.length }} steps</h2>
      <button v-if="answers && opened.length < steps.length" class="btn btn-quiet h-7 px-2 text-[13px]" @click="openAll">Show all answers</button>
    </div>
    <div v-if="answers" class="prose text-[13px] text-muted" v-html="intro" />

    <section v-for="(s, i) in steps" :key="s.id" class="rounded-xl border border-line bg-panel">
      <div class="flex gap-3 p-4 pb-3">
        <span class="tabular mt-0.5 font-mono text-xs font-semibold text-muted">{{ String(i + 1).padStart(2, '0') }}</span>
        <div class="min-w-0 flex-1">
          <h3 class="font-semibold">{{ s.title }}</h3>
          <p class="mt-0.5 text-sm text-muted">{{ s.prompt }}</p>
          <div v-if="answers" class="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <button v-if="!isOpen(s.id)" class="btn h-8 px-2.5 text-[13px]" :aria-controls="`step-${s.id}`" aria-expanded="false" @click="toggle(s.id)">
              <AppIcon name="arrow-right" :size="13" /> Show a strong answer
            </button>
            <button v-else class="btn btn-quiet h-8 px-2 text-[13px]" :aria-controls="`step-${s.id}`" aria-expanded="true" @click="toggle(s.id)">
              Hide
            </button>
            <span v-if="!isOpen(s.id)" class="text-[12.5px] text-muted">Think first: what would you say?</span>
          </div>
        </div>
      </div>
      <div v-if="answers && isOpen(s.id)" :id="`step-${s.id}`" class="border-t border-line px-4 py-3 pl-11">
        <article class="prose text-[13.5px]" v-html="answers[i]" />
      </div>
    </section>

    <article v-if="whole" class="prose rounded-xl border border-line bg-panel p-4" v-html="whole" />

    <section v-if="listenFor.length" class="mt-2 rounded-xl border border-line bg-sunken p-4">
      <h2 class="text-base font-semibold">What interviewers listen for</h2>
      <p class="mt-0.5 text-[13px] text-muted">In a real round, say these out loud. They matter more than the exact boxes you draw.</p>
      <ul class="mt-2 grid gap-1.5">
        <li v-for="item in listenFor" :key="item" class="flex items-baseline gap-2 text-sm">
          <span class="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden="true" />
          {{ item }}
        </li>
      </ul>
    </section>
  </div>
</template>
