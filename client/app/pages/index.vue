<script setup lang="ts">
const index = await loadIndex()
const { isDone } = useProgress()
const { list: mine } = useMyChallenges()
const repoUrl = useRuntimeConfig().public.repoUrl

const lessons = index.tour.flatMap((c) => c.lessons)
const lessonsDone = computed(() => lessons.filter((l) => isDone(`tour/${l.id}`)).length)
const firstUndone = computed(() => lessons.find((l) => !isDone(`tour/${l.id}`)) ?? lessons[0])
const doneIn = (items: { id: string }[]) => items.filter((i) => isDone(`challenges/${i.id}`)).length
const previewLesson = '10-patterns/04-two-sum'
</script>

<template>
  <div class="page">
    <section class="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,30rem)] lg:gap-14">
      <div class="min-w-0">
        <h1 class="text-4xl font-bold tracking-tight sm:text-6xl">Tour of Python</h1>
        <p class="mt-2 text-xl font-semibold tracking-tight text-balance sm:text-2xl">Practise Python for real interviews.</p>
        <p class="mt-4 max-w-[54ch] text-lg text-pretty text-muted">
          Short pages, one idea each, with code you run right here. Modelled on
          <a href="https://go.dev/tour/" target="_blank" rel="noopener" class="text-muted underline decoration-line underline-offset-4 hover:text-ink">A Tour of Go</a>,
          then on to the problems interviews use: planted bugs, slow code, algorithms and system design.
        </p>
        <ul class="mt-5 grid w-fit grid-cols-2 gap-x-6 gap-y-2 text-sm text-ink xl:flex xl:flex-wrap xl:gap-x-4" aria-label="At a glance">
          <li class="flex items-center gap-1.5"><AppIcon name="book" :size="15" class="text-muted" /> {{ lessons.length }} lessons</li>
          <li class="flex items-center gap-1.5"><AppIcon name="terminal" :size="15" class="text-muted" /> Runs in your browser</li>
          <li class="flex items-center gap-1.5"><AppIcon name="check" :size="15" class="text-muted" /> Free</li>
          <li>
            <a :href="repoUrl" target="_blank" rel="noopener" class="flex items-center gap-1.5 text-ink underline decoration-line underline-offset-4 hover:text-accent">
              <AppIcon name="github" :size="15" class="text-muted" /> Open source on GitHub
            </a>
          </li>
        </ul>
        <div class="mt-7 flex flex-wrap gap-2">
          <NuxtLink v-if="firstUndone" :to="`/tour/${firstUndone.id}`" class="btn btn-primary px-4 py-2 text-base">
            {{ lessonsDone ? 'Continue the tour' : 'Start the tour' }} <AppIcon name="arrow-right" />
          </NuxtLink>
          <NuxtLink to="/interview" class="btn px-4 py-2 text-base">Practise for a specific job</NuxtLink>
        </div>
      </div>

      <!-- A still of a real lesson (tour/10-patterns/04-two-sum), styled like the
           editor. Static on purpose: Python only downloads once someone opens a lesson. -->
      <NuxtLink
        :to="`/tour/${previewLesson}`"
        class="group block min-w-0 overflow-hidden rounded-xl border border-line bg-code text-ink no-underline shadow-[0_18px_40px_-24px_rgb(0_0_0/0.45)] transition-colors hover:border-accent"
        aria-label="Open the two sum lesson"
      >
        <div class="flex items-center justify-between border-b border-line bg-sunken px-3">
          <span class="relative flex h-9 items-center border-r border-line pr-3 font-mono text-[12px]">
            <span class="absolute inset-x-0 top-0 h-0.5 bg-accent" />main.py
          </span>
          <span class="font-mono text-[11px] text-muted">Interview patterns · Two sum</span>
        </div>
        <pre class="overflow-x-auto px-4 py-3.5 font-mono text-[12.5px] leading-[1.7]"><code><span class="tok-k">def</span> <span class="tok-f">two_sum</span>(nums, target):
    seen = {}
    <span class="tok-k">for</span> j, x <span class="tok-k">in</span> <span class="tok-b">enumerate</span>(nums):
        <span class="tok-k">if</span> target - x <span class="tok-k">in</span> seen:
            <span class="tok-k">return</span> seen[target - x], j
        seen[x] = j

<span class="tok-b">print</span>(two_sum([<span class="tok-n">2</span>, <span class="tok-n">7</span>, <span class="tok-n">11</span>, <span class="tok-n">15</span>], <span class="tok-n">9</span>))</code></pre>
        <div class="border-t border-line px-4 py-3 font-mono text-[12.5px]">
          <p class="text-[11px] font-semibold tracking-wide text-muted">OUTPUT</p>
          <p class="mt-1">(0, 1)</p>
          <p class="mt-1 flex items-center gap-1.5 text-good"><AppIcon name="check" :size="13" /> 5 of 5 tests passed</p>
        </div>
        <div class="flex items-center justify-between border-t border-line bg-sunken px-4 py-2 text-[13px] text-muted">
          <span>Every lesson runs like this, in your browser.</span>
          <span class="flex items-center gap-1 text-accent group-hover:underline">Try it <AppIcon name="arrow-right" :size="13" /></span>
        </div>
      </NuxtLink>
    </section>

    <section class="mt-16">
      <h2 class="text-sm font-semibold text-muted">Practice</h2>
      <ul class="mt-2 divide-y divide-line border-y border-line">
        <li>
          <NuxtLink to="/tour" class="group grid gap-x-6 gap-y-1 py-4 text-ink no-underline sm:grid-cols-[12rem_1fr_auto]">
            <span class="font-semibold group-hover:text-accent">The tour</span>
            <span class="text-muted">{{ lessons.length }} lessons with code you can run and change, from print to time complexity.</span>
            <span v-if="lessonsDone" class="tabular font-mono text-xs text-muted">{{ lessonsDone }}/{{ lessons.length }}</span>
          </NuxtLink>
        </li>
        <li v-for="track in index.challenges" :key="track.id">
          <NuxtLink
            :to="track.items.length === 1 ? `/challenges/${track.items[0]!.id}` : `/challenges#${track.id}`"
            class="group grid gap-x-6 gap-y-1 py-4 text-ink no-underline sm:grid-cols-[12rem_1fr_auto]"
          >
            <span class="font-semibold group-hover:text-accent">{{ track.title }}</span>
            <span class="text-muted">{{ track.blurb }}</span>
            <!-- Progress only once started: an empty 0/1 says nothing to a first-time visitor. -->
            <span v-if="doneIn(track.items)" class="tabular font-mono text-xs text-muted">{{ doneIn(track.items) }}/{{ track.items.length }}</span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <section class="mt-12 grid gap-8 sm:grid-cols-3">
      <div>
        <h2 class="font-semibold">Practise for your job</h2>
        <p class="mt-1 text-sm text-muted">
          Paste a job description. Any AI chat writes the coding rounds that job would set, checked here, then taken against the clock.
          No account or key needed.
        </p>
        <NuxtLink to="/interview" class="mt-2 inline-flex items-center gap-1 text-sm">Start a practice interview <AppIcon name="arrow-right" :size="14" /></NuxtLink>
      </div>
      <div>
        <h2 class="font-semibold">Write a challenge</h2>
        <p class="mt-1 text-sm text-muted">
          Build one in the browser. It checks that the starter fails and your solution passes. Share it as a link, or send it to the
          repo.
        </p>
        <NuxtLink to="/create" class="mt-2 inline-flex items-center gap-1 text-sm">Open the builder <AppIcon name="arrow-right" :size="14" /></NuxtLink>
      </div>
      <div>
        <h2 class="font-semibold">Free for everyone</h2>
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

<style scoped>
/* Syntax colours for the static preview, from the site's own tokens. */
.tok-k { color: var(--accent); }
.tok-f { color: var(--text); font-weight: 600; }
.tok-b { color: var(--hl); }
.tok-n { color: var(--good); }
</style>
