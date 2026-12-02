<script setup lang="ts">
const { choice, setTheme } = useTheme()
const { show } = usePalette()
const repoUrl = useRuntimeConfig().public.repoUrl
const order = ['system', 'light', 'dark'] as const
const themeIcon = computed(() => ({ system: 'monitor', light: 'sun', dark: 'moon' })[choice.value] as 'monitor' | 'sun' | 'moon')
const nextTheme = () => setTheme(order[(order.indexOf(choice.value) + 1) % order.length]!)
const mod = ref('Ctrl')

// The bar has one layout on every page, full width with the same padding, so
// the logo, nav and search don't shift as you move between pages.
const route = useRoute()
onMounted(() => (mod.value = modKey()))

// The three things the site offers lead. Your own saved work and About sit
// on the right with the tools; on phones all five share the nav row.
const links = [
  { to: '/tour', label: 'Tour' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/interview', label: 'Interview' },
]
const secondary = [
  { to: '/mine', label: 'My challenges' },
  { to: '/about', label: 'About' },
]
const navLink =
  'relative flex h-10 shrink-0 items-center px-2.5 text-[13px] whitespace-nowrap text-muted no-underline transition-colors hover:text-ink md:h-12 [&.router-link-active]:text-ink [&.router-link-active]:after:absolute [&.router-link-active]:after:inset-x-2 [&.router-link-active]:after:bottom-0 [&.router-link-active]:after:h-0.5 [&.router-link-active]:after:rounded-full [&.router-link-active]:after:bg-accent'
// The builder lives under My challenges, so show that tab as current there too.
const activeFor = (to: string) => ({ 'router-link-active': to === '/mine' && route.path.startsWith('/create') })
</script>

<template>
  <div class="flex min-h-dvh flex-col lg:h-dvh">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-panel focus:px-3 focus:py-2">
      Skip to content
    </a>
    <header class="border-b border-line bg-panel">
      <div class="flex w-full flex-wrap items-center gap-x-4 gap-y-0 px-4 md:h-12 md:flex-nowrap lg:gap-x-6">
      <NuxtLink to="/" class="flex h-12 shrink-0 items-center gap-2 text-[14px] font-semibold tracking-tight text-ink no-underline">
        <svg width="18" height="18" viewBox="0 0 32 32" aria-hidden="true">
          <rect width="32" height="32" rx="7" fill="var(--accent)" />
          <path d="M9 11l5 5-5 5M16 22h7" fill="none" stroke="var(--accent-ink)" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        Tour of Python
      </NuxtLink>

      <nav class="order-last -mx-4 flex w-[calc(100%+2rem)] gap-1 overflow-x-auto border-t border-line px-2 md:order-none md:mx-0 md:w-auto md:border-0 md:px-0" aria-label="Main">
        <NuxtLink v-for="l in links" :key="l.to" :to="l.to" :class="navLink">{{ l.label }}</NuxtLink>
        <!-- On phones, your own work and About join the main row. -->
        <NuxtLink v-for="l in secondary" :key="l.to" :to="l.to" :class="[navLink, activeFor(l.to), 'md:hidden']">{{ l.label }}</NuxtLink>
      </nav>

      <div class="ml-auto flex h-12 items-center gap-1.5 md:gap-2">
        <button
          class="flex h-8 items-center gap-2 rounded-md border border-line bg-sunken px-2 text-[13px] whitespace-nowrap text-muted transition-colors hover:border-accent hover:text-ink md:h-7 lg:w-56"
          aria-label="Search lessons and challenges"
          @click="show"
        >
          <AppIcon name="search" :size="14" />
          <span class="hidden truncate lg:inline">Search…</span>
          <span class="kbd ml-auto hidden whitespace-nowrap sm:inline-flex">{{ mod }} K</span>
        </button>
        <nav class="hidden items-center md:flex" aria-label="Yours">
          <NuxtLink v-for="l in secondary" :key="l.to" :to="l.to" :class="[navLink, activeFor(l.to)]">{{ l.label }}</NuxtLink>
        </nav>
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
