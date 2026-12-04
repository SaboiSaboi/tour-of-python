<script setup lang="ts">
const index = await loadIndex()
const { isDone } = useProgress()

const lessons = index.tour.flatMap((c) => c.lessons)
const done = computed(() => lessons.filter((l) => isDone(`tour/${l.id}`)).length)
const next = computed(() => lessons.find((l) => !isDone(`tour/${l.id}`)))
const doneIn = (ids: { id: string }[]) => ids.filter((l) => isDone(`tour/${l.id}`)).length
const exercises = lessons.filter((l) => l.exercise).length

useHead({ title: 'The tour · Tour of Python' })
</script>

<template>
  <div class="page">
    <div class="flex flex-wrap items-end justify-between gap-4">
      <div class="max-w-2xl">
        <h1 class="text-3xl font-bold tracking-tight">The tour</h1>
        <p class="mt-2 text-muted">
          Python one short page at a time, from your first print() to how fast your code runs. Every page has code you can run and change.
          {{ lessons.length }} pages, {{ exercises }} of them exercises with tests.
        </p>
      </div>
      <div class="flex items-center gap-3">
        <span class="tabular text-sm text-muted">{{ done }} of {{ lessons.length }} done</span>
        <NuxtLink v-if="next" :to="`/tour/${next.id}`" class="btn btn-primary">
          {{ done ? 'Continue' : 'Start' }} <AppIcon name="arrow-right" :size="14" />
        </NuxtLink>
      </div>
    </div>

    <ol class="mt-10 gap-x-10 md:columns-2">
      <li v-for="(c, i) in index.tour" :key="c.id" class="mb-8 min-w-0 break-inside-avoid">
        <div class="flex items-baseline justify-between gap-3 border-b border-line pb-1.5">
          <h2 class="font-semibold"><span class="tabular mr-2 text-muted">{{ i + 1 }}</span>{{ c.title }}</h2>
          <span class="tabular shrink-0 text-xs text-muted">{{ doneIn(c.lessons) }} / {{ c.lessons.length }}</span>
        </div>
        <ol class="mt-2 grid gap-0.5 text-sm">
          <li v-for="l in c.lessons" :key="l.id">
            <NuxtLink :to="`/tour/${l.id}`" class="flex items-center gap-2 rounded-md px-1.5 py-1 text-ink no-underline hover:bg-sunken">
              <AppIcon v-if="isDone(`tour/${l.id}`)" name="check" :size="13" class="text-good" />
              <span v-else class="size-[13px] shrink-0" />
              <span class="min-w-0 truncate">{{ l.title.replace(/^Exercise:\s*/, '') }}</span>
              <span v-if="l.exercise" class="tag ml-auto shrink-0">Exercise</span>
            </NuxtLink>
          </li>
        </ol>
      </li>
    </ol>
  </div>
  <SiteFooter />
</template>
