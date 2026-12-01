<script setup lang="ts">
import type { RunOutcome } from '~/composables/types'

const route = useRoute()
const id = computed(() => `${route.params.chapter}/${route.params.lesson}`)
const index = await loadIndex()
const lesson = await loadLesson(id.value)
const html = renderMarkdown(lesson.markdown)

const flat = index.tour.flatMap((c) => c.lessons.map((l) => ({ ...l, chapter: c.title })))
const position = flat.findIndex((l) => l.id === id.value)
const prev = flat[position - 1]
const next = flat[position + 1]
const chapter = index.tour.find((c) => c.id === route.params.chapter)

const { isDone, markDone } = useProgress()
const showSolution = ref(false)
const scriptFile = 'main.py' in lesson.files ? 'main.py' : Object.keys(lesson.files)[0]

function onResult(outcome: RunOutcome) {
  const key = `tour/${lesson.id}`
  if (!lesson.test && outcome.kind === 'script') markDone(key)
  if (outcome.kind === 'test' && outcome.report.loaded && outcome.report.passed === outcome.report.total) markDone(key)
}

useHead({ title: `${lesson.title} · Tour of Python` })
</script>

<template>
  <div class="grid w-full grid-cols-[minmax(0,1fr)] gap-4 p-4 lg:h-full lg:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.1fr)]">
    <section class="min-w-0 lg:overflow-auto lg:pr-1">
      <p class="mb-3 flex items-center gap-2 text-[13px] text-muted">
        <NuxtLink to="/tour" class="inline-flex items-center gap-1"><AppIcon name="book" :size="13" /> {{ chapter?.title }}</NuxtLink>
        <span class="tabular">{{ position + 1 }} of {{ flat.length }}</span>
        <span v-if="isDone(`tour/${lesson.id}`)" class="inline-flex items-center gap-1 font-semibold text-good">
          <AppIcon name="check" :size="14" /> Done
        </span>
      </p>
      <article class="prose" v-html="html" />
      <p v-if="Object.keys(lesson.solution).length" class="mt-4">
        <button class="btn" @click="showSolution = !showSolution">{{ showSolution ? 'Hide' : 'Show' }} solution</button>
      </p>
      <nav class="my-6 flex justify-between gap-2" aria-label="Lessons">
        <NuxtLink v-if="prev" :to="`/tour/${prev.id}`" class="btn"><AppIcon name="arrow-left" :size="14" /> {{ prev.title }}</NuxtLink>
        <span v-else />
        <NuxtLink v-if="next" :to="`/tour/${next.id}`" class="btn btn-primary">{{ next.title }} <AppIcon name="arrow-right" :size="14" /></NuxtLink>
        <NuxtLink v-else to="/challenges" class="btn btn-primary">On to the challenges <AppIcon name="arrow-right" :size="14" /></NuxtLink>
      </nav>
      <details class="border-t border-line pt-3 text-sm">
        <summary class="cursor-pointer font-semibold">All lessons</summary>
        <div v-for="c in index.tour" :key="c.id">
          <h3 class="mt-3 mb-1 font-semibold">{{ c.title }}</h3>
          <ol class="list-decimal pl-5">
            <li v-for="l in c.lessons" :key="l.id">
              <NuxtLink :to="`/tour/${l.id}`">{{ l.title }}</NuxtLink>
              <span v-if="l.exercise" class="text-muted"> (exercise)</span>
              <AppIcon v-if="isDone(`tour/${l.id}`)" name="check" :size="13" class="ml-1 inline text-good" />
            </li>
          </ol>
        </div>
      </details>
    </section>
    <section class="h-[85vh] min-h-0 lg:h-auto">
      <Workbench
        :key="lesson.id"
        :id="`tour/${lesson.id}`"
        :starter="lesson.files"
        :readonly-files="lesson.tests"
        :test-file="lesson.test"
        :script-file="scriptFile"
        :solution="lesson.solution"
        :show-solution="showSolution"
        @result="onResult"
      />
    </section>
  </div>
</template>
