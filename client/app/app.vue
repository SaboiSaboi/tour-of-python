<script setup lang="ts">
const { choice, setTheme } = useTheme()
const { show } = usePalette()
const repoUrl = useRuntimeConfig().public.repoUrl
const order = ['system', 'light', 'dark'] as const
const themeIcon = computed(() => ({ system: 'monitor', light: 'sun', dark: 'moon' })[choice.value] as 'monitor' | 'sun' | 'moon')
const nextTheme = () => setTheme(order[(order.indexOf(choice.value) + 1) % order.length]!)
const mod = ref('Ctrl')

// Workspace pages (editor on screen) run edge to edge, so the bar does too and
// lines up with the explorer and editor. Reading pages share one centred width.
const route = useRoute()
const fullBleed = computed(() => /^\/(tour\/[^/]+\/[^/]+|challenges\/[^/]+\/[^/]+|mine\/[^/]+|play|create)\/?$/.test(route.path))
onMounted(() => (mod.value = modKey()))

// Full names where there's room; short ones on smaller screens.
const links = [
  { to: '/tour', label: 'Tour', short: 'Tour' },
  { to: '/challenges', label: 'Challenges', short: 'Challenges' },
  { to: '/interview', label: 'Practice interview', short: 'Interview' },
  { to: '/create', label: 'Build', short: 'Build' },
  { to: '/mine', label: 'My challenges', short: 'Mine' },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col lg:h-dvh">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-panel focus:px-3 focus:py-2">
      Skip to content
    </a>
    <header class="border-b border-line bg-panel">
      <div class="mx-auto flex w-full flex-wrap items-center gap-x-4 gap-y-0 md:h-12 md:flex-nowrap lg:gap-x-6" :class="fullBleed ? 'px-4' : 'max-w-6xl px-4 sm:px-6'">
      <NuxtLink to="/" class="flex h-12 items-center gap-2 font-mono text-[13px] font-semibold text-ink no-underline">
        <svg width="18" height="18" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="7" fill="var(--accent)" />
          <path d="M9 11l5 5-5 5M16 22h7" fill="none" stroke="var(--accent-ink)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        tour-of-python
      </NuxtLink>

      <nav class="order-last -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto border-t border-line px-2 sm:-mx-6 sm:w-[calc(100%+3rem)] sm:px-4 md:order-none md:mx-0 md:w-auto md:border-0 md:px-0" aria-label="Main">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="relative flex h-10 shrink-0 items-center px-2.5 text-[13px] whitespace-nowrap text-muted no-underline transition-colors hover:text-ink md:h-12 [&.router-link-active]:text-ink [&.router-link-active]:after:absolute [&.router-link-active]:after:inset-x-2 [&.router-link-active]:after:bottom-0 [&.router-link-active]:after:h-0.5 [&.router-link-active]:after:rounded-full [&.router-link-active]:after:bg-accent"
        >
          <span class="xl:hidden">{{ l.short }}</span><span class="hidden xl:inline">{{ l.label }}</span>
        </NuxtLink>
        <NuxtLink
          to="/about"
          class="relative flex h-10 shrink-0 items-center px-2.5 text-[13px] text-muted no-underline hover:text-ink sm:hidden [&.router-link-active]:text-ink [&.router-link-active]:after:absolute [&.router-link-active]:after:inset-x-2 [&.router-link-active]:after:bottom-0 [&.router-link-active]:after:h-0.5 [&.router-link-active]:after:rounded-full [&.router-link-active]:after:bg-accent"
        >
          About
        </NuxtLink>
      </nav>

      <!-- Centred, like an editor's command centre, so the bar has no dead middle. -->
      <button
        class="ml-auto flex h-8 min-w-0 items-center md:h-7 gap-2 rounded-md border whitespace-nowrap border-line bg-sunken px-2 text-[13px] text-muted transition-colors hover:border-accent hover:text-ink md:mx-auto md:max-w-28 md:flex-1 lg:max-w-md"
        aria-label="Search lessons and challenges"
        @click="show"
      >
        <AppIcon name="search" :size="14" />
        <span class="hidden truncate lg:inline">Search lessons, challenges…</span>
        <span class="kbd ml-auto hidden whitespace-nowrap sm:inline-flex">{{ mod }} K</span>
      </button>

      <div class="flex h-12 items-center gap-1.5">
        <NuxtLink to="/about" class="hidden h-7 items-center rounded-md px-2 text-[13px] text-muted no-underline hover:text-ink sm:flex">About</NuxtLink>
        <button class="btn btn-quiet h-8 px-2 md:h-7 md:px-1.5" :title="`Theme: ${choice}`" :aria-label="`Theme: ${choice}. Change theme`" @click="nextTheme">
          <AppIcon :name="themeIcon" />
        </button>
        <a :href="repoUrl" class="btn btn-quiet h-8 px-2 md:h-7 md:px-1.5" target="_blank" rel="noopener" aria-label="Source code on GitHub" title="Source code on GitHub">
          <AppIcon name="github" />
        </a>
      </div>
      </div>
    </header>
    <main id="main" class="flex flex-1 flex-col lg:min-h-0 lg:overflow-auto">
      <NuxtPage />
    </main>
    <CommandPalette />
  </div>
</template>
