<script setup lang="ts">
import type { NuxtError } from '#app'

// Replaces Nuxt's default error screen, so a bad link still looks like the site.
const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
const home = () => clearError({ redirect: '/' })
useHead({ title: `${notFound.value ? 'Page not found' : 'Something went wrong'} · Tour of Python` })
</script>

<template>
  <div class="flex min-h-dvh flex-col">
    <header class="border-b border-line bg-panel px-4 py-2.5">
      <a href="/" class="font-bold text-ink no-underline" @click.prevent="home">Tour of Python</a>
    </header>
    <main class="page flex-1">
      <p class="tabular text-sm font-semibold text-muted">{{ error.statusCode }}</p>
      <h1 class="mt-1 text-3xl font-bold tracking-tight">{{ notFound ? "This page isn't here" : 'Something went wrong' }}</h1>
      <p class="mt-3 max-w-[60ch] text-muted">
        <template v-if="notFound">
          The link may be old, or a lesson may have moved. Your progress is safe: it's saved in this browser.
        </template>
        <template v-else>
          The page hit an error. Reloading usually fixes it. If it keeps happening, please report it so it can be fixed.
        </template>
      </p>
      <div class="mt-6 flex flex-wrap gap-2">
        <button class="btn btn-primary" @click="home">Go home</button>
        <button class="btn" @click="clearError({ redirect: '/tour' })">Open the tour</button>
      </div>
    </main>
  </div>
</template>
