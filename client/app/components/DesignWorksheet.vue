<script setup lang="ts">
import type { Challenge } from '~/composables/types'

const props = defineProps<{ challenge: Challenge; interview: boolean }>()
const emit = defineEmits<{ scored: [] }>()

const draftId = `challenges/${props.challenge.id}`
const saved = loadDraft<{ answers: Record<string, string>; ticks: number[] }>(draftId, { answers: {}, ticks: [] })
const answers = ref<Record<string, string>>(saved.answers)
const ticks = ref<number[]>(saved.ticks)
const revealed = ref(false)
watch([answers, ticks], () => saveDraft(draftId, { answers: answers.value, ticks: ticks.value }), { deep: true })

const sections = props.challenge.meta.worksheet || []
const checklist = props.challenge.meta.checklist || []
const filled = computed(() => sections.filter((s) => (answers.value[s.id] || '').trim().length > 20).length)
const reference = renderMarkdown(props.challenge.reference)

function toggle(i: number) {
  ticks.value = ticks.value.includes(i) ? ticks.value.filter((x) => x !== i) : [...ticks.value, i]
  if (ticks.value.length) emit('scored')
}
</script>

<template>
  <div class="grid gap-5 pb-8">
    <div v-for="s in sections" :key="s.id">
      <label :for="`ws-${s.id}`" class="label">{{ s.title }}</label>
      <p class="mb-1.5 text-sm text-muted">{{ s.prompt }}</p>
      <textarea :id="`ws-${s.id}`" v-model="answers[s.id]" rows="5" class="field resize-y" />
    </div>

    <div v-if="!revealed">
      <button class="btn btn-primary" :disabled="interview || filled < sections.length" @click="revealed = true">
        Compare with the reference design
      </button>
      <p class="mt-1.5 text-[13px] text-muted">
        <template v-if="interview">Finish interview mode first.</template>
        <template v-else>{{ filled }} of {{ sections.length }} sections filled in. Fill them all to unlock the reference.</template>
      </p>
    </div>

    <template v-else>
      <section class="rounded-xl border border-line bg-panel p-4">
        <h3 class="mt-0 font-semibold">Score yourself</h3>
        <p class="text-[13px] text-muted">Tick only what you actually covered.</p>
        <label v-for="(item, i) in checklist" :key="i" class="flex items-baseline gap-2 py-1">
          <input type="checkbox" class="accent-accent" :checked="ticks.includes(i)" @change="toggle(i)" />
          {{ item }}
        </label>
        <p class="tabular mt-2 font-semibold">{{ ticks.length }} of {{ checklist.length }}</p>
      </section>
      <article class="prose rounded-xl border border-line bg-panel p-4" v-html="reference" />
    </template>
  </div>
</template>
