<script setup lang="ts">
const repoUrl = useRuntimeConfig().public.repoUrl
</script>

<template>
  <footer class="mt-auto border-t border-line">
    <div class="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-5 gap-y-2 px-4 py-6 sm:px-6 text-sm text-muted">
      <span>Free and open source. No account, no cookies.</span>
      <nav class="flex flex-wrap gap-x-4 gap-y-1 sm:ml-auto" aria-label="Footer">
        <NuxtLink to="/about" class="text-muted hover:text-ink">About</NuxtLink>
        <NuxtLink to="/privacy" class="text-muted hover:text-ink">Privacy</NuxtLink>
        <a :href="repoUrl" target="_blank" rel="noopener" class="text-muted hover:text-ink">GitHub</a>
        <a :href="`${repoUrl}/blob/main/CONTRIBUTING.md`" target="_blank" rel="noopener" class="text-muted hover:text-ink">Contribute</a>
        <a :href="`${repoUrl}/issues/new/choose`" target="_blank" rel="noopener" class="text-muted hover:text-ink">Report a problem</a>
      </nav>
      <p class="w-full text-xs">
        © The Tour of Python Authors ·
        Code: <a :href="`${repoUrl}/blob/main/LICENSE`" target="_blank" rel="noopener" class="text-muted hover:text-ink">MIT</a> ·
        Lessons: <a :href="`${repoUrl}/blob/main/content/LICENSE.md`" target="_blank" rel="noopener" class="text-muted hover:text-ink">CC BY 4.0</a>
      </p>
    </div>
  </footer>
</template>
