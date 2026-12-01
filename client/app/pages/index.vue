<script setup lang="ts">
const index = await loadIndex()
const { isDone } = useProgress()
const { list: mine } = useMyChallenges()
const repoUrl = useRuntimeConfig().public.repoUrl

const lessons = index.tour.flatMap((c) => c.lessons)
const lessonsDone = computed(() => lessons.filter((l) => isDone(`tour/${l.id}`)).length)
const firstUndone = computed(() => lessons.find((l) => !isDone(`tour/${l.id}`)) ?? lessons[0])
const doneIn = (items: { id: string }[]) => items.filter((i) => isDone(`challenges/${i.id}`)).length
</script>

<template>
  <div class="page">
    <section class="max-w-2xl">
      <h1 class="text-3xl font-bold tracking-tight sm:text-4xl">Practise Python for real interviews.</h1>
      <p class="mt-3 text-lg text-muted">
        Short lessons, then the problems interviews actually use: fix planted bugs, speed up slow code, solve algorithms, and sketch
        system designs. Free, open source, and it all runs in your browser. Your code never leaves it.
      </p>
      <div class="mt-6 flex flex-wrap gap-2">
        <NuxtLink v-if="firstUndone" :to="`/tour/${firstUndone.id}`" class="btn btn-primary px-4 py-2 text-base">
          {{ lessonsDone ? 'Continue the tour' : 'Start the tour' }} <AppIcon name="arrow-right" />
        </NuxtLink>
        <NuxtLink to="/interview" class="btn px-4 py-2 text-base"><AppIcon name="briefcase" /> Practise for a specific job</NuxtLink>
      </div>
    </section>

    <section class="mt-12">
      <h2 class="text-sm font-semibold text-muted">Practice</h2>
      <ul class="mt-2 divide-y divide-line border-y border-line">
        <li>
          <NuxtLink to="/tour" class="group grid gap-x-6 gap-y-1 py-4 text-ink no-underline sm:grid-cols-[12rem_1fr_auto]">
            <span class="font-semibold group-hover:text-accent">The tour</span>
            <span class="text-muted">Lessons with code you can run and change, from print to time complexity.</span>
            <span class="tabular font-mono text-xs text-muted">{{ lessonsDone }}/{{ lessons.length }}</span>
          </NuxtLink>
        </li>
        <li v-for="track in index.challenges" :key="track.id">
          <NuxtLink
            :to="`/challenges#${track.id}`"
            class="group grid gap-x-6 gap-y-1 py-4 text-ink no-underline sm:grid-cols-[12rem_1fr_auto]"
          >
            <span class="font-semibold group-hover:text-accent">{{ track.title }}</span>
            <span class="text-muted">{{ track.blurb }}</span>
            <span class="tabular font-mono text-xs text-muted">{{ doneIn(track.items) }}/{{ track.items.length }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="mt-12 grid gap-8 sm:grid-cols-3">
      <div>
        <h2 class="flex items-center gap-2 font-semibold"><AppIcon name="briefcase" /> Practise for your job</h2>
        <p class="mt-1 text-sm text-muted">
          Paste a job description. Any AI chat writes the coding rounds that job would set, checked here, then taken against the clock.
          No account or key needed.
        </p>
        <NuxtLink to="/interview" class="mt-2 inline-flex items-center gap-1 text-sm">Start a practice interview <AppIcon name="arrow-right" :size="14" /></NuxtLink>
      </div>
      <div>
        <h2 class="flex items-center gap-2 font-semibold"><AppIcon name="plus" /> Write a challenge</h2>
        <p class="mt-1 text-sm text-muted">
          Build one in the browser. It checks that the starter fails and your solution passes. Share it as a link, or send it to the
          repo.
        </p>
        <NuxtLink to="/create" class="mt-2 inline-flex items-center gap-1 text-sm">Open the builder <AppIcon name="arrow-right" :size="14" /></NuxtLink>
      </div>
      <div>
        <h2 class="flex items-center gap-2 font-semibold"><AppIcon name="github" /> Free for everyone</h2>
        <p class="mt-1 text-sm text-muted">
          No account, no paywall, no ads. The code is MIT and the lessons are CC BY. Fix a typo, add a challenge, or fork it for your
          team.
        </p>
        <a :href="repoUrl" target="_blank" rel="noopener" class="mt-2 inline-flex items-center gap-1 text-sm">
          Contribute on GitHub <AppIcon name="external" :size="14" />
        </a>
      </div>
    </section>

    <p v-if="mine.length" class="mt-10 text-sm text-muted">
      You have {{ mine.length }} challenge{{ mine.length === 1 ? '' : 's' }} of your own.
      <NuxtLink to="/mine">Open them</NuxtLink>.
    </p>
  </div>
  <SiteFooter />
</template>
