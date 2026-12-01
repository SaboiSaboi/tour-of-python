<script setup lang="ts">
const { choice, setTheme } = useTheme()
const repoUrl = useRuntimeConfig().public.repoUrl
const order = ['system', 'light', 'dark'] as const
const themeIcon = computed(() => ({ system: 'monitor', light: 'sun', dark: 'moon' })[choice.value] as 'monitor' | 'sun' | 'moon')
const nextTheme = () => setTheme(order[(order.indexOf(choice.value) + 1) % order.length]!)

const links = [
  { to: '/tour', label: 'Tour' },
  { to: '/challenges', label: 'Challenges' },
  { to: '/interview', label: 'Interview' },
  { to: '/create', label: 'Build' },
  { to: '/mine', label: 'Mine' },
  { to: '/about', label: 'About' },
]
</script>

<template>
  <div class="flex min-h-dvh flex-col lg:h-dvh">
    <a href="#main" class="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-10 focus:rounded-md focus:bg-panel focus:px-3 focus:py-2">
      Skip to content
    </a>
    <header class="flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-line bg-panel px-4 py-2.5">
      <NuxtLink to="/" class="font-bold text-ink no-underline">Tour of Python</NuxtLink>
      <nav class="order-last flex w-full flex-wrap gap-x-4 gap-y-0.5 text-sm md:order-none md:w-auto" aria-label="Main">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="py-1 whitespace-nowrap text-muted no-underline hover:text-ink [&.router-link-active]:font-semibold [&.router-link-active]:text-ink"
        >
          {{ l.label }}
        </NuxtLink>
      </nav>
      <div class="ml-auto flex items-center gap-1">
        <button class="btn btn-quiet px-2" :title="`Theme: ${choice}`" :aria-label="`Theme: ${choice}. Change theme`" @click="nextTheme">
          <AppIcon :name="themeIcon" />
        </button>
        <a :href="repoUrl" class="btn btn-quiet px-2" target="_blank" rel="noopener" aria-label="Source code on GitHub" title="Source code on GitHub">
          <AppIcon name="github" />
        </a>
      </div>
    </header>
    <main id="main" class="flex flex-1 flex-col lg:min-h-0 lg:overflow-auto">
      <NuxtPage />
    </main>
  </div>
</template>
