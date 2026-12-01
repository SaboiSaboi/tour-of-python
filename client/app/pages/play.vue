<script setup lang="ts">
import type { Challenge } from '~/composables/types'

// A challenge shared as a link. The challenge is in the URL fragment (#c=...),
// which browsers never send to a server.
const challenge = ref<Challenge | null>(null)
const error = ref('')
const { save } = useMyChallenges()

function load() {
  const code = new URLSearchParams(window.location.hash.slice(1)).get('c')
  challenge.value = null
  error.value = ''
  if (!code) {
    error.value = 'This link has no challenge in it.'
    return
  }
  try {
    challenge.value = decodeShare(code)
    track('share-opened')
  } catch {
    track('share-broken')
    error.value = 'This link is broken or cut off. Ask for it again, and copy the whole thing.'
  }
}

onMounted(() => {
  load()
  window.addEventListener('hashchange', load)
})
onBeforeUnmount(() => window.removeEventListener('hashchange', load))

function keep() {
  if (!challenge.value) return
  const slug = save(challenge.value, 'shared', false)
  navigateTo(`/mine/${slug}`)
}

useHead(() => ({ title: `${challenge.value?.meta.title ?? 'Shared challenge'} · Tour of Python` }))
</script>

<template>
  <div v-if="error" class="page">
    <h1 class="text-2xl font-bold">Can't open this challenge</h1>
    <p class="mt-2 text-muted">{{ error }}</p>
    <NuxtLink to="/challenges" class="btn mt-4">Browse challenges</NuxtLink>
  </div>
  <ChallengeView
    v-else-if="challenge"
    :key="challenge.id"
    :challenge="challenge"
    :progress-key="`shared/${challenge.id}`"
    back-to="/mine"
    back-label="My challenges"
  >
    <template #actions>
      <button class="btn btn-quiet" @click="keep"><AppIcon name="plus" :size="14" /> Keep</button>
    </template>
    <template #banner>
      <p class="callout mb-4">
        Someone shared this challenge with you. It hasn't been reviewed. Its code runs only inside your browser, like everything here.
      </p>
    </template>
  </ChallengeView>
</template>
