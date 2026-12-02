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
watch(showSolution, (on) => on && track('solution-shown', lesson.id))
const scriptFile = 'main.py' in lesson.files ? 'main.py' : Object.keys(lesson.files)[0]

function onResult(outcome: RunOutcome) {
  const key = `tour/${lesson.id}`
  if (!lesson.test && outcome.kind === 'script') markDone(key)
  if (outcome.kind === 'test' && outcome.report.loaded && outcome.report.passed === outcome.report.total) markDone(key)
}

// The explorer: open by default on wide screens, remembered per browser.
const explorerOpen = ref(loadDraft<boolean>('ui:explorer', true))
watch(explorerOpen, (v) => saveDraft('ui:explorer', v))
const drawerOpen = ref(false)
const mod = ref('Ctrl')

function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
    e.preventDefault()
    explorerOpen.value = !explorerOpen.value
    return
  }
  if (isTyping(e) || e.metaKey || e.ctrlKey || e.altKey) return
  if (e.key === 'n' && next) navigateTo(`/tour/${next.id}`)
  else if (e.key === 'p' && prev) navigateTo(`/tour/${prev.id}`)
}
onMounted(() => {
  mod.value = modKey()
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))

function showExplorer() {
  explorerOpen.value = true
  drawerOpen.value = true
}

useHead({ title: `${lesson.title} · Tour of Python` })
</script>

<template>
  <div
    class="grid w-full grid-cols-[minmax(0,1fr)] lg:h-full"
    :class="explorerOpen ? 'lg:grid-cols-[16.5rem_minmax(320px,0.9fr)_minmax(0,1.1fr)]' : 'lg:grid-cols-[minmax(320px,0.9fr)_minmax(0,1.1fr)]'"
  >
    <aside v-if="explorerOpen" class="hidden min-h-0 border-r border-line bg-panel lg:block">
      <TourExplorer :index="index" :current-id="lesson.id">
        <template #actions>
          <button class="btn btn-quiet h-6 px-1" :title="`Hide the explorer (${mod} B)`" aria-label="Hide the explorer" @click="explorerOpen = false">
            <AppIcon name="sidebar" :size="13" />
          </button>
        </template>
      </TourExplorer>
    </aside>

    <section class="min-w-0 p-4 lg:overflow-auto">
      <div class="mb-3 flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[12px] text-muted">
        <button
          class="btn btn-quiet h-6 px-1"
          :class="{ 'lg:hidden': explorerOpen }"
          :title="`Show the explorer (${mod} B)`"
          aria-label="Show the tour contents"
          @click="showExplorer"
        >
          <AppIcon name="sidebar" :size="13" />
        </button>
        <NuxtLink to="/tour" class="text-muted no-underline hover:text-ink">tour</NuxtLink>
        <span>/</span>
        <span>{{ chapter?.title.toLowerCase() }}</span>
        <span class="tabular ml-auto">{{ position + 1 }}/{{ flat.length }}</span>
        <span v-if="isDone(`tour/${lesson.id}`)" class="inline-flex items-center gap-1 text-good"><AppIcon name="check" :size="12" /> done</span>
      </div>

      <article class="prose" v-html="html" />

      <p v-if="Object.keys(lesson.solution).length" class="mt-4">
        <button class="btn" @click="showSolution = !showSolution">{{ showSolution ? 'Hide' : 'Show' }} solution</button>
      </p>

      <nav class="mt-8 grid grid-cols-2 gap-2" aria-label="Lessons">
        <NuxtLink v-if="prev" :to="`/tour/${prev.id}`" class="rounded-lg border border-line px-3 py-2 no-underline hover:border-accent">
          <span class="flex items-center gap-1 font-mono text-[11px] text-muted"><AppIcon name="arrow-left" :size="12" /> prev <span class="kbd ml-1 hidden sm:inline-flex">p</span></span>
          <span class="mt-0.5 block truncate text-sm text-ink">{{ prev.title }}</span>
        </NuxtLink>
        <span v-else />
        <NuxtLink :to="next ? `/tour/${next.id}` : '/challenges'" class="rounded-lg border border-line px-3 py-2 text-right no-underline hover:border-accent">
          <span class="flex items-center justify-end gap-1 font-mono text-[11px] text-muted">
            <span v-if="next" class="kbd mr-1 hidden sm:inline-flex">n</span> next <AppIcon name="arrow-right" :size="12" />
          </span>
          <span class="mt-0.5 block truncate text-sm text-ink">{{ next ? next.title : 'On to the challenges' }}</span>
        </NuxtLink>
      </nav>
    </section>

    <section class="h-[85vh] min-h-0 p-4 pt-0 lg:h-auto lg:pt-4 lg:pl-0">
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

    <!-- Phones and narrow screens: the explorer as a drawer. -->
    <Teleport to="body">
      <div v-if="drawerOpen" class="fixed inset-0 z-40 bg-black/50 lg:hidden" @click.self="drawerOpen = false">
        <div class="h-full w-72 max-w-[85vw] border-r border-line bg-panel shadow-[8px_0_32px_-8px_rgb(0_0_0/0.5)]">
          <TourExplorer :index="index" :current-id="lesson.id" @navigate="drawerOpen = false">
            <template #actions>
              <button class="btn btn-quiet h-6 px-1" aria-label="Close" @click="drawerOpen = false"><AppIcon name="x" :size="13" /></button>
            </template>
          </TourExplorer>
        </div>
      </div>
    </Teleport>
  </div>
</template>
