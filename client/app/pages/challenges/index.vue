<script setup lang="ts">
const index = await loadIndex()
const { isDone } = useProgress()

// Links like /challenges#design jump to that track. The router's own jump
// scrolls the window, but on wide screens the page scrolls inside <main>, and
// it can run before the list has rendered. So scroll the section into view
// here, once it exists, and again if the hash changes on this page.
const route = useRoute()
function showTrack() {
  const el = route.hash ? document.getElementById(decodeURIComponent(route.hash.slice(1))) : null
  el?.scrollIntoView({ block: 'start' })
}
onMounted(() => nextTick(showTrack))
watch(() => route.hash, () => nextTick(showTrack))
useHead({ title: 'Challenges · Tour of Python' })
</script>

<template>
  <div class="page">
    <h1 class="text-3xl font-bold tracking-tight">Challenges</h1>
    <p class="mt-2 max-w-[62ch] text-muted">
      Interview practice in four forms. Each one has a target time. Turn on <strong class="text-ink">interview mode</strong> inside a
      challenge to hide hints and solutions and start the clock.
    </p>
    <p class="mt-3 text-sm">
      Missing a kind of problem? <NuxtLink to="/create">Write one</NuxtLink> or <NuxtLink to="/interview">practise for a specific job</NuxtLink>.
    </p>

    <section v-for="track in index.challenges" :id="track.id" :key="track.id" class="mt-10 scroll-mt-4">
      <h2 class="text-xl font-semibold">{{ track.title }}</h2>
      <p class="mt-1 text-muted">{{ track.blurb }}</p>
      <p v-if="!track.items.length" class="mt-3 text-sm text-muted">
        None yet. <NuxtLink to="/create">Be the first to write one.</NuxtLink>
      </p>
      <ul class="mt-3 grid gap-2">
        <li v-for="item in track.items" :key="item.id">
          <NuxtLink
            :to="`/challenges/${item.id}`"
            class="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1.5 rounded-xl border border-line bg-panel px-4 py-3 text-ink no-underline transition-colors hover:border-accent"
          >
            <span class="flex items-center gap-1.5 font-semibold">
              <AppIcon v-if="isDone(`challenges/${item.id}`)" name="check" class="text-good" />
              {{ item.title }}
            </span>
            <span class="flex items-center gap-3 text-[13px] text-muted">
              <DifficultyDots :level="item.difficulty" />
              <span v-if="item.minutes" class="tabular">{{ item.minutes }} min</span>
            </span>
            <span class="col-span-full flex flex-wrap gap-1">
              <span v-for="c in item.concepts" :key="c" class="tag">{{ c }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>
  </div>
  <SiteFooter />
</template>
