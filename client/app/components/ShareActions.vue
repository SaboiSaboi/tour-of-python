<script setup lang="ts">
import type { Challenge } from '~/composables/types'

// Copy a share link, or download the repo folder as a zip.
const props = defineProps<{ challenge: Challenge }>()
const copied = ref(false)
const failed = ref('')

async function copyLink() {
  failed.value = ''
  try {
    await navigator.clipboard.writeText(shareUrl(props.challenge))
    copied.value = true
    track('share-copied')
    setTimeout(() => (copied.value = false), 2000)
  } catch {
    failed.value = 'Copy failed. Your browser blocked the clipboard.'
  }
}

function download() {
  const slug = props.challenge.id.split('/').pop() || 'challenge'
  track('zip-downloaded')
  downloadBytes(challengeZip(props.challenge), `${slug}.zip`)
}
</script>

<template>
  <button class="btn btn-quiet" :title="failed || 'Copy a link anyone can open. The challenge is inside the link.'" @click="copyLink">
    <AppIcon :name="copied ? 'check' : 'link'" :size="14" /> {{ copied ? 'Link copied' : 'Share' }}
  </button>
  <button class="btn btn-quiet" title="Download the folder to add to the repo in a pull request" @click="download">
    <AppIcon name="download" :size="14" /> Zip
  </button>
</template>
